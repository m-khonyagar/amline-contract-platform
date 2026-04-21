export interface ValidationResult {
  valid: boolean;
  error?: string;
  errorCode?: string;
}

export function validateNationalId(code: string): ValidationResult {
  if (!code || code.length !== 10 || !/^\d{10}$/.test(code)) {
    return { valid: false, error: 'کد ملی باید ۱۰ رقم باشد', errorCode: 'E1001' };
  }

  const digits = code.split('').map(Number);
  const checkDigit = digits[9];
  
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += digits[i] * (10 - i);
  }
  
  const remainder = sum % 11;
  const calculatedCheck = remainder < 2 ? remainder : 11 - remainder;
  
  if (checkDigit !== calculatedCheck) {
    return { valid: false, error: 'کد ملی نامعتبر است', errorCode: 'E1001' };
  }
  
  return { valid: true };
}

export function validateNationalEntityId(code: string): ValidationResult {
  if (!code || code.length !== 11 || !/^\d{11}$/.test(code)) {
    return { valid: false, error: 'شناسه ملی باید ۱۱ رقم باشد', errorCode: 'E1011' };
  }
  
  const digits = code.split('').map(Number);
  const lastDigit = digits[10];
  
  let sum = 0;
  let multiplier = 2;
  for (let i = 0; i < 10; i++) {
    sum += digits[i] * multiplier;
    multiplier = multiplier === 2 ? 1 : 2;
  }
  
  const remainder = sum % 11;
  const calculatedCheck = remainder < 2 ? remainder : 11 - remainder;
  
  if (lastDigit !== calculatedCheck) {
    return { valid: false, error: 'شناسه ملی نامعتبر است', errorCode: 'E1011' };
  }
  
  return { valid: true };
}

export function validateMobile(mobile: string): ValidationResult {
  if (!mobile || !/^09\d{9}$/.test(mobile)) {
    return { valid: false, error: 'شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود', errorCode: 'E1002' };
  }
  return { valid: true };
}

export function validatePostalCode(code: string): ValidationResult {
  if (!code || !/^\d{10}$/.test(code)) {
    return { valid: false, error: 'کدپستی باید ۱۰ رقم باشد', errorCode: 'E1004' };
  }
  return { valid: true };
}

export function validateEmail(email: string): ValidationResult {
  if (!email) {
    return { valid: true };
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return { valid: false, error: 'ایمیل نامعتبر است', errorCode: 'E1005' };
  }
  return { valid: true };
}

export function validateIBAN(iban: string): ValidationResult {
  if (!iban) {
    return { valid: true };
  }
  const cleaned = iban.replace(/\s/g, '').toUpperCase();
  if (cleaned.length !== 26 || !/^IR\d{2}[A-Z0-9]{24}$/.test(cleaned)) {
    return { valid: false, error: 'شماره شبا نامعتبر است', errorCode: 'E1006' };
  }
  return { valid: true };
}

export function validateAmount(amount: number, currency: string = 'RIAL'): ValidationResult {
  if (amount <= 0) {
    return { valid: false, error: 'مبلغ باید مثبت باشد', errorCode: 'E4001' };
  }
  
  if (currency === 'TOMAN' && amount < 10000) {
    return { valid: false, error: 'حداقل مبلغ ۱۰,۰۰۰ تومان است', errorCode: 'E4002' };
  }
  
  return { valid: true };
}

export function validateDateRange(startDate: Date, endDate?: Date): ValidationResult {
  if (endDate && endDate <= startDate) {
    return { valid: false, error: 'تاریخ پایان باید بعد از تاریخ شروع باشد', errorCode: 'E3001' };
  }
  return { valid: true };
}

export function validateSharePercentage(shares: number[]): ValidationResult {
  const total = shares.reduce((sum, s) => sum + (s || 0), 0);
  if (Math.abs(total - 100) > 0.01) {
    return { 
      valid: false, 
      error: `مجموع سهام باید ۱۰۰٪ باشد (${total.toFixed(2)}%)`, 
      errorCode: 'E3002' 
    };
  }
  return { valid: true };
}

export function validateChequeNumber(chequeNumber: string): ValidationResult {
  if (!chequeNumber || chequeNumber.length < 6 || chequeNumber.length > 20) {
    return { valid: false, error: 'شماره چک نامعتبر است', errorCode: 'E6001' };
  }
  return { valid: true };
}

export interface WizardValidation {
  step: number;
  valid: boolean;
  errors: { field: string; message: string; code: string }[];
}

