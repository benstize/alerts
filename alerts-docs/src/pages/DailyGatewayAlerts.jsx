import Mermaid from "../components/Mermaid.jsx";
import diagram from "../content/daily-gateway.mmd?raw";

export default function DailyGatewayAlerts() {
  return (
    <section className="page">
      <div className="container">
        <header className="pageHeader">
          <div className="badge">Daily • Gateways</div>
          <h1>Daily Gateway Alerts — Detailed Flow</h1>
          <p className="lead">
            Daily digest reporting for gateway transitions in the previous local-day window
            (Europe/London), converted to UTC for database queries.
          </p>
        </header>

        <div className="card">
          <h2>When this runs</h2>
          <ul className="bullets">
            <li>Triggered <strong>once per day</strong></li>
            <li>Scheduled in <strong>Europe/London</strong> timezone</li>
            <li>
              Reports on the <strong>previous full local day</strong>{" "}
              (<code>00:00 → 24:00</code>, converted to UTC for DB queries)
            </li>
          </ul>
        </div>

        <div className="card">
          <h2>Purpose</h2>
          <p className="muted">
            Daily gateway alerts provide a <strong>summary view</strong> of gateway health transitions
            over a day.
          </p>

          <p className="muted">
            They answer: <strong>“Which gateways changed state yesterday — and what were the transitions?”</strong>
          </p>

          <p className="muted">
            If nothing changed, the system still sends an email confirming{" "}
            <strong>all gateways were stable</strong>.
          </p>
        </div>

        <div className="card">
          <h2>What it reads from the database</h2>

          <div className="grid2">
            <div>
              <h3>Configuration</h3>
              <ul className="bullets">
                <li>
                  <code>alert_subscriptions</code> (active + <code>daily_gateways</code> enabled)
                </li>
                <li>
                  <code>device_subscriptions</code> (optional scoping, used when not “all gateways”)
                </li>
              </ul>
            </div>

            <div>
              <h3>Monitoring truth</h3>
              <ul className="bullets">
                <li><code>gateway_histories</code></li>
                <li>Snapshots within the local-day window</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="card">
          <h2>Why daily emails are always sent</h2>
          <p className="muted">
            Daily reporting is a digest / operational confirmation. If emails were sent only when
            changes exist, silence would be ambiguous (nothing happened vs job failed vs email failed).
          </p>
          <p className="muted">
            Sending an explicit <strong>“✅ stable”</strong> email makes monitoring trustworthy.
          </p>
        </div>

        <div className="card">
          <h2>Exact execution flow (matches code)</h2>
          <Mermaid code={diagram} />
        </div>
      </div>
    </section>
  );
}
