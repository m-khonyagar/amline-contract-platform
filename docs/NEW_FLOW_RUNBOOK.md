# New Flow E2E Runbook

این راهنما اجرای کامل سناریوی قرارداد جدید را با Postman توضیح می دهد.

## پیش نیاز

- سرور پروژه اجرا شده باشد:
  - `npm run dev`
- فایل های Postman import شده باشند:
  - `docs/postman-new-flow.collection.json`
  - `docs/postman-local.environment.json`
- Environment فعال: `Amline Local`
- مقدار `token` در Environment تنظیم شده باشد.

---

## ترتیب اجرای درخواست ها (Happy Path)

## 1) Start Contract

- Request: `POST /contracts/start`
- انتظار:
  - `201`
  - `contract_id` در پاسخ
  - متغیر `contract_id` در Collection ذخیره می شود.

## 2) Add Landlord

- Request: `POST /contracts/{id}/party/landlord`
- انتظار:
  - `201`
  - `party_id` در پاسخ
  - متغیر `party_id` در Collection ذخیره می شود.

## 3) Validate Landlords

- Request: `POST /contracts/{id}/party/landlord/set`
- انتظار:
  - `200`
  - `valid: true`

## 4) Add Tenant

- Request: `POST /contracts/{id}/party/tenant`
- انتظار:
  - `201`

## 5) Validate Tenants

- Request: `POST /contracts/{id}/party/tenant/set`
- انتظار:
  - `200`
  - `valid: true`

## 6) Save Home Info

- Request: `POST /contracts/{id}/home-info`
- انتظار:
  - `200`
  - `property` برگردد.

## 7) Save Dating

- Request: `POST /contracts/{id}/dating`
- انتظار:
  - `200`
  - تاریخ ها ثبت شوند.

## 8) Save Mortgage

- Request: `POST /contracts/{id}/mortgage`
- انتظار:
  - `200`
  - `financial` برگردد.

## 9) Save Renting

- Request: `POST /contracts/{id}/renting`
- انتظار:
  - `200`
  - `financial` آپدیت شود.

## 10) Sign OTP Request

- Request: `POST /contracts/{id}/sign`
- Payload پیشنهادی:
  - `party_id` یا `signer_id` یا `user_id`
- انتظار:
  - `200`
  - `otp_session_id`
  - در محیط development مقدار `code` نیز برمی گردد.

## 11) Verify Sign

- Request: `POST /contracts/{id}/sign/verify`
- مقدار `sign_otp_code` را با کد مرحله قبل تنظیم کنید.
- انتظار:
  - `200`
  - `verified: true`

## 12) Finalize Signed Set

- Request: `POST /contracts/{id}/sign/set`
- انتظار:
  - اگر همه امضاها کامل باشند:
    - `all_signed: true`
    - `contract_status: COMMISSION_PENDING`
  - اگر کامل نباشد:
    - `all_signed: false`

## 13) Enable Witness Flow

- Request: `POST /contracts/{id}/add-witness`
- انتظار:
  - `200`
  - `enabled: true`

## 14) Witness OTP Request

- Request: `POST /contracts/{id}/witness/send-otp`
- انتظار:
  - `200`
  - `witness_member_id`
  - در محیط development مقدار `code`

## 15) Witness Verify

- Request: `POST /contracts/{id}/witness/verify`
- مقدار `witness_otp_code` را با کد مرحله قبل تنظیم کنید.
- انتظار:
  - `200`
  - `verified: true`

## 16) List Contracts (new tables)

- Request: `GET /contracts/list`
- انتظار:
  - `200`
  - آیتم قرارداد ساخته شده داخل `items` دیده شود.

---

## سناریوی خطا (Negative Cases)

- بدون `Authorization`:
  - انتظار `401`
- `contract_id` نامعتبر:
  - انتظار `404`
- OTP اشتباه/منقضی:
  - انتظار `400` با کد خطای OTP
- `landlord/set` یا `tenant/set` قبل از افزودن طرفین:
  - انتظار `400`

---

## نکات دیباگ سریع

- اگر `contract_id` خالی است:
  - مرحله `POST /contracts/start` را دوباره اجرا کنید.
- اگر OTP ندارید:
  - در محیط development پاسخ endpoint های OTP شامل `code` است.
- اگر `sign/set` همیشه `all_signed: false` می دهد:
  - بررسی کنید همه اعضای غیرشاهد حداقل یک امضای موفق داشته باشند.

## Hardening حرفه ای (پیاده سازی شده)

- Rate Limit روی endpoint های حساس:
  - `POST /api/auth/otp`
  - `POST /api/contracts/{id}/sign`
  - `POST /api/contracts/{id}/witness/send-otp`
- Security Headers سراسری در `next.config.js`:
  - `X-Frame-Options`
  - `X-Content-Type-Options`
  - `Referrer-Policy`
  - `Permissions-Policy`
  - `X-DNS-Prefetch-Control`
- Health endpoint حرفه ای:
  - `GET /api/health` با readiness و latency دیتابیس

