# OPS_PLAYBOOKS - playbook‌های عملیاتی

## شاهکار Down

### علائم

- اعتبارسنجی شاهکار fail می‌شود
- timeout در endpoint شاهکار
- خطای network

###steps

```
1. Retry 3 بار با exponential backoff
2. اگر موفق نشد → circuit breaker open
3. Route to manual review queue
4. Alert ops channel (#incidents)
5. Update dashboard incident
6. Monitor آمار retry
7. Once resolved → circuit breaker reset
```

### Escalation

| مدت | اقدام |
|-----|-------|
| < 15m | monitoring |
| 15-30m | notify on-call |
| > 30m | page manager |

---

## PSP Outage

### علائم

- پرداخت successful نیست
- gateway timeout
- callback دریافت نمی‌شود

### steps

```
1. Mark payment as PENDING
2. Offer wallet/manual method
3. Suspend auto-failure
4. Alert finance/ops
5. Manual reconciliation post-recovery
```

### Escalation

| مدت | اقدام |
|-----|-------|
| < 30m | monitoring |
| 30-60m | notify finance |
| > 60m | page manager |

---

## Tracking Provider Down

### علائم

- درخواست رهگیری fail
- timeout
- invalid response

###steps

```
1. Move requests to retry queue
2. Exponential backoff (1m, 2m, 4m, 8m, 16m)
3. If exhausted after 3h → ops followup status
4. Create high priority ticket
5. Manual tracking code issue
```

### Escalation

| مدت | اقدام |
|-----|-------|
| < 1h | monitoring |
| 1-3h | notify ops |
| > 3h | page ops |

---

## Queue Lag

### علائم

- پیام‌های صف با age > 5m
- consumer latency > 10s

###steps

```
1. Detect lag threshold (queue > 1000)
2. Scale consumers horizontally
3. Inspect poison messages
4. Dead letter suspicious messages
5. Replay safe messages from checkpoint
6. Alert DevOps
```

### Escalation

| مدت | اقدام |
|-----|-------|
| < 10m | monitoring |
| 10-30m | auto-scale |
| > 30m | page DevOps |

---

## Fraud Spike

### علائم

- افزایش غیرعادی assisted signing
- pattern مشکوک در امضا
- multiple IPs

###steps

```
1. Enable stricter policies
2. Force manual review for risky flows
3. Temporarily disable high-risk assisted signing
4. Notify security + ops
5. Review recent logs
6. Block suspicious users
```

### Escalation

| مدت | اقدام |
|-----|-------|
| فوری | notify security |
| < 30m | block IPs |
| > 30m | page security lead |

---

## Legal Hold Urgent Request

### علائم

- درخواست رسمی از مرجع قضایی
- نیاز به توقیف فوری

###steps

```
1. Verify judicial reference
2. Create dual-control request (2 approvals)
3. Apply legal hold scope
4. Freeze relevant contract actions
5. Audit everything
6. Notify legal
7. Document in system
```

### Escalation

**همیشه urgent** → Page legal + notify manager

---

## Database Issue

### علائم

- connection timeout
- query slow
- deadlock

###steps

```
1. Check connection pool
2. Kill long queries
3. Restart connections if needed
4. Alert DBA
5. Run health check
```

---

## High Load / DDoS

### علائم

- request spike
- error rate increase
- latency spike

###steps

```
1. Enable rate limiting
2. Scale if auto-scale enabled
3. Block malicious IPs
4. Serve static from cache
5. Alert ops
6. Review logs
```

---

## Data Corruption

### علائم

- inconsistent data
- checksum mismatch

###steps

```
1. Stop writes immediately
2. Identify affected records
3. Restore from backup if needed
4. Verify integrity
5. Document incident
6. Review root cause
```

---

## Contact List

| نقش | مسئول | contact |
|-----|-------|--------|
| On-Call DevOps | 24/7 | oncall@amline.ir |
| On-Call Ops | 24/7 | ops@amline.ir |
| Security | 24/7 | security@amline.ir |
| Legal | business hours | legal@amline.ir |
| DBA | business hours | dba@amline.ir |

---

## Status Page

**URL:** status.amline.ir

**Channels:**

- #incidents (Slack)
- #ops (Slack)
- alerts@amline.ir

---

## Runbooks Index

| Runbook | priority | owner |
|--------|----------|-------|
| Shahkar Down | P1 | DevOps |
| PSP Outage | P1 | DevOps |
| Tracking Down | P2 | Ops |
| Queue Lag | P2 | DevOps |
| Fraud Spike | P1 | Security |
| Legal Hold | P1 | Legal |
| Database Issue | P1 | DBA |
| High Load | P2 | DevOps |
| Data Corruption | P1 | DBA |