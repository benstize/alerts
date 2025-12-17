import Mermaid from "../components/Mermaid.jsx";
import diagram from "../content/alerts-architecture.mmd?raw";

export default function AlertsArchitecture() {
  return (
    <section className="page">
      <div className="container">
        <header className="pageHeader">
          <div className="badge">Alerts</div>
          <h1>Alerts Architecture — Overview</h1>
          <p className="lead">
            How gateway & device alert emails are generated and delivered (immediate + daily),
            always scoped by <code>council_id</code>.
          </p>
        </header>

        <div className="card">
          <h2>Purpose</h2>
          <p className="muted">
            This page explains how alert emails are generated and delivered for LoRaWAN{" "}
            <strong>gateways</strong> and <strong>devices</strong>, covering both{" "}
            <strong>immediate</strong> and <strong>daily</strong> modes.
          </p>
        </div>

        <div className="card">
          <h2>Core concepts</h2>

          <div className="grid2">
            <div>
              <h3>Monitoring snapshots (truth)</h3>
              <ul className="bullets">
                <li><code>gateway_histories</code></li>
                <li><code>device_histories</code></li>
              </ul>
              <p className="muted">These tables represent what happened (monitoring truth).</p>
            </div>

            <div>
              <h3>Alert configuration (who + scope)</h3>
              <ul className="bullets">
                <li>
                  <code>alert_subscriptions</code> — recipient email, modes, all/apps toggles
                </li>
                <li>
                  <code>device_subscriptions</code> — fine-grained scope (device / gateway / application)
                </li>
              </ul>
              <p className="muted">
                Scope can be all gateways/devices, by application, or individual targets.
              </p>
            </div>

            <div>
              <h3>Delivery tracking (immediate only)</h3>
              <ul className="bullets">
                <li><code>alert_deliveries</code> — gateway immediate</li>
                <li><code>device_alert_deliveries</code> — device immediate</li>
              </ul>
              <p className="muted">Used for idempotency (no duplicate emails).</p>
            </div>
          </div>
        </div>

        <div className="card">
          <h2>Immediate alert pipeline (high-level)</h2>
          <p className="muted">
            The flow below shows the orchestration for polling-based immediate alerts.
          </p>

          <Mermaid code={diagram} />
        </div>
      </div>
    </section>
  );
}
