# املاین - پلتفرم قرارداد املاک

پلتفرم یکپارچه قرارداد املاک ایران با Next.js 14، Prisma 7، و SQLite.

## راه‌اندازی سریع

```bash
# نصب وابستگی‌ها
npm install

# کپی فایل محیطی
cp .env.example .env

# ایجاد دیتابیس
npx prisma migrate dev --name init --config prisma/prisma.config.ts

# اجرای سرور توسعه
npm run dev
```

سپس مرورگر را روی [http://localhost:3000](http://localhost:3000) باز کنید.

## ساختار پروژه

```
src/
├── app/
│   ├── api/              # API Routes (Next.js App Router)
│   │   ├── auth/         # احراز هویت (OTP)
│   │   ├── contracts/    # مدیریت قراردادها
│   │   ├── commission/   # محاسبه کمیسیون
│   │   ├── leads/        # ثبت نیازمندی
│   │   ├── support/      # پشتیبانی
│   │   └── health/       # Health check
│   ├── contracts/        # صفحات قرارداد
│   ├── calculator/       # ماشین حساب
│   ├── leads/            # ثبت نیاز
│   ├── settings/         # تنظیمات
│   └── support/          # پشتیبانی
├── engine/               # موتورهای کسب‌وکار
├── lib/                  # ابزارهای مشترک
│   ├── api.ts            # API Client
│   ├── auth.ts           # احراز هویت
│   ├── errors.ts         # کدهای خطا
│   ├── prisma.ts         # Prisma Client
│   └── validation.ts     # اعتبارسنجی
├── services/             # سرویس‌ها
│   ├── commission.ts     # محاسبه کمیسیون
│   └── stateMachine.ts   # ماشین وضعیت
├── store/                # Zustand Store
├── types/                # TypeScript Types
└── wizard/               # مراحل ویزارد
```

## API Endpoints

| Method | Path | توضیح |
|--------|------|-------|
| POST | /api/auth/otp | ارسال OTP |
| POST | /api/auth/verify | تأیید OTP |
| GET | /api/contracts | لیست قراردادها |
| POST | /api/contracts | ایجاد قرارداد |
| GET | /api/contracts/:id | جزئیات قرارداد |
| DELETE | /api/contracts/:id | حذف قرارداد |
| PATCH | /api/contracts/:id/steps/:step | ذخیره مرحله ویزارد |
| PATCH | /api/contracts/:id/status | تغییر وضعیت |
| POST | /api/contracts/:id/invite | دعوت طرف مقابل |
| POST | /api/contracts/:id/sign/request | درخواست OTP امضا |
| POST | /api/contracts/:id/sign/confirm | تأیید امضا |
| POST | /api/contracts/:id/commission/pay | پرداخت کمیسیون |
| POST | /api/contracts/:id/tracking/request | درخواست کد رهگیری |
| POST | /api/commission/calculate | محاسبه کمیسیون |
| POST | /api/leads | ثبت نیازمندی |
| GET | /api/leads | لیست نیازمندی‌ها |
| POST | /api/support/tickets | ثبت تیکت |
| GET | /api/health | وضعیت سرور |

## تکنولوژی‌ها

- **Framework**: Next.js 14 (App Router)
- **Database**: SQLite + Prisma 7 + better-sqlite3
- **Styling**: Tailwind CSS
- **State**: Zustand
- **Validation**: Custom validators
- **Language**: TypeScript
