export default function PostTestReminder({ onStart }) {
  return (
    <section className="posttest-alert">
      <div className="notification-icon">🔔</div>
      <div>
        <span className="card-kicker">FOLLOW-UP ASSESSMENT</span>
        <h2>Your Post-Test Is Now Available</h2>
        <p>
          You have completed all 12 educational intervention modules. You can
          now complete the post-test and confirm your submission above.
        </p>
        <button className="primary-button" onClick={onStart}>
          START POST-TEST
        </button>
      </div>
    </section>
  );
}
