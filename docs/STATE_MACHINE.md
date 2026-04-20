# STATE_MACHINE - نمودار وضعیت‌ها

## نمودار انتقال وضعیت‌ها

```mermaid
stateDiagram-v2
    [*] --> DRAFT
    DRAFT --> AWAITING_COUNTERPARTY : invite_sent
    AWAITING_COUNTERPARTY --> AWAITING_COUNTERPARTY_FIX : counterparty_requests_fix
    AWAITING_COUNTERPARTY_FIX --> DRAFT : creator_updates_draft
    AWAITING_COUNTERPARTY --> AWAITING_SIGNATURES : counterparty_accepts
    AWAITING_COUNTERPARTY --> EXPIRED : invite_timeout

    AWAITING_SIGNATURES --> PARTIALLY_SIGNED : some_signatures_collected
    PARTIALLY_SIGNED --> AWAITING_SIGNATURES : more_signatures_needed
    PARTIALLY_SIGNED --> AWAITING_PAYMENTS : all_required_signatures_collected
    AWAITING_SIGNATURES --> EXPIRED : signature_timeout

    AWAITING_PAYMENTS --> COMMISSION_PENDING : commission_invoice_open
    COMMISSION_PENDING --> AWAITING_PAYMENTS : commission_partial
    AWAITING_PAYMENTS --> UNDER_REVIEW : all_required_payments_done
    AWAITING_PAYMENTS --> CANCELLATION_PENDING : payment_timeout_or_withdrawal

    UNDER_REVIEW --> AWAITING_FIX : expert_requests_fix
    AWAITING_FIX --> UNDER_REVIEW : fix_submitted_and_valid
    AWAITING_FIX --> CANCELLATION_PENDING : fix_timeout

    UNDER_REVIEW --> AWAITING_TRACKING : approved_and_tracking_required
    UNDER_REVIEW --> ACTIVE : approved_without_tracking
    AWAITING_TRACKING --> ACTIVE : tracking_issued
    AWAITING_TRACKING --> OPS_FOLLOWUP : provider_error
    OPS_FOLLOWUP --> AWAITING_TRACKING : retry
    OPS_FOLLOWUP --> CANCELLATION_PENDING : unresolved_timeout

    ACTIVE --> COMPLETED : natural_completion
    ACTIVE --> RENEWAL_PENDING : renewal_requested
    ACTIVE --> AMENDMENT_PENDING : addendum_requested
    ACTIVE --> CORRECTION_PENDING : correction_requested
    ACTIVE --> CANCELLATION_PENDING : cancellation_requested
    ACTIVE --> DISPUTE_OPEN : dispute_opened
    ACTIVE --> WAITING_FOR_THIRD_PARTY : external_approval_needed
    ACTIVE --> PENDING_CONDITION : condition_pending

    WAITING_FOR_THIRD_PARTY --> ACTIVE : third_party_approved
    PENDING_CONDITION --> ACTIVE : condition_satisfied
    PENDING_CONDITION --> SUSPENDED : condition_failed_soft
    PENDING_CONDITION --> TERMINATED : condition_failed_hard

    RENEWAL_PENDING --> ACTIVE : renewal_completed
    AMENDMENT_PENDING --> ACTIVE : addendum_signed
    CORRECTION_PENDING --> ACTIVE : correction_approved

    CANCELLATION_PENDING --> MUTUALLY_CANCELLED : mutual_acceptance
    CANCELLATION_PENDING --> TERMINATED : one_sided_legal_termination
    DISPUTE_OPEN --> RESOLVED : settlement_or_decision
    DISPUTE_OPEN --> SUSPENDED : judicial_freeze
    SUSPENDED --> ACTIVE : suspension_lifted
    SUSPENDED --> INVALIDATED : final_invalidation

    COMPLETED --> ARCHIVED
    EXPIRED --> ARCHIVED
    MUTUALLY_CANCELLED --> ARCHIVED
    TERMINATED --> ARCHIVED
    RESOLVED --> ARCHIVED
    INVALIDATED --> ARCHIVED
```

---

## جدول انتقال وضعیت‌ها

