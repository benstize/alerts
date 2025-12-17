# Alerts Architecture — Overview

## Purpose

This document explains how alert emails are generated and delivered for
LoRaWAN **gateways** and **devices**, covering both **immediate** and **daily** alerts.

The alerting system is **multi-tenant** and always scoped by:
- **Council**
- **Alert subscription**
- **Recipient (Alertee)**

---

## Core concepts

### Monitoring snapshots (truth)
Time-series health snapshots stored in:
- `gateway_histories`
- `device_histories`

These tables represent **what happened** (monitoring truth).

---

### Alert configuration (who + scope)
Determines **who receives alerts** and **what objects are included**:
- `alert_subscriptions` (recipient email + alert modes + “all devices/gateways” toggles + application_ids)
- `device_subscriptions` (fine-grained scope: device / gateway / application)

Scope can be:
- all gateways/devices
- by application
- by individual device
- by individual gateway (for gateway alerts)

---

### Delivery tracking (only for immediate)
Immediate alerts require idempotency (no duplicates):
- `alert_deliveries` (gateway immediate)
- `device_alert_deliveries` (device immediate)

These tables represent **what was notified** (who got what, and when).

---

## High-level orchestration (Immediate alert pipeline)

```mermaid
flowchart TB
  CRON["Cron scheduler<br/>(hourly polling)"]
  COUNCILS["Find councils with active<br/>immediate subscriptions"]
  SUBS["Load subscriptions<br/>(per council)"]
  TARGETS["Resolve targets<br/>(all or scoped)"]
  CHANGE["Detect transition<br/>(latest vs previous snapshot)"]
  DEDUP["Check delivery table<br/>(idempotency)"]
  SEND["Send email"]
  RECORD["Insert delivery record"]
  SKIP["Skip safely"]

  CRON --> COUNCILS --> SUBS --> TARGETS --> CHANGE
  CHANGE -->|changed| DEDUP
  CHANGE -->|no change| SKIP
  DEDUP -->|not sent| SEND --> RECORD
  DEDUP -->|already sent| SKIP
