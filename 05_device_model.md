## Device tables and relationships

### `devices`
Stores the **latest known state** for each device (current status + latest telemetry snapshot fields).

Key fields:
- `council_id` (tenant scope)
- `device_id` (TTN identifier)
- `application_id`
- `gateway_id` / `gateway_name` (last known uplink gateway)
- `status` (green/amber/red)
- `last_seen`, `battery_v`, `rssi`, `snr`, `sf`, `fcnt`

**Mute support** (exclusion from alerts):
- `muted` (bool)
- `mute_reason`
- `muted_by_user_id`
- `muted_at`, `unmuted_at`

> Note: In your current resolver you *commented out* “exclude muted” filtering.
> That means muted devices are **still included** in daily/immediate alerts unless you enable that filter.

---

### `device_histories`
Append-only snapshots over time. This is **monitoring truth**.

Key fields:
- `council_id` (tenant scope)
- `device_id` (FK → devices.id)
- `snapshot_at`
- `status`
- telemetry: battery, rssi/snr, gap_seconds, fcnt, etc.
- gateway info for that snapshot (`gateway_id`, `gateway_name`)

---

### `device_subscriptions`
Subscription scope rules (child rows under `alert_subscriptions`):
- targets can be:
  - a specific **Device** (`type="Device"`, `device_id`)
  - a specific **Gateway** (rare for devices, but model supports it)
  - an **Application** (`type="application"`, `application_id`)

---

### Relationship summary

- 1 council → many devices
- 1 device → many device_histories
- 1 alert_subscription → many device_subscriptions