| از | به | trigger | شرط |
|---|-----|---------|------|
| DRAFT | AWAITING_COUNTERPARTY | invite_sent | - |
| DRAFT | EXPIRED | no_response | 72h |
| AWAITING_COUNTERPARTY | AWAITING_SIGNATURES | counterparty_accepts | - |
| AWAITING_COUNTERPARTY | AWAITING_COUNTERPARTY_FIX | counterparty_request_fix | - |
| AWAITING_COUNTERPARTY | EXPIRED | no_response | 72h |
| AWAITING_COUNTERPARTY_FIX | AWAITING_COUNTERPARTY | fix_submitted | - |
| AWAITING_COUNTERPARTY_FIX | EXPIRED | no_fix | 72h |
| AWAITING_SIGNATURES | PARTIALLY_SIGNED | partial_signature | - |
| AWAITING_SIGNATURES | AWAITING_PAYMENTS | all_signed | - |
| AWAITING_SIGNATURES | EXPIRED | no_completion | 7d |
| PARTIALLY_SIGNED | AWAITING_PAYMENTS | all_signed | - |
| PARTIALLY_SIGNED | EXPIRED | no_completion | 7d |
| AWAITING_PAYMENTS | COMMISSION_PENDING | commission_invoice | - |
| AWAITING_PAYMENTS | UNDER_REVIEW | payment_complete | - |
| AWAITING_PAYMENTS | CANCELLATION_PENDING | no_payment | 5d |
| COMMISSION_PENDING | UNDER_REVIEW | commission_paid | - |
| UNDER_REVIEW | AWAITING_FIX | review_rejected | - |
| UNDER_REVIEW | AWAITING_TRACKING | review_approved | tracking_required |
| UNDER_REVIEW | ACTIVE | review_approved | no_tracking |
| AWAITING_FIX | UNDER_REVIEW | fix_submitted | - |
| AWAITING_FIX | CANCELLATION_PENDING | no_fix | 7d |
| AWAITING_TRACKING | ACTIVE | tracking_complete | - |
| AWAITING_TRACKING | OPS_FOLLOWUP | provider_error | - |
| OPS_FOLLOWUP | ACTIVE | resolved | - |
| OPS_FOLLOWUP | CANCELLATION_PENDING | unresolved | 14d |
| ACTIVE | COMPLETED | contract_ended | - |
| ACTIVE | RENEWAL_PENDING | renewal_requested | - |
| ACTIVE | AMENDMENT_PENDING | addendum_requested | - |
| ACTIVE | CORRECTION_PENDING | correction_requested | - |
| ACTIVE | CANCELLATION_PENDING | cancellation_requested | - |
| ACTIVE | DISPUTE_OPEN | dispute_submitted | - |
| ACTIVE | PENDING_CONDITION | condition_pending | - |
| PENDING_CONDITION | ACTIVE | condition_satisfied | - |
| PENDING_CONDITION | SUSPENDED | condition_failed | soft |
| PENDING_CONDITION | TERMINATED | condition_failed | hard |
| RENEWAL_PENDING | ACTIVE | renewal_complete | - |
| RENEWAL_PENDING | EXPIRED | no_renewal | - |
| AMENDMENT_PENDING | ACTIVE | amendment_signed | - |
| CORRECTION_PENDING | ACTIVE | correction_approved | - |
| CANCELLATION_PENDING | MUTUALLY_CANCELLED | mutual_cancellation | - |
| CANCELLATION_PENDING | TERMINATED | unilateral_termination | - |
| DISPUTE_OPEN | RESOLVED | resolved | - |
| DISPUTE_OPEN | SUSPENDED | judicial_freeze | - |
| DISPUTE_OPEN | TERMINATED | terminated | - |
| SUSPENDED | ACTIVE | suspension_lifted | - |
| SUSPENDED | INVALIDATED | final_invalidation | - |
| COMPLETED | ARCHIVED | archive | - |
| EXPIRED | ARCHIVED | archive | - |

---

## قواعد انقضا

| پارامتر | مدت پیش‌فرض |
|---------|-------------|
| دعوت | 72 ساعت |
| امضا | 7 روز |
| پرداخت | 5 روز |
| رفع نقص | 7 روز |
| پیگیری رهگیری | 14 روز |

---

## وضعیت‌های نمایش کاربر

| فنی | کاربری |
|-----|--------|
| DRAFT | پیش‌نویس |
| AWAITING_COUNTERPARTY | منتظر اقدام طرف مقابل |
| AWAITING_SIGNATURES | منتظر امضا |
| AWAITING_PAYMENTS | منتظر پرداخت |
| UNDER_REVIEW | در حال بررسی |
| ACTIVE | فعال |
| COMPLETED | پایان‌یافته |
| DISPUTE_OPEN | مشکل/اختلاف |
| TERMINATED | فسخ شده |
| INVALIDATED | ابطال شده |

---

## نقش‌های مجاز برای هر وضعیت

| وضعیت | مجوز به |
|-------|--------|
| DRAFT | ایجاد، ویرایش، حذف |
| AWAITING_COUNTERPARTY | مشاهده، لغو |
| AWAITING_SIGNATURES | امضا |
| AWAITING_PAYMENTS | پرداخت |
| UNDER_REVIEW | مشاهده |
| ACTIVE | مشاهده، اقدام حقوقی |
| COMPLETED | مشاهده |
| ARCHIVED | فقط مشاهده |