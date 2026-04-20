export const ERROR_CODES = {
  // Identity errors (E10xx)
  E1001: { httpStatus: 400, message: 'کد ملی نامعتبر است', field: 'nationalId' },
  E1002: { httpStatus: 400, message: 'شماره موبایل نامعتبر است', field: 'mobile' },
  E1003: { httpStatus: 400, message: 'تطابق شاهکار انجام نشد', field: 'mobile' },
  E1004: { httpStatus: 400, message: 'کدپستی نامعتبر است', field: 'postalCode' },
  E1005: { httpStatus: 400, message: 'ایمیل نامعتبر است', field: 'email' },
  E1006: { httpStatus: 400, message: 'شماره شبا نامعتبر است', field: 'iban' },
  E1011: { httpStatus: 400, message: 'شناسه ملی نامعتبر است', field: 'nationalEntityId' },
  
  // Contract errors (E20xx)
  E2001: { httpStatus: 400, message: 'نوع قرارداد الزامی است', field: 'contractType' },
  E2002: { httpStatus: 400, message: 'حداقل ۲ طرف الزامی است', field: 'sides' },
  E2003: { httpStatus: 400, message: 'اطلاعات ملک الزامی است', field: 'property' },
  E2004: { httpStatus: 400, message: 'استان الزامی است', field: 'province' },
  E2005: { httpStatus: 400, message: 'شهر الزامی است', field: 'city' },
  E2006: { httpStatus: 400, message: 'آدرس الزامی است', field: 'address' },
  E2007: { httpStatus: 400, message: 'کدپستی الزامی است', field: 'postalCode' },
  E2008: { httpStatus: 400, message: 'مساحت الزامی است', field: 'totalArea' },
  E2009: { httpStatus: 400, message: 'اطلاعات مالی الزامی است', field: 'financial' },
  E2010: { httpStatus: 400, message: 'تاریخ‌ها الزامی هستند', field: 'dates' },
  E2011: { httpStatus: 400, message: 'تاریخ شروع الزامی است', field: 'effectiveStartDate' },
  
  // Date errors (E30xx)
  E3001: { httpStatus: 400, message: 'تاریخ پایان باید بعد از تاریخ شروع باشد', field: 'effectiveEndDate' },
  E3002: { httpStatus: 400, message: 'مجموع سهام باید ۱۰۰٪ باشد', field: 'sharePercentage' },
  
  // Financial errors (E40xx)
  E4001: { httpStatus: 400, message: 'مبلغ باید مثبت باشد', field: 'totalAmount' },
  E4002: { httpStatus: 400, message: 'حداقل مبلغ ۱۰,۰۰۰ تومان است', field: 'totalAmount' },
  E4003: { httpStatus: 400, message: 'مجموع اقساط باید برابر مبلغ کل باشد', field: 'installments' },
  E4004: { httpStatus: 400, message: 'مبلغ چک باید مثبت باشد', field: 'chequeAmount' },
  
  // Auth errors (E50xx)
  E5001: { httpStatus: 401, message: 'احراز هویت الزامی است', field: null },
  E5002: { httpStatus: 401, message: 'رمز عبور نامعتبر است', field: 'password' },
  E5003: { httpStatus: 401, message: 'OTP نامعتبر یا منقضی شده است', field: 'otpCode' },
  E5004: { httpStatus: 400, message: 'امضای تکراری مجاز نیست', field: null },
  E5005: { httpStatus: 401, message: 'دسترسی ممنوع است', field: null },
  E5006: { httpStatus: 401, message: 'حساب کاربری غیرفعال است', field: null },
  E5007: { httpStatus: 401, message: 'حساب کاربری تأیید نشده است', field: null },
  E5008: { httpStatus: 429, message: 'تعداد تلاش‌های OTP بیش از حد مجاز است', field: null },
  E5009: { httpStatus: 401, message: 'نشست احراز هویت منقضی شده است', field: null },
  
  // Payment errors (E60xx)
  E6001: { httpStatus: 400, message: 'شماره چک نامعتبر است', field: 'chequeNumber' },
  E6002: { httpStatus: 400, message: 'چک برگشت شده است', field: 'chequeNumber' },
  E6003: { httpStatus: 400, message: 'ثبت چک در صیاد ناموفق بود', field: 'chequeNumber' },
  E6004: { httpStatus: 400, message: 'پرداخت ناموفق بود', field: 'payment' },
  E6005: { httpStatus: 400, message: 'مبلغ پرداخت کافی نیست', field: 'amount' },
  
  // State machine errors (E70xx)
  E7001: { httpStatus: 409, message: 'قرارداد در وضعیت فعلی قابل ویرایش نیست', field: 'status' },
  E7002: { httpStatus: 409, message: 'قرارداد قفل شده است', field: 'status' },
  E7003: { httpStatus: 400, message: 'انتقال وضعیت مجاز نیست', field: 'status' },
  E7004: { httpStatus: 400, message: 'امضا قبلاً ثبت شده است', field: null },
  E7005: { httpStatus: 403, message: 'شما مجوز این اقدام را ندارید', field: null },
  
  // Not found errors (E80xx)
  E8001: { httpStatus: 404, message: 'قرارداد یافت نشد', field: 'contractId' },
  E8002: { httpStatus: 404, message: 'کاربر یافت نشد', field: 'userId' },
  E8003: { httpStatus: 404, message: 'سرویس رهگیری در دسترس نیست', field: null },
  
  // Version errors (E90xx)
  E9001: { httpStatus: 404, message: 'نسخه یافت نشد', field: 'versionId' },
  E9002: { httpStatus: 409, message: 'نسخه قرارداد قدیمی است', field: 'version' },
  E9003: { httpStatus: 409, message: 'تداخل نسخه - لطفاً صفحه را بازخوانی کنید', field: null },
  E9010: { httpStatus: 403, message: 'نیاز به تأیید ادمین دوم است', field: null },
};

export type ErrorCode = keyof typeof ERROR_CODES;

export function getError(code: ErrorCode) {
  return ERROR_CODES[code] || { httpStatus: 500, message: 'خطای داخلی', field: null };
}

export function formatError(code: string, details?: Record<string, string>) {
  const error = getError(code as ErrorCode);
  let message = error.message;
  
  if (details) {
    Object.entries(details).forEach(([key, value]) => {
      message = message.replace(`{${key}}`, value);
    });
  }
  
  return {
    code,
    message: error.message,
    httpStatus: error.httpStatus,
    field: error.field,
  };
}