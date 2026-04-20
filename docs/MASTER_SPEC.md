# سند مادر اجرایی پلتفرم قرارداد املاین

**نسخه:** 1.0  
**تاریخ:** 2026-04-20  
**مخاطب:** CTO، Product، UX/UI، Frontend، Backend، QA، DevOps، Ops، Security

---

## 1) هدف سند

مرجع واحد برای طراحی، پیاده‌سازی، تست، استقرار و عملیات پلتفرم نسل جدید املاین.

## 2) دامنه

* قراردادهای ملکی (12 نوع)
* امضای OTP و دیجیتال
* احراز هویت شاهکار
* پرداخت و کمیسیون
* رهگیری املاک
* اقدامات حقوقی پس از عقد
* لید و پشتیبانی
* پنل مشاور، پنل مردم، پنل ادمین

---

## 3) موتورهای اصلی (20 موتور)

| # | موتور | توضیح |
|---|-------|-------|
| 1 | Identity Engine | مدیریت هویت و احراز |
| 2 | Party & Role Engine | مدیریت طرفین و نقش‌ها |
| 3 | Authority Engine | مدیریت نمایندگی |
| 4 | Draft Engine | مدیریت پیش‌نویس |
| 5 | Version Engine | مدیریت نسخه‌ها |
| 6 | Template & Clause Engine | قالب و بندها |
| 7 | Signature & Evidence Engine | امضا و شواهد |
| 8 | Payment Engine | پرداخت |
| 9 | Commission Engine | کمیسیون |
| 10 | Tracking Engine | رهگیری |
| 11 | Legal Action Engine | اقدامات حقوقی |
| 12 | Lead Engine | لید |
| 13 | Support Engine | پشتیبانی |
| 14 | Notification Engine | اعلان‌ها |
| 15 | Audit / Risk / Ops Engine | ممیزی و ریسک |
| 16 | Reporting / Reconciliation Engine | گزارش و تطبیق |
| 17 | Condition Engine | شروط |
| 18 | Cheque / Sayad Engine | چک و صیاد |
| 19 | Document Management Engine | مدیریت اسناد |
| 20 | Frontend Experience Engine | تجربه کاربری |

---

## 4) وضعیت‌های قرارداد (27 وضعیت)

| # | Status | نمایش کاربری | رنگ |
|---|--------|-------------|-----|
| 1 | DRAFT | پیش‌نویس | خاکستری |
| 2 | AWAITING_COUNTERPARTY | در انتظار تأیید | آبی |
| 3 | AWAITING_COUNTERPARTY_FIX | درخواست اصلاح | زرد |
| 4 | AWAITING_SIGNATURES | منتظر امضا | نارنجی |
| 5 | PARTIALLY_SIGNED | بخشی امضا | نارنجی |
| 6 | AWAITING_PAYMENTS | منتظر پرداخت | زرد |
| 7 | COMMISSION_PENDING | منتظر کمیسیون | زرد |
| 8 | UNDER_REVIEW | در حال بررسی | آبی |
| 9 | AWAITING_FIX | نیاز به رفع نقص | قرمز |
| 10 | AWAITING_TRACKING | در حال رهگیری | بنفش |
| 11 | OPS_FOLLOWUP | پیگیری عملیات | بنفش |
| 12 | WAITING_FOR_THIRD_PARTY | منتظر تأیید ثالث | بنفش |
| 13 | PENDING_CONDITION | معلق به شرط | بنفش روشن |
| 14 | ACTIVE | فعال | سبز |
| 15 | COMPLETED | پایان‌یافته | طوسی |
| 16 | EXPIRED | منقضی | قرمز |
| 17 | RENEWAL_PENDING | تمدید در جریان | آبی |
| 18 | AMENDMENT_PENDING | متمم در جریان | نارنجی |
| 19 | CORRECTION_PENDING | اصلاحیه در جریان | نارنجی |
| 20 | CANCELLATION_PENDING | درخواست فسخ | قرمز |
| 21 | MUTUALLY_CANCELLED | اقاله شده | قرمز |
| 22 | TERMINATED | فسخ شده | قرمز |
| 23 | DISPUTE_OPEN | اختلاف باز | قرمز تیره |
| 24 | RESOLVED | حل شده | سبز |
| 25 | SUSPENDED | متوقف | قرمز |
| 26 | INVALIDATED | ابطال شده | مشکی |
| 27 | AWAITING_LEGAL_HOLD | تحت توقیف | مشکی |

---

## 5) قراردادهای پایه (12 نوع)

| کد | عنوان |
|----|-------|
| RENT | اجاره |
| SALE | خرید و فروش |
| PRE_SALE | پیش‌فروش |
| PRE_PURCHASE | پیش‌خرید |
| PARTNERSHIP_CONSTRUCTION | مشارکت در ساخت |
| ASSIGNMENT | انتقال قرارداد |
| GENERAL_PROPERTY_AGREEMENT | قرارداد عمومی ملکی |
| LEASE_TO_OWN | اجاره به شرط تملیک |
| PARTITION | افراز |
| SETTLEMENT | صلح‌نامه |

---

## 6) روش‌های امضا

| روش | کد | توضیح |
|-----|-----|-------|
| مستقیم | SELF | امضای شخص طرف |
| کمکی | ASSISTED | امضا با کمک مشاور |
| نمایندگی | REPRESENTATIVE | امضا توسط نماینده |

---

## 7) سطوح KYC

| سطح | نام | دسترسی |
|-----|-----|---------|
| 1 | موبایل تأیید شده | مشاهده |
| 2 | کد ملی + شاهکار | امضا |
| 3 | مدارک | پرداخت + رهگیری |
| 4 | بررسی تکمیلی | اقدامات حقوقی |

---

## 8) اصول اجرایی

1. **Strong Consistency** - برای امضا، پرداخت، تغییر وضعیت‌های حیاتی
2. **Eventual Consistency** - برای اعلان، گزارش، ایندکس جستجو
3. **Idempotency** - برای تمام mutationهای مهم
4. **Audit-First** - برای تمام عملیات حساس
5. **Versioned Contract** - برای هر تغییر مؤثر
6. **Policy-Driven** - برای ایران و قابلیت توسعه

---

## 9) خروجی‌های رسمی این سند

| # | سند | فرمت |
|---|-----|------|
| 1 | ERD.md | Markdown + Mermaid |
| 2 | STATE_MACHINE.md | Markdown + Mermaid |
| 3 | RULE_CATALOG.md | Markdown |
| 4 | OPENAPI.yaml | YAML |
| 5 | UX_SCREEN_SPEC.md | Markdown |
| 6 | QA_MATRIX.md | Markdown |
| 7 | OPS_PLAYBOOKS.md | Markdown |

---

## 10) حکم نهایی

این سند مرجع اجرایی پلتفرم است. تمام تیم‌ها موظف به پیروی از این مشخصات هستند.

**نسخه:** 1.0  
**وضعیت:** فعال  
**تاریخ بروزرسانی:** 2026-04-20