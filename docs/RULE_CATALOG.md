# RULE_CATALOG - کاتالوگ قواعد

## جدول قواعد پایه

| Rule ID | عنوان | پیش‌فرض | نوع | Scope |
|--------|-------|--------|-----|-------|
| RULE_INVITE_TTL | مهلت دعوت | 72h | Time Policy | Contract Template |
| RULE_SIGNATURE_TTL | مهلت امضا | 7d | Time Policy | Contract Template |
| RULE_PAYMENT_TTL | مهلت پرداخت | 5d | Time Policy | Contract Template |
| RULE_FIX_TTL | مهلت رفع نقص | 7d | Time Policy | Review |
| RULE_MAX_AMENDMENTS | حداکثر اصلاح | 3 | UX/Business | Contract |
| RULE_OTP_ATTEMPTS | حداکثر تلاش OTP | 3 | Security | Global |
| RULE_OTP_LOCKOUT | قفل OTP | 15m | Security | Global |
| RULE_ASSISTED_SIGNING_MAX_AMOUNT | سقف Assisted ساده | 500M Toman | Risk | Compliance/Profile |
| RULE_COMMISSION_VAT | مالیات کمیسیون | 9% | Financial | Compliance/Profile |
| RULE_AUTO_CANCEL_AFTER_EXPIRY | لغو خودکار | true | Lifecycle | Template |
| RULE_DISPUTE_SLA_HIGH | SLA اختلاف High | 72h | Ops | Global |
| RULE_MAX_LEAD_PER_ADVISOR | حداکثر لید مشاور | 5 | Business | Agency |
| RULE_MAX_LEAD_PER_USER | حداکثر لید کاربر | 3 | Business | User |
| RULE_LEAD_AUTO_LOST_DAYS | لید اتوماتیک Lost | 30 | Business | Global |
| RULE_SUPPORT_SLA_GENERAL | SLA پشتیبانی عمومی | 24h | Ops | Global |
| RULE_SUPPORT_SLA_FINANCIAL | SLA پشتیبانی مالی | 12h | Ops | Global |
| RULE_SUPPORT_SLA_LEGAL | SLA پشتیبانی حقوقی | 8h | Ops | Global |

---

## سلسله مراتب Policy

```
1. Global Platform Policy
   ↓
2. Compliance Profile
   ↓
3. Contract Template Policy
   ↓
4. Agency Policy
   ↓
5. Contract Instance Override
```

---

## دسته‌بندی قواعد

| Category | توضیح |
|---------|-------|
| VALIDATION_RULE | اعتبارسنجی ورودی |
| SIGNATURE_RULE | قوانین امضا |
| PAYMENT_RULE | قوانین پرداخت |
| TRACKING_RULE | قوانین رهگیری |
| LEGAL_ACTION_RULE | اقدامات حقوقی |
| FRAUD_RULE | جلوگیری از تقلب |
| UX_RULE | تجربه کاربری |

---

## حل تعارض

* **اولویت:** priority پایین‌تر عددی = اولویت بالاتر
* **Version:** در priority مساوی = version جدیدتر优先
* **ثبت:** conflict ثبت می‌شود در AuditLog

---

## قوانین جزئی

### RULE_INVITE_TTL

| ویژگی | مقدار |
|-------|-------|
| نوع | Time Policy |
| فرمت | number + unit (h/m/d) |
| پیش‌فرض | 72h |
| حداقل | 1h |
| حداکثر | 168h (7d) |
| scope | Contract Template |
| قابل override | بله |

### RULE_SIGNATURE_TTL

| ویژگی | مقدار |
|-------|-------|
| نوع | Time Policy |
| فرمت | number + unit (h/m/d) |
| پیش‌فرض | 7d |
| حداقل | 1h |
| حداکثر | 30d |
| scope | Contract Template |
| قابل override | بله |

### RULE_PAYMENT_TTL

| ویژگی | مقدار |
|-------|-------|
| نوع | Time Policy |
| فرمت | number + unit (h/m/d) |
| پیش‌فرض | 5d |
| حداقل | 1h |
| حداکثر | 30d |
| scope | Contract Template |
| قابل override | بله |

### RULE_OTP_ATTEMPTS

| ویژگی | مقدار |
|-------|-------|
| نوع | Security |
| فرمت | Integer |
| پیش‌فرض | 3 |
| حداقل | 1 |
| حداکثر | 10 |
| scope | Global |
| قابل override | خیر |

### RULE_OTP_LOCKOUT

| ویژگی | مقدار |
|-------|-------|
| نوع | Security |
| فرمت | number + unit (h/m/s) |
| پیش‌فرض | 15m |
| حداقل | 1m |
| حداکثر | 60m |
| scope | Global |
| قابل override | خیر |

### RULE_ASSISTED_SIGNING_MAX_AMOUNT

| ویژگی | مقدار |
|-------|-------|
| نوع | Risk |
| فرمت | Integer (Toman) |
| پیش‌فرض | 500,000,000 |
| حداقل | 0 |
| حداکثر | 10,000,000,000 |
| scope | Compliance/Profile |
| قابل override | بله |

### RULE_COMMISSION_VAT

| ویژگی | مقدار |
|-------|-------|
| نوع | Financial |
| فرمت | Percentage |
| پیش‌فرض | 9% |
| حداقل | 0% |
| حداکثر | 25% |
| scope | Compliance/Profile |
| قابل override | خیر |

---

## متدهای استفاده از Rule

```typescript
// دریافت مقدار rule
const ttl = getRule('RULE_SIGNATURE_TTL');
// '7d'

// تبدیل به میلی‌ثانیه
const ttlMs = parseDuration(ttl); // 604800000

// بررسی فعال بودن rule
const enabled = getRule('RULE_AUTO_CANCEL_AFTER_EXPIRY');
// true

// override کردن rule برای یک قرارداد
setRule('RULE_SIGNATURE_TTL', '14d', { contractId: 'xxx' });
```

---

## Validation Rules

### هویت

| Rule | شرط |
|------|-----|
| national_id | 10 رقم، فقط عدد |
| mobile | 11 رقم، فرمت صحیح |
| shahkar_verified | true برای امضا |
| شخص حقوقی | شناسه ملی + شماره ثبت الزامی |

### طرفین

| Rule | شرط |
|------|-----|
| حداقل دو سمت | ≥ 2 |
| هر سمت حداقل یک party | ≥ 1 |
| هر party حداقل یک member | ≥ 1 |
| مجموع سهم‌ها | = 100% |
| تعارض نقش | ممنوع |

### ملک

| Rule | شرط |
|------|-----|
| نوع ملک | الزامی |
| کاربری | الزامی |
| total_area | > 0 |
| آدرس و کدپستی | الزامی |

### مالی

| Rule | شرط |
|------|-----|
| total_amount | > 0 |
| قسطی | installment_count > 0 |
| مجموع اقساط + پیش‌پرداخت | = مبلغ کل |
| اجاره | ودیعه یا اجاره > 0 |
| settlement_mode=CHEQUE | ChequeRecord الزامی |

### امضا

| Rule | شرط |
|------|-----|
| status | AWAITING_SIGNATURES یا PARTIALLY_SIGNED |
| preview viewed | = true |
| otp | معتبر |
| representative | authority verified + non-expired + CAN_SIGN |
| assisted | assisted consent ثبت شده |