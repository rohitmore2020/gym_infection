from pydantic import BaseModel, EmailStr


class ParticipantAccessRequest(BaseModel):
    email: EmailStr


class TokenResponse(BaseModel):
    access_token: str
    token_type: str
    participant_id: str
