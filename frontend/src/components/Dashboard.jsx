import { useState } from "react";
import PostTestReminder from "./PostTestReminder";
import { api } from "../api";

// Replace these two URLs with the PARTICIPANT "viewform" URLs of your
// separate Google Forms. Do not use the /edit URL in the participant site.
const PRE_TEST_URL =
  import.meta.env.VITE_PRE_TEST_URL ||
  "https://docs.google.com/forms/d/1iKyLIwypm7TfuxminL2Pns9Aojf5kGSAjkmddNgBFSY/viewform";

const POST_TEST_URL =
  import.meta.env.VITE_POST_TEST_URL ||
  "https://docs.google.com/forms/d/1iKyLIwypm7TfuxminL2Pns9Aojf5kGSAjkmddNgBFSY/viewform";

export default function Dashboard({
  student,
  onRefresh,
  onIntervention,
  onLogout,
}) {
  const [pretestSubmitting, setPretestSubmitting] = useState(false);
  const [posttestSubmitting, setPosttestSubmitting] = useState(false);

  function handleOpenPretest() {
    window.open(PRE_TEST_URL, "_blank", "noopener,noreferrer");
  }

  async function handleConfirmPretest() {
    if (student.pretest_completed || pretestSubmitting) return;
    setPretestSubmitting(true);

    try {
      await api.completePretest();
      await onRefresh();
    } catch (error) {
      alert(error.message);
    } finally {
      setPretestSubmitting(false);
    }
  }

  function handleOpenPosttest() {
    if (!student.post_test_available) return;
    window.open(POST_TEST_URL, "_blank", "noopener,noreferrer");
  }

  async function handleConfirmPosttest() {
    if (
      !student.post_test_available ||
      student.posttest_completed ||
      posttestSubmitting
    ) {
      return;
    }

    setPosttestSubmitting(true);

    try {
      await api.completePosttest();
      await onRefresh();
    } catch (error) {
      alert(error.message);
    } finally {
      setPosttestSubmitting(false);
    }
  }

  return (
    <>
      <header className="topbar">
        <div className="brand">🛡️ Gym Infection Prevention</div>
        <button className="logout-button" onClick={onLogout}>
          Logout
        </button>
      </header>

      <main className="container">
        <section className="welcome hero-card">
          <div>
            <span className="research-badge">ACADEMIC RESEARCH PORTAL</span>
            <h1>Welcome 👋</h1>
            <p>
              Email: <strong>{student.email}</strong> · Participant ID:{" "}
              <strong>{student.participant_id}</strong>
            </p>
          </div>
          <div className="participant-chip">Research Participant</div>
        </section>

        <section className="notice-card">
          <strong>Important:</strong> Complete the three research steps in
          order. Your post-test will become available immediately after
          completion of all 12 educational intervention modules.
        </section>

        <section className="section">
          <h2>Your Research Journey</h2>

          <div className="journey-grid">
            <div className="journey-card">
              <div className="step">1</div>
              <span className="card-kicker">BASELINE ASSESSMENT</span>
              <h3>Pre-Test</h3>
              <p>
                {student.pretest_completed
                  ? "Your pre-test completion has been recorded."
                  : "Complete the research questionnaire before starting the educational intervention."}
              </p>

              <div className="journey-actions">
                {student.pretest_completed ? (
                  <button className="primary-button" disabled>
                    ✓ PRE-TEST COMPLETED
                  </button>
                ) : (
                  <>
                    <button
                      className="primary-button"
                      onClick={handleOpenPretest}
                    >
                      START PRE-TEST
                    </button>
                    <button
                      className="secondary-button"
                      disabled={pretestSubmitting}
                      onClick={handleConfirmPretest}
                    >
                      {pretestSubmitting
                        ? "RECORDING PRE-TEST..."
                        : "✓ I HAVE COMPLETED AND SUBMITTED THE PRE-TEST"}
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="journey-card">
              <div className="step">2</div>
              <span className="card-kicker">STANDARDIZED INTERVENTION</span>
              <h3>Educational Intervention</h3>
              <p>
                {student.intervention_completed
                  ? "All 12 intervention modules are complete."
                  : student.pretest_completed
                    ? "Your pre-test is complete. You can now access the educational intervention."
                    : "Complete the pre-test first."}
              </p>

              <div className="journey-actions">
                <button
                  className="primary-button"
                  disabled={
                    !student.pretest_completed ||
                    student.intervention_completed
                  }
                  onClick={onIntervention}
                >
                  {student.intervention_completed
                    ? "✓ INTERVENTION COMPLETED"
                    : student.pretest_completed
                      ? "🔓 OPEN INTERVENTION"
                      : "🔒 COMPLETE PRE-TEST FIRST"}
                </button>
              </div>
            </div>

            <div className="journey-card">
              <div className="step">3</div>
              <span className="card-kicker">FOLLOW-UP ASSESSMENT</span>
              <h3>Post-Test</h3>
              <p>
                {student.posttest_completed
                  ? "Your post-test completion has been recorded."
                  : student.post_test_available
                    ? "Your educational intervention is complete. You can now complete the post-test."
                    : "Locked until all 12 educational intervention modules are completed."}
              </p>

              <div className="journey-actions">
                {student.posttest_completed ? (
                  <button className="primary-button" disabled>
                    ✓ POST-TEST COMPLETED
                  </button>
                ) : student.post_test_available ? (
                  <>
                    <button
                      className="primary-button"
                      onClick={handleOpenPosttest}
                    >
                      🔓 START POST-TEST
                    </button>
                    <button
                      className="secondary-button"
                      disabled={posttestSubmitting}
                      onClick={handleConfirmPosttest}
                    >
                      {posttestSubmitting
                        ? "RECORDING POST-TEST..."
                        : "✓ I HAVE COMPLETED AND SUBMITTED THE POST-TEST"}
                    </button>
                  </>
                ) : (
                  <button className="primary-button" disabled>
                    🔒 LOCKED
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        {student.post_test_available && !student.posttest_completed && (
          <PostTestReminder onStart={handleOpenPosttest} />
        )}

        <section className="researcher-card">
          <h3>Research Information</h3>
          <p>
            <strong>Researcher:</strong> Mr. Rohan More, M.Sc. Nursing Student
          </p>
          <p>
            <strong>Department:</strong> Medical-Surgical Nursing
          </p>
          <p>
            <strong>Institution:</strong> Symbiosis College of Nursing, Pune
          </p>
          <p>
            <strong>Research Guide:</strong> Dr. Lija Prince, Associate Professor
          </p>
        </section>
      </main>

      <footer>
        <strong>Gym Infection Prevention Research Portal</strong>
        <br />
        Academic research participant platform
      </footer>
    </>
  );
}
