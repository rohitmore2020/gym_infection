import os
from datetime import datetime

from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select
from sqlalchemy.orm import Session

from database import engine, get_db, Base
from models import Student, ModuleProgress
from schemas import ParticipantAccessRequest
from auth import (
    create_access_token,
    get_current_student,
)

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Gym Infection Prevention Research API",
    version="1.1.0",
)

allowed_origins = os.getenv(
    "ALLOWED_ORIGINS",
    "http://localhost:5173",
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        origin.strip().rstrip("/")
        for origin in allowed_origins
        if origin.strip()
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {"message": "Gym Infection Prevention Research API is running."}


@app.get("/api/health")
def health():
    return {"status": "ok"}


def next_participant_id(db: Session) -> str:
    existing_ids = set(db.scalars(select(Student.participant_id)).all())
    index = len(existing_ids) + 1
    while f"P{index:03d}" in existing_ids:
        index += 1
    return f"P{index:03d}"


@app.post("/api/auth/access")
def access_portal(data: ParticipantAccessRequest, db: Session = Depends(get_db)):
    email = data.email.lower().strip()

    existing_email = db.scalar(select(Student).where(Student.email == email))
    if existing_email:
        return {
            "access_token": create_access_token(existing_email),
            "token_type": "bearer",
            "participant_id": existing_email.participant_id,
            "is_new": False,
        }

    student = Student(
        participant_id=next_participant_id(db),
        name=email,
        email=email,
        password_hash="",
    )
    db.add(student)
    db.commit()
    db.refresh(student)

    return {
        "access_token": create_access_token(student),
        "token_type": "bearer",
        "participant_id": student.participant_id,
        "is_new": True,
    }


@app.get("/api/me")
def get_student(
    student: Student = Depends(get_current_student),
    db: Session = Depends(get_db),
):
    post_test_available = bool(student.intervention_completed)
    post_test_available_at = student.intervention_completed_at

    modules = db.scalars(
        select(ModuleProgress)
        .where(ModuleProgress.student_id == student.id)
        .order_by(ModuleProgress.module_number)
    ).all()

    completed_modules = [
        module.module_number for module in modules if module.completed
    ]

    return {
        "participant_id": student.participant_id,
        "name": student.name,
        "email": student.email,
        "pretest_completed": student.pretest_completed,
        "intervention_completed": student.intervention_completed,
        "intervention_completed_at": (
            student.intervention_completed_at.isoformat()
            if student.intervention_completed_at
            else None
        ),
        "posttest_completed": student.posttest_completed,
        "post_test_available": post_test_available,
        "post_test_available_at": (
            post_test_available_at.isoformat()
            if post_test_available_at
            else None
        ),
        "completed_modules": completed_modules,
    }


@app.post("/api/research/pretest-complete")
def complete_pretest(
    student: Student = Depends(get_current_student),
    db: Session = Depends(get_db),
):
    if not student.pretest_completed:
        student.pretest_completed = True
        db.commit()

    return {"message": "Pre-test completion recorded."}


@app.post("/api/research/module/{module_number}")
def complete_module(
    module_number: int,
    student: Student = Depends(get_current_student),
    db: Session = Depends(get_db),
):
    if not student.pretest_completed:
        raise HTTPException(
            status_code=400,
            detail="Complete the pre-test first.",
        )

    if module_number < 1 or module_number > 12:
        raise HTTPException(
            status_code=400,
            detail="Invalid module number.",
        )

    existing = db.scalar(
        select(ModuleProgress).where(
            ModuleProgress.student_id == student.id,
            ModuleProgress.module_number == module_number,
        )
    )

    if existing:
        existing.completed = True
        if existing.completed_at is None:
            existing.completed_at = datetime.utcnow()
    else:
        db.add(
            ModuleProgress(
                student_id=student.id,
                module_number=module_number,
                completed=True,
                completed_at=datetime.utcnow(),
            )
        )

    db.commit()

    completed_count = db.query(ModuleProgress).filter(
        ModuleProgress.student_id == student.id,
        ModuleProgress.completed.is_(True),
    ).count()

    if completed_count >= 12 and not student.intervention_completed:
        student.intervention_completed = True
        student.intervention_completed_at = datetime.utcnow()
        db.commit()

    return {
        "message": "Module completion recorded.",
        "completed_modules": completed_count,
        "intervention_completed": student.intervention_completed,
        "post_test_available": student.intervention_completed,
    }


@app.post("/api/research/posttest-complete")
def complete_posttest(
    student: Student = Depends(get_current_student),
    db: Session = Depends(get_db),
):
    if not student.intervention_completed:
        raise HTTPException(
            status_code=400,
            detail="Complete all 12 educational intervention modules first.",
        )

    if not student.posttest_completed:
        student.posttest_completed = True
        db.commit()

    return {"message": "Post-test completion recorded."}
