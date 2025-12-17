# Hourly System Flow — Sync + Alerts (Council-scoped)

## Purpose

This document shows the **full end-to-end runtime flow** in the backend:

1) **Hourly TTN sync & current-state upsert** (inventory pipeline)
2) **Immediate alerts** (polling transitions + delivery dedupe)
3) **Daily reports** (local-day window summaries)

Everything is always scoped by **council_id** (multi-tenant).

---


## The key tables (mental model)

- **Current state (dashboard / inventory UI)**
  - `devices` (latest snapshot fields)
  - `gateways` (latest snapshot fields)
  - `applications`

- **Monitoring truth (time-series)**
  - `device_histories`
  - `gateway_histories`

- **Alert configuration**
  - `alert_subscriptions` (recipient + enabled modes + all/apps toggles)
  - `device_subscriptions` (optional scope rows: device / gateway / application)

- **Idempotency (only for immediate)**
  - `device_alert_deliveries`
  - `alert_deliveries` (gateway deliveries)

---

## Runtime overview (how the process actually runs)

### 1) Hourly inventory pipeline (data freshness)

This is the job that keeps `devices`, `gateways`, and `applications` up to date
for the dashboard and for computing RAG summaries.

```mermaid
sequenceDiagram
  autonumber
  participant Cron as ScheduleHourly
  participant Job as RunOnce()
  participant DB as Database
  participant TTN as TTN API
  participant Inv as Inventory Queries
  participant Up as UpsertCurrentState()

  Cron->>Job: RunOnce() (hourly)

  Job->>DB: SELECT councils with TTN credentials
  DB-->>Job: council list

  loop each council (workers)
    Job->>TTN: SyncCouncilFromTTN(ctx, councilID)
    TTN-->>Job: inventory sync completed

    Job->>Inv: QueryInventoryLikeHandler(ctx, councilID)
    Inv-->>Job: applications, gateways, devices(latest)

    Job->>Up: UpsertCurrentState(ctx, councilID, apps, gws, devices, deleteStale=true)
    Up->>DB: Upsert applications
    Up->>DB: Update devices latest snapshot fields
    Note over Up,DB: device_histories are inserted elsewhere\n(this step updates only current snapshot on devices)
  end