export function validateWizardStep(step: number, data: any): WizardValidation {
  const errors: { field: string; message: string; code: string }[] = [];
  
  switch (step) {
    case 1:
      if (!data.contractType) {
        errors.push({ field: 'contractType', message: 'نوع قرارداد الزامی است', code: 'E2001' });
      }
      break;
      
    case 2:
      if (!data.sides || data.sides.length < 2) {
        errors.push({ field: 'sides', message: 'حداقل ۲ طرف الزامی است', code: 'E2002' });
      }
      break;
      
    case 3:
      if (data.members) {
        for (const member of data.members) {
          if (member.nationalId) {
            const nationalIdResult = validateNationalId(member.nationalId);
            if (!nationalIdResult.valid) {
              errors.push({ field: 'nationalId', message: nationalIdResult.error!, code: nationalIdResult.errorCode! });
            }
          }
          if (member.mobile) {
            const mobileResult = validateMobile(member.mobile);
            if (!mobileResult.valid) {
              errors.push({ field: 'mobile', message: mobileResult.error!, code: mobileResult.errorCode! });
            }
          }
        }
      }
      break;
      
    case 4:
      if (data.entities && data.entities.length > 0) {
        for (const entity of data.entities) {
          if (entity.legalName && entity.legalName.length < 3) {
            errors.push({ field: 'legalName', message: 'نام شرکت نامعتبر است', code: 'E2012' });
          }
          if (entity.nationalEntityId) {
            const entityIdResult = validateNationalEntityId(entity.nationalEntityId);
            if (!entityIdResult.valid) {
              errors.push({ field: 'nationalEntityId', message: entityIdResult.error!, code: entityIdResult.errorCode! });
            }
          }
        }
      }
      break;

    case 5:
      if (data.authority && data.authority.documentNumber) {
        if (!data.authority.authorityType) errors.push({ field: 'authorityType', message: 'نوع مدرک الزامی است', code: 'E2013' });
        if (!data.authority.issuedBy) errors.push({ field: 'issuedBy', message: 'مرجع صادرکننده الزامی است', code: 'E2014' });
      }
      break;

    case 6:
      if (!data.property) {
        errors.push({ field: 'property', message: 'اطلاعات ملک الزامی است', code: 'E2003' });
      } else {
        if (!data.property.province) errors.push({ field: 'province', message: 'استان الزامی است', code: 'E2004' });
        if (!data.property.city) errors.push({ field: 'city', message: 'شهر الزامی است', code: 'E2005' });
        if (!data.property.address) errors.push({ field: 'address', message: 'آدرس الزامی است', code: 'E2006' });
        if (!data.property.postalCode) {
          errors.push({ field: 'postalCode', message: 'کدپستی الزامی است', code: 'E2007' });
        } else {
          const postalResult = validatePostalCode(data.property.postalCode);
          if (!postalResult.valid) {
            errors.push({ field: 'postalCode', message: postalResult.error!, code: postalResult.errorCode! });
          }
        }
        const area = parseFloat(data.property.totalArea);
        if (isNaN(area) || area <= 0) {
          errors.push({ field: 'totalArea', message: 'مساحت الزامی است', code: 'E2008' });
        }
      }
      break;

    case 7:
      if (!data.document || !data.document.documentType) {
        errors.push({ field: 'documentType', message: 'نوع سند الزامی است', code: 'E2015' });
      }
      break;

    case 8:
      if (!data.financial) {
        errors.push({ field: 'financial', message: 'اطلاعات مالی الزامی است', code: 'E2009' });
      } else {
        const amount = parseInt(data.financial.totalAmount);
        if (isNaN(amount) || amount <= 0) {
          errors.push({ field: 'totalAmount', message: 'مبلغ قرارداد الزامی است', code: 'E4001' });
        }
      }
      break;

    case 9:
      if (!data.dates) {
        errors.push({ field: 'dates', message: 'تاریخ‌ها الزامی هستند', code: 'E2010' });
      } else {
        if (!data.dates.effectiveStartDate) {
          errors.push({ field: 'effectiveStartDate', message: 'تاریخ شروع الزامی است', code: 'E2011' });
        }
        if (!data.dates.propertyHandoverDate) {
          errors.push({ field: 'propertyHandoverDate', message: 'تاریخ تحویل ملک الزامی است', code: 'E2016' });
        }
        if (data.dates.effectiveStartDate && data.dates.effectiveEndDate) {
          const start = new Date(data.dates.effectiveStartDate);
          const end = new Date(data.dates.effectiveEndDate);
          if (end <= start) {
            errors.push({ field: 'effectiveEndDate', message: 'تاریخ پایان باید بعد از شروع باشد', code: 'E3001' });
          }
        }
      }
      break;

    case 11:
      if (!data.penalties || (!data.penalties.lateVacancyDaily && !data.penalties.lateHandoverDaily)) {
        errors.push({ field: 'penalties', message: 'تعیین مبالغ جریمه پیشنهادی الزامی است', code: 'E2017' });
      }
      break;

    case 12:
      if (data.cheques && data.cheques.length > 0) {
        for (const chq of data.cheques) {
          if (chq.chequeNumber && (chq.chequeNumber.length !== 16)) {
            errors.push({ field: 'chequeNumber', message: 'شناسه صیاد باید ۱۶ رقم باشد', code: 'E6002' });
          }
        }
      }
      break;

    case 14:
      if (!data.previewViewed) {
        errors.push({ field: 'previewViewed', message: 'تایید پیش‌نمایش الزامی است', code: 'E7001' });
      }
      break;

    case 15:
      if (!data.otpCode || data.otpCode.length !== 6) {
        errors.push({ field: 'otpCode', message: 'کد تایید ۶ رقمی الزامی است', code: 'E7002' });
      }
      break;
  }
  
  return {
    step,
    valid: errors.length === 0,
    errors,
  };
}
