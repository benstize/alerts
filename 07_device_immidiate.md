# Immediate Device Alerts — Detailed Flow

## When this runs

- Triggered by a **cron job every hour**
- Uses a **polling model** (safe to re-run)
- Evaluates **device status transitions only**
- Emails are sent **only when a change is detected**
- Uses **delivery tracking** to prevent duplicates

---

## Purpose

Immediate device alerts notify an **Alertee** as soon as a device transitions
between health states (for example: `green → amber`, `amber → red`).

This alert mode is designed for **operational awareness** and fast reaction,
not historical reporting.

---

## What it reads from the database

### Configuration
- `alert_subscriptions`
  - `active = true`
  - `immediate_devices = true`
- `device_subscriptions`
  - Defines device scope when `IsAllDevices = false`
  - May reference:
    - individual devices
    - applications
    - gateways (via device → gateway)

### Monitoring truth
- `device_histories`
  - Latest two snapshots per device
  - Ordered by `snapshot_at DESC`

### Delivery tracking (idempotency)
- `device_alert_deliveries`
  - Records every successfully sent immediate device alert
  - Prevents duplicate notifications

---

## Why delivery tracking is required

Immediate device alerts are evaluated via **polling jobs**, which means
the same status transition may be observed multiple times.

This can occur if the job:
- runs again with unchanged data,
- restarts after sending but before persisting state,
- runs concurrently across workers.

Because of this, alert sending must be **idempotent**.

`device_alert_deliveries` guarantees:

> *Exactly one email per subscription, per device, per snapshot, per recipient.*

---

## Exact execution flow (matches implementation)

```mermaid
sequenceDiagram
  autonumber
  participant Cron as Cron Scheduler
  participant Job as Immediate Device Job
  participant DB as Database
  participant Mail as Email Service

  Cron->>Job: RunImmediateDeviceAlerts()

  %% Step 1: discover councils
  Job->>DB: SELECT DISTINCT council_id<br/>FROM alert_subscriptions<br/>WHERE active AND immediate_devices
  DB-->>Job: councilIDs

  loop each council
    %% Step 2: load subscriptions
    Job->>DB: LoadImmediateDeviceSubscriptions(councilID)<br/>(preload device_subscriptions)
    DB-->>Job: subscriptions

    loop each subscription
      %% Step 3: resolve device scope
      Job->>DB: ResolveDevicesForSubscription()<br/>(all / applications / individual)
      DB-->>Job: devices

      loop each device
        %% Step 4: tenant safety
        Job->>Job: ensureDeviceBelongsToCouncil(device, councilID)

        %% Step 5: detect transition
        Job->>DB: DeviceStatusChanged()<br/>(ORDER snapshot_at DESC LIMIT 2)
        DB-->>Job: latest, previous

        alt status changed
          %% Step 6: deduplication
          Job->>DB: WasImmediateDeviceAlertSent()<br/>(subscription + device + snapshot + status + email)
          DB-->>Job: alreadySent?

          alt not sent
            %% Step 7: notify + record
            Job->>Mail: Send immediate device HTML email
            Job->>DB: MarkImmediateDeviceAlertSent()<br/>(INSERT device_alert_deliveries)
          else already sent
            Job-->>Job: Skip duplicate
          end
        else no change
          Job-->>Job: Skip
        end
      end
    end
  end
