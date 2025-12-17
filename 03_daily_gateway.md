# Daily Gateway Alerts — Detailed Flow

## When this runs

- Triggered **once per day**
- Scheduled in **Europe/London** timezone
- Reports on the **previous full local day**
  (`00:00 → 24:00`, converted to UTC for database queries)

---

## Purpose

Daily gateway alerts provide a **summary view** of gateway health transitions over a day.

They answer:

> “Which gateways changed state yesterday — and what were the transitions?”

They also provide reassurance:
If nothing changed, we still send an email saying **all gateways were stable**.

---

## What it reads from the database

- Configuration:
  - `alert_subscriptions` (active + daily_gateways enabled)
  - `device_subscriptions` (optional scoping, used when not “all gateways”)

- Monitoring truth:
  - `gateway_histories` (snapshots within the day window)

---

## Why daily emails are always sent (even with no transitions)

Daily reporting is a *digest / operational confirmation*.
If we only emailed “when changes exist”, silence would be ambiguous:
- did nothing happen?
- or did the job fail?
- or was email broken?

Sending an explicit “✅ stable” email makes monitoring **trustworthy**.

---

## Exact execution flow (matches code)

```mermaid
sequenceDiagram
  autonumber
  participant Cron as Cron Scheduler
  participant Job as Daily Gateway Job
  participant DB as Database
  participant Mail as Email Service

  Cron->>Job: RunDailyGatewayReportsOnce()<br/>(yesterday, London time)

  Job->>DB: SELECT DISTINCT council_id<br/>FROM alert_subscriptions<br/>WHERE active AND daily_gateways
  DB-->>Job: councilIDs

  loop each council
    Job->>DB: LoadDailyGatewaySubscriptions(councilID)<br/>(preload device_subscriptions)
    DB-->>Job: subscriptions

    Note over Job: Build local-day window<br/>[00:00..24:00] London → UTC

    loop each subscription
      Job->>DB: ResolveGatewaysForSubscription()<br/>(IsAllGateways OR scoped)
      DB-->>Job: gateways

      loop each gateway
        Job->>DB: LoadGatewayHistoryRange()<br/>snapshot_at asc<br/>(fromUTC, toUTC)
        DB-->>Job: history snapshots

        Job->>Job: CompressGatewayStatusChanges(history)<br/>(keep transitions only)
      end

      Job->>Mail: Send daily digest email<br/>(transitions OR “All stable”)
    end
  end
