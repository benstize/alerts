import Mermaid from "../components/Mermaid.jsx";
import diagram from "../content/daily-device.mmd?raw";

export default function DailyDeviceAlerts() {
  return (
    <section className="page">
      <div className="container">
        <header className="pageHeader">
          <div className="badge">Daily • Devices</div>
          <h1>Daily Device Alerts — Detailed Flow</h1>
          <p className="lead">
            Daily digest reporting for device transitions in the previous local-day window
            (Europe/London), converted to UTC for DB queries.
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
            Daily device alerts provide a <strong>summary of device status transitions</strong> during the day,
            or explicitly confirm stability.
          </p>

          <p className="muted">
            They answer: <strong>“Did any device change status yesterday?”</strong>
          </p>

          <p className="muted">
            If no transitions occurred for this subscription scope, the email still sends, showing{" "}
            <strong>“All devices are stable”</strong>.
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
