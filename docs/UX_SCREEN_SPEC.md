# UX_SCREEN_SPEC - مشخصات صفحات UX

## اصول UX

| اصل | توضیح |
|------|-------|
| حداکثر 7 فیلد visible | در هر صفحه |
| بخش‌های پیشرفته collapsed | قابل باز شدن |
| auto-save | هر 30 ثانیه |
| plain language mode | زبان ساده |
| high contrast mode | کنتراست بالا |
| responsive mobile-first | ریسپانسیو موبایل |
| clear CTA per state | اقدام واضح |

---

## صفحات اصلی

### 6.1 Landing

**محل:** `/`

| المان | نوع | توضیح |
|------|------|--------|
| Hero | Section | عنوان + توضیح کوتاه |
| Trust benefits | List | 3-4 مزیت |
| CTA شروع قرارداد | Button | primary |
| CTA محاسبه کمیسیون | Button | secondary |
| CTA ثبت نیازمندی | Button | secondary |

### 6.2 Calculator

**محل:** `/calculator`

| المان | نوع | توضیح |
|------|------|--------|
| Contract type selector | Radio/Tabs | نوع قرارداد |
| Amount field | Input | مبلغ |
| Live calculation card | Card | محاسبه زنده |
| CTA شروع قرارداد | Button | primary |

### 6.3 Lead Form

**محل:** `/leads/new`

| فیلد | نوع | اعتبارسنجی |
|------|------|-------------|
| نام | Text | اختیاری |
| موبایل | Tel | 11 رقم، الزامی |
| نوع درخواست | Select | الزامی |
| شهر | Select | اختیاری |
| بازه بودجه | Range | اختیاری |
| توضیح | Textarea | اختیاری |
| CTA ثبت | Button | primary |

### 6.4 Wizard Step Shell

**محل:** `/contracts/new`

| المان | نوع |
|------|------|
| Progress header | Progress bar |
| Step title | Heading |
| Help text | Text |
| Form fields | Inputs |
| Primary CTA: ادامه | Button |
| Secondary CTA: ذخیره و خروج | Button |
| Side summary sticky on desktop | Card |

**فرمت ویزارد:**

```
مرحله X از 17: عنوان مرحله
[==========---------------] 35%
```

### 6.5 Preview Screen

**محل:** `/contracts/{id}/preview`

| المان | نوع |
|------|------|
| PDF viewer | Iframe/Embed |
| Download CTA | Button |
| Back to edit CTA | Button |
| Confirm preview seen state | Checkbox |

### 6.6 Signature Screen

**محل:** `/contracts/{id}/sign`

| المان | نوع |
|------|------|
| روش امضا | Radio |
| status timeline | Timeline |
| OTP input | Input (6 digit) |
| representative selector | Select (conditional) |
| assisted warning banner | Alert (conditional) |

### 6.7 Contracts List

**محل:** `/contracts`

| المان | نوع |
|------|------|
| Tabs | Tabs: پیش‌نویس / در جریان / فعال / پایان‌یافته / مشکل |
| Filter chips | Chips |
| Contract cards/table | Cards/Table |
| Next action per row | Button |

### 6.8 Support

**محل:** `/support`

| المان | نوع |
|------|------|
| FAQ tree | Accordion |
| Chat entry | Button |
| Ticket creation | Form |
| Attachment upload | Dropzone |

---

## wizard Steps (17 مرحله)

| # | مرحله | فیلدها |
|----|-------|--------|
| 1 | انتخاب نوع قرارداد |
| 2 | تعریف ساختار طرفین |
| 3 | ثبت اشخاص حقیقی |
| 4 | ثبت اشخاص حقوقی |
| 5 | ثبت نمایندگی‌ها |
| 6 | اطلاعات ملک |
| 7 | اطلاعات سند |
| 8 | اطلاعات مالی |
| 9 | تاریخ‌های مهم |
| 10 | تعهدات و شروط |
| 11 | شرط تعلیقی |
| 12 | اطلاعات چک/صیاد |
| 13 | خلاصه ساختاری (فقط مشاهده) |
| 14 | پیش‌نمایش PDF (فقط مشاهده) |
| 15 | امضا |
| 16 | پرداخت کمیسیون |
| 17 | رهگیری و فعال‌سازی |

---

## Design System

### رنگ‌ها

| نام | کد | کاربرد |
|-----|-----|--------|
| Primary | #0D9488 | دکمه‌های اصلی |
| Primary 50-900 | gradient | سایه‌ها |
| Success | #10B981 | موفقیت |
| Error | #EF4444 | خطا |
| Warning | #F59E0B | هشدار |

### فونت‌ها

| زبان | فونت |
|------|------|
| فارسی | Vazirmatn |
| انگلیسی | Inter |

### Spacing

base = 4px

### کامپوننت‌ها

| کامپوننت | کلاس CSS |
|----------|---------|
| دکمه اصلی | btn-primary |
| دکمه ثانویه | btn-secondary |
| دکمه خطر | btn-danger |
| فیلد ورودی | input-field |
| کارت | card |
| نشانگر وضعیت | status-badge |

---

## Responsive Breakpoints

| breakpoint | اندازه |
|-----------|--------|
| mobile | < 640px |
| tablet | 640px - 1024px |
| desktop | > 1024px |

---

## Error Handling

| سناریو | نمایش |
|--------|--------|
| خطای اعتبارسنجی | زیر فیلد قرمز |
| خطای سرور | toast قرمز |
| خطای شبکه | toast با retry |
| session منقضی | modal ورود مجدد |