import Mermaid from "../components/Mermaid.jsx";
import diagram from "../content/hourly-flow.mmd?raw";

export default function HourlyFlow() {
  return (
    <section className="page">
      <div className="container">
        <header className="pageHeader">
          <div className="badge">Hourly Flow</div>
          <h1>Hourly System Flow — Sync + Alerts</h1>
          <p className="lead">
            This page describes the full end-to-end runtime flow executed by the backend.
            All operations are strictly scoped by <code>council_id</code>, ensuring
            multi-tenant isolation.
          </p>
        </header>

        <div className="card">
          <h2>Purpose</h2>
          <p>The hourly runtime is responsible for three core processes:</p>

          <ol className="list">
            <li><strong>Hourly TTN sync &amp; current-state upsert</strong> — inventory pipeline</li>
            <li><strong>Immediate alerts</strong> — polling-based transition detection with delivery deduplication</li>
            <li><strong>Daily reports</strong> — local-day window summaries</li>
          </ol>
        </div>

        <div className="card">
          <h2>The key tables</h2>

          <div className="grid2">
            <div>
              <h3>Current state</h3>
              <ul className="bullets">
                <li><code>devices</code> — latest snapshot fields</li>
                <li><code>gateways</code> — latest snapshot fields</li>
                <li><code>applications</code></li>
              </ul>
            </div>

            <div>
              <h3>Monitoring truth</h3>
              <ul className="bullets">
                <li><code>device_histories</code></li>
                <li><code>gateway_histories</code></li>
              </ul>
            </div>

            <div>
              <h3>Alert configuration</h3>
              <ul className="bullets">
                <li><code>alert_subscriptions</code> — recipient, enabled modes, all/apps toggles</li>
                <li><code>device_subscriptions</code> — optional scope rows (device / gateway / application)</li>
              </ul>
            </div>

            <div>
              <h3>Idempotency</h3>
              <ul className="bullets">
                <li><code>device_alert_deliveries</code></li>
                <li><code>alert_deliveries</code> (gateway)</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="card">
          <h2>Runtime overview</h2>
          <h3>Hourly inventory pipeline (data freshness)</h3>

          <p className="muted">
            This job keeps <code>devices</code>, <code>gateways</code>, and <code>applications</code>{" "}
            up to date for the dashboard and for downstream alert evaluation.
          </p>

          <Mermaid code={diagram} />

        </div>
      </div>
    </section>
  );
}
