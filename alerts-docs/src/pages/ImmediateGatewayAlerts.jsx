import Mermaid from "../components/Mermaid.jsx";
import diagram from "../content/immidiate-gateway.mmd?raw";

export default function ImmediateGatewayAlerts() {
  return (
    <section className="page">
      <div className="container">
        <header className="pageHeader">
          <div className="badge">Immediate • Gateways</div>
          <h1>Immediate Gateway Alerts — Detailed Flow</h1>
          <p className="lead">
            Polling-based alerting for gateway status transitions, with strict deduplication via{" "}
            <code>alert_deliveries</code>.
          </p>
        </header>

        <div className="card">
          <h2>When this runs</h2>
          <ul className="bullets">
            <li>Triggered by a <strong>cron job every hour</strong></li>
            <li>Uses a <strong>polling model</strong> (safe to re-run)</li>
            <li>Evaluates <strong>status transitions only</strong></li>
            <li>Emails are sent <strong>only when a change is detected</strong></li>
          </ul>
        </div>

        <div className="card">
          <h2>Purpose</h2>
          <p className="muted">
            Immediate gateway alerts notify <strong>Alertees</strong> quickly when a gateway transitions
            between health states (e.g. <code>green → amber</code>, <code>amber → red</code>).
            This mode is for <strong>operational reaction</strong>, not reporting.
          </p>
        </div>

        <div className="card">
          <h2>What it reads from the database</h2>

          <div className="grid2">
            <div>
              <h3>Configuration</h3>
              <ul className="bullets">
                <li>
                  <code>alert_subscriptions</code> with:
                  <ul className="bullets">
                    <li><code>active = true</code></li>
                    <li><code>immediate_gateways = true</code></li>
                  </ul>
                </li>
                <li>
                  <code>device_subscriptions</code> used only when subscription is not <code>IsAllGateways</code>
                </li>
              </ul>
            </div>

            <div>
              <h3>Monitoring truth</h3>
              <ul className="bullets">
                <li><code>gateway_histories</code></li>
                <li>Latest 2 snapshots per gateway, ordered by <code>snapshot_at DESC</code></li>
              </ul>
            </div>

            <div>
              <h3>Delivery tracking (idempotency)</h3>
              <ul className="bullets">
                <li><code>alert_deliveries</code></li>
                <li>Records every successfully sent immediate alert</li>
                <li>Prevents duplicates across retries / restarts / workers</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="card">
          <h2>Why delivery tracking is required</h2>
          <p className="muted">
            Polling jobs can observe the same transition multiple times (re-runs, restarts, concurrency),
            so sending must be idempotent.
          </p>

          <p className="muted">
            <strong>Guarantee:</strong> exactly one email per subscription, per gateway, per snapshot, per recipient.
          </p>
        </div>

        <div className="card">
          <h2>Exact execution flow (matches implementation)</h2>
          <Mermaid code={diagram} />
        </div>
      </div>
    </section>
  );
}
