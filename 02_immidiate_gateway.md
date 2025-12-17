# Immediate Gateway Alerts — Detailed Flow

## When this runs

- Triggered by a **cron job every hour**
- Uses a **polling model** (safe to re-run)
- Evaluates **status transitions only**
- Emails are sent **only when a change is detected**

---

## Purpose

Immediate gateway alerts notify **Alertees** quickly when a gateway transitions
between health states (for example: `green → amber`, `amber → red`).

This alert mode is designed for **operational reaction**, not reporting.

---

## What it reads from the database

### Configuration
- `alert_subscriptions`
  - `active = true`
  - `immediate_gateways = true`
- `device_subscriptions`
  - Used only when the subscription is **not** `IsAllGateways`
  - Defines scoped gateways

### Monitoring truth
- `gateway_histories`
  - Latest two snapshots per gateway
  - Ordered by `snapshot_at DESC`

### Delivery tracking (idempotency)
- `alert_deliveries`
  - Records every successfully sent immediate alert
  - Prevents duplicate emails

---

## Why delivery tracking is required (key difference from daily alerts)

Immediate alerts are evaluated by **polling jobs**, which means the same transition
may be observed multiple times.

This can happen if the job:
- runs again with unchanged data,
- restarts after sending but before committing state,
- runs concurrently across workers.

Because of this, **alert sending must be idempotent**.

The `alert_deliveries` table guarantees:

> *Exactly one email per subscription, per gateway, per snapshot, per recipient.*

---

## Exact execution flow (matches implementation)

```mermaid
sequenceDiagram
  autonumber
  participant Cron as Cron Scheduler
  participant Job as Immediate Gateway Job
  participant DB as Database
  participant Mail as Email Service

  Cron->>Job: RunImmediateGatewayAlerts()

  %% Step 1: discover councils
  Job->>DB: SELECT DISTINCT council_id<br/>FROM alert_subscriptions<br/>WHERE active AND immediate_gateways
  DB-->>Job: councilIDs

  loop each council
    %% Step 2: load subscriptions
    Job->>DB: LoadImmediateGatewaySubscriptions(councilID)<br/>(preload device_subscriptions)
    DB-->>Job: subscriptions

    loop each subscription
      %% Step 3: resolve gateway scope
      Job->>DB: ResolveGatewaysForSubscription()<br/>(IsAllGateways OR scoped)
      DB-->>Job: gateways

      loop each gateway
        %% Step 4: detect transition
        Job->>DB: GatewayStatusChanged()<br/>(ORDER snapshot_at DESC LIMIT 2)
        DB-->>Job: latest, previous

        alt status changed
          %% Step 5: deduplication
          Job->>DB: WasImmediateGatewayAlertSent()<br/>(subscription + gateway + snapshot + status + email)
          DB-->>Job: alreadySent?

          alt not sent
            %% Step 6: notify + record
            Job->>Mail: Send immediate gateway email
            Job->>DB: MarkImmediateGatewayAlertSent()<br/>(INSERT alert_deliveries)
          else already sent
            Job-->>Job: Skip duplicate
          end

        else no change
          Job-->>Job: Skip
        end
      end
    end
  end
