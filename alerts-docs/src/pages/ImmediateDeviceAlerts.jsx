import Mermaid from "../components/Mermaid.jsx";
import diagram from "../content/immidiate-device.mmd?raw";

export default function ImmediateDeviceAlerts() {
  return (
    <section className="page">
      <div className="container">
        <header className="pageHeader">
          <div className="badge">Immediate • Devices</div>
          <h1>Immediate Device Alerts — Detailed Flow</h1>
          <p className="lead">
            Hourly polling that detects device status transitions and sends emails only on change,
            with idempotent delivery tracking.
          </p>
        </header>

        <div className="card">
          <h2>When this runs</h2>
          <ul className="bullets">
            <li>Triggered by a <strong>cron job every hour</strong></li>
            <li>Uses a <strong>polling model</strong> (safe to re-run)</li>
            <li>Evaluates <strong>device status transitions only</strong></li>
            <li>Emails are sent <strong>only when a change is detected</strong></li>
            <li>Uses <strong>delivery tracking</strong> to prevent duplicates</li>
          </ul>
        </div>

        <div className="card">
          <h2>Purpose</h2>
          <p className="muted">
            Immediate device alerts notify an <strong>Alertee</strong> as soon as a device transitions
            between health states (e.g. <code>green → amber</code>, <code>amber → red</code>).
          </p>
          <p className="muted">
            This mode is designed for <strong>operational awareness</strong> and fast reaction —
            not historical reporting.
          </p>
        </div>

        <div className="card">
          <h2>What it reads from the database</h2>

          <div className="grid2">
            <div>
              <h3>Configuration</h3>
              <ul className="bullets">
                <li>
                  <code>alert_subscriptions</code>: <code>active = true</code>,{" "}
                  <code>immediate_devices = true</code>
                </li>
                <li>
                  <code>device_subscriptions</code>: defines scope when{" "}
                  <code>IsAllDevices = false</code> (devices / applications / gateways via device→gateway)
                </li>
              </ul>
            </div>

            <div>
              <h3>Monitoring truth</h3>
              <ul className="bullets">
                <li><code>device_histories</code> — latest two snapshots per device</li>
                <li>Ordered by <code>snapshot_at DESC</code></li>
              </ul>
            </div>

            <div>
              <h3>Delivery tracking (idempotency)</h3>
              <ul className="bullets">
                <li>
                  <code>device_alert_deliveries</code> — records successfully sent immediate device alerts
                </li>
                <li>Prevents duplicate notifications</li>
              </ul>
            </div>

            <div>
              <h3>Why it’s required</h3>
              <ul className="bullets">
                <li>Jobs can re-run with unchanged data</li>
                <li>Jobs can restart mid-run</li>
                <li>Workers can run concurrently</li>
              </ul>
            </div>
          </div>

          <p className="muted" style={{ marginTop: 12 }}>
            <code>device_alert_deliveries</code> guarantees:{" "}
            <strong>exactly one email per subscription, per device, per snapshot, per recipient</strong>.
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
