# Daily Device Alerts — Detailed Flow

## When this runs

- Triggered **once per day**
- Scheduled in **Europe/London** timezone
- Reports on the **previous full local day**
  (`00:00 → 24:00`, converted to UTC for DB queries)

---

## Purpose

Daily device alerts provide a **summary of device status transitions**
during the day, or explicitly confirm stability.

They are designed to answer:

> “Did any device change status yesterday?”

If no transitions occurred for this subscription scope, the email still sends,
showing **“All devices are stable”**.

---

## Exact execution flow (matches code)

```mermaid
sequenceDiagram
  autonumber
  participant Cron as Cron Scheduler
  participant Job as Daily Device Job
  participant DB as Database
  participant Mail as Email Service

  Cron->>Job: RunDailyDeviceReportsOnce()<br/>(yesterday, London time)

  %% Step 1: discover councils with daily device subscriptions
  Job->>DB: SELECT DISTINCT council_id<br/>FROM alert_subscriptions<br/>WHERE active AND daily_devices
  DB-->>Job: councilIDs

  loop each council
    %% Step 2: load subscriptions (preload device_subscriptions)
    Job->>DB: LoadDailyDeviceSubscriptions(councilID)
    DB-->>Job: subscriptions

    loop each subscription
      %% Step 3: resolve devices for subscription scope
      Job->>DB: ResolveDevicesForSubscription()<br/>(all/apps/individual)
      DB-->>Job: devices

      %% Step 4: build report rows using history window
      loop each device
        Job->>DB: LoadDeviceHistoryRange()<br/>snapshot_at asc<br/>(fromUTC, toUTC)
        DB-->>Job: history snapshots

        Job->>Job: CompressDeviceStatusChanges()<br/>(keep transitions only)
      end

      %% Step 5: send daily email (rows may be empty)
      Job->>Mail: Send daily digest HTML<br/>(changes or “All stable”)
    end
  end
