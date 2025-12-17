export default function DeviceTables() {
  return (
    <section className="page">
      <div className="container">
        <header className="pageHeader">
          <div className="badge">Data Model</div>
          <h1>Device tables and relationships</h1>
          <p className="lead">
            Current-state vs monitoring truth for devices, plus how subscriptions scope device alerts.
          </p>
        </header>

        <div className="card">
          <h2><code>devices</code></h2>
          <p className="muted">
            Stores the <strong>latest known state</strong> for each device (current status + latest telemetry snapshot fields).
          </p>

          <h3>Key fields</h3>
          <ul className="bullets">
            <li><code>council_id</code> (tenant scope)</li>
            <li><code>device_id</code> (TTN identifier)</li>
            <li><code>application_id</code></li>
            <li><code>gateway_id</code> / <code>gateway_name</code> (last known uplink gateway)</li>
            <li><code>status</code> (green/amber/red)</li>
            <li><code>last_seen</code>, <code>battery_v</code>, <code>rssi</code>, <code>snr</code>, <code>sf</code>, <code>fcnt</code></li>
          </ul>

          <h3>Mute support (exclusion from alerts)</h3>
          <ul className="bullets">
            <li><code>muted</code> (bool)</li>
            <li><code>mute_reason</code></li>
            <li><code>muted_by_user_id</code></li>
            <li><code>muted_at</code>, <code>unmuted_at</code></li>
          </ul>

          <div className="note">
            <div className="noteTitle">Note</div>
            <p className="noteText">
              In your current resolver you commented out <strong>“exclude muted”</strong> filtering.
              That means muted devices are <strong>still included</strong> in daily/immediate alerts unless you enable that filter.
            </p>
          </div>
        </div>

        <div className="card">
          <h2><code>device_histories</code></h2>
          <p className="muted">
            Append-only snapshots over time. This is <strong>monitoring truth</strong>.
          </p>

          <h3>Key fields</h3>
          <ul className="bullets">
            <li><code>council_id</code> (tenant scope)</li>
            <li><code>device_id</code> (FK → devices.id)</li>
            <li><code>snapshot_at</code></li>
            <li><code>status</code></li>
            <li>telemetry: battery, rssi/snr, gap_seconds, fcnt, etc.</li>
            <li>gateway info for that snapshot (<code>gateway_id</code>, <code>gateway_name</code>)</li>
          </ul>
        </div>

        <div className="card">
          <h2><code>device_subscriptions</code></h2>
          <p className="muted">
            Subscription scope rules (child rows under <code>alert_subscriptions</code>).
          </p>

          <h3>Targets can be</h3>
          <ul className="bullets">
            <li>a specific <strong>Device</strong> (<code>type="Device"</code>, <code>device_id</code>)</li>
            <li>a specific <strong>Gateway</strong> (rare for devices, but model supports it)</li>
            <li>an <strong>Application</strong> (<code>type="application"</code>, <code>application_id</code>)</li>
          </ul>
        </div>

        <div className="card">
          <h2>Relationship summary</h2>
          <ul className="bullets">
            <li>1 council → many devices</li>
            <li>1 device → many device_histories</li>
            <li>1 alert_subscription → many device_subscriptions</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
