# Why We Use alert_deliveries

## Problem

Immediate alerts are evaluated by scheduled jobs that:
- run repeatedly
- may restart
- may scale across workers
- may observe the same status change more than once

Without protection, this would cause **duplicate emails** to be sent for the
same device or gateway event.

This is especially likely in a polling-based system where alert evaluation is
decoupled from data ingestion.

---

## Solution: Delivery tracking

The `alert_deliveries` (and `device_alert_deliveries`) tables record **every
successfully sent immediate alert**.

Each row represents a single notification delivered to a specific Alertee
(recipient), and acts as an **idempotency record** for alert sending.

A delivery is uniquely identified by the following logical key:



Where:
- **alert_subscription_id** identifies which subscription triggered the alert
- **target_id** is the affected gateway or device
- **snapshot_at** identifies the exact snapshot that caused the alert
- **status** is the resulting state (e.g. `red`, `amber`)
- **email** identifies the Alertee who received the notification

---

## How it is used

When an immediate alert is evaluated:

1. The system checks `alert_deliveries` to see whether a matching delivery
   already exists.
2. If a row exists, the alert is skipped.
3. If no row exists, the email is sent and a new delivery row is inserted.

This makes the alert-sending operation **safe to repeat** and ensures that
each alert is sent **exactly once per snapshot per subscription per recipient**.

---

## Why we cannot store this on history tables

`gateway_histories` and `device_histories` represent **monitoring history** —
what actually happened in the system over time.

A single history snapshot may need to notify:
- multiple subscriptions
- multiple Alertees
- different alert scopes (device, gateway, application)

Because of this, a simple “sent” flag on a history row would be ambiguous:
*sent to whom, and for which subscription?*

In addition, history tables are used for dashboards, analytics, and auditing.
Mixing notification state into monitoring history would tightly couple alerting
logic with data ingestion and make reprocessing unsafe.

---

## Why we cannot store this on gateways or devices

`gateways` and `devices` tables store the **current state** only.

Immediate alerts are triggered by **events** (state transitions between two
snapshots), not by the current row itself.

Storing delivery state on these tables would:
- lose information about which snapshot triggered the alert
- fail to support multiple recipients or subscriptions
- break under retries or parallel workers

---

## What this guarantees

Using delivery tracking ensures that the system is:

- **Idempotent** — the same alert is never sent twice
- **Resilient** — jobs can restart or retry safely
- **Scalable** — multiple workers can run concurrently
- **Auditable** — every sent alert is recorded with full context

---

## Summary

- **History tables** describe *what happened*.
- **Gateway and device tables** describe *current state*.
- **Delivery tables** describe *who was notified about what*.

These concerns are intentionally kept separate to ensure correctness,
scalability, and clarity in the alerting system.
