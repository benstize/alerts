export default function WhyAlertDeliveries() {
  return (
    <section className="page">
      <div className="container">
        <header className="pageHeader">
          <div className="badge">Idempotency</div>
          <h1>Why We Use alert_deliveries</h1>
          <p className="lead">
            Immediate alerts are evaluated by polling jobs. Delivery tables make alert sending safe,
            repeatable, and auditable across retries and multiple workers.
          </p>
        </header>

        <div className="card">
          <h2>Problem</h2>
          <p className="muted">Immediate alerts are evaluated by scheduled jobs that:</p>
          <ul className="bullets">
            <li>run repeatedly</li>
            <li>may restart</li>
            <li>may scale across workers</li>
            <li>may observe the same status change more than once</li>
          </ul>
          <p className="muted">
            Without protection, this would cause <strong>duplicate emails</strong> for the same device
            or gateway event — especially in a polling-based model decoupled from ingestion.
          </p>
        </div>

        <div className="card">
          <h2>Solution: Delivery tracking</h2>
          <p className="muted">
            The <code>alert_deliveries</code> (and <code>device_alert_deliveries</code>) tables record{" "}
            <strong>every successfully sent immediate alert</strong>.
          </p>
          <p className="muted">
            Each row represents a single notification delivered to a specific Alertee (recipient) and
            acts as an <strong>idempotency record</strong> for alert sending.
          </p>

          <h3>Logical key</h3>
          <div className="keyCard">
            <div className="keyTitle">Uniquely identifies one delivered notification:</div>
            <pre className="keyMono">
{`(alert_subscription_id, target_id, snapshot_at, status, email)`}
            </pre>
            <ul className="bullets">
              <li>
                <strong>alert_subscription_id</strong> — which subscription triggered the alert
              </li>
              <li>
                <strong>target_id</strong> — affected gateway or device
              </li>
              <li>
                <strong>snapshot_at</strong> — exact snapshot that caused the alert
              </li>
              <li>
                <strong>status</strong> — resulting state (e.g. <code>red</code>, <code>amber</code>)
              </li>
              <li>
                <strong>email</strong> — which Alertee received the notification
              </li>
            </ul>
          </div>
        </div>

        <div className="card">
          <h2>How it is used</h2>
          <ol className="list">
            <li>
              The system checks <code>alert_deliveries</code> to see whether a matching delivery
              already exists.
            </li>
            <li>If a row exists, the alert is skipped.</li>
            <li>
              If no row exists, the email is sent and a new delivery row is inserted.
            </li>
          </ol>
          <p className="muted">
            This makes alert sending <strong>safe to repeat</strong> and ensures{" "}
            <strong>exactly once per snapshot per subscription per recipient</strong>.
          </p>
        </div>

        <div className="card">
          <h2>Why we cannot store this on history tables</h2>
          <p className="muted">
            <code>gateway_histories</code> and <code>device_histories</code> represent monitoring truth —
            what happened over time.
          </p>
          <ul className="bullets">
            <li>One snapshot may notify multiple subscriptions</li>
            <li>Multiple Alertees per subscription</li>
            <li>Different scopes (device, gateway, application)</li>
          </ul>
          <p className="muted">
            A simple “sent” flag on a history row is ambiguous: <em>sent to whom, for which subscription?</em>
            Mixing notification state into history also couples alerting with ingestion and makes reprocessing unsafe.
          </p>
        </div>

        <div className="card">
          <h2>Why we cannot store this on gateways or devices</h2>
          <p className="muted">
            <code>gateways</code> and <code>devices</code> store <strong>current state only</strong>.
            Immediate alerts are triggered by <strong>events</strong> (transitions between two snapshots),
            not by the current row itself.
          </p>
          <ul className="bullets">
            <li>Would lose which snapshot triggered the alert</li>
            <li>Doesn’t support multiple recipients/subscriptions</li>
            <li>Breaks under retries or parallel workers</li>
          </ul>
        </div>

        <div className="card">
          <h2>What this guarantees</h2>
          <ul className="bullets">
            <li><strong>Idempotent</strong> — never sends the same alert twice</li>
            <li><strong>Resilient</strong> — safe restarts and retries</li>
            <li><strong>Scalable</strong> — multiple workers can run concurrently</li>
            <li><strong>Auditable</strong> — every sent alert is recorded with full context</li>
          </ul>
        </div>

        <div className="card">
          <h2>Summary</h2>
          <ul className="bullets">
            <li><strong>History tables</strong> describe <em>what happened</em>.</li>
            <li><strong>Gateway/device tables</strong> describe <em>current state</em>.</li>
            <li><strong>Delivery tables</strong> describe <em>who was notified about what</em>.</li>
          </ul>
          <p className="muted">
            These concerns are intentionally separated for correctness, scalability, and clarity.
          </p>
        </div>
      </div>
    </section>
  );
}
