import { prisma } from '@/lib/prisma';
import type { ContractType } from '@/types/contract';

export interface ContractTemplate {
  id: string;
  contractType: ContractType;
  content: string; // Markdown or HTML with {{PLACEHOLDERS}}
  clauses: { id: string; title: string; text: string }[];
}

// Map of placeholders to contract data
export const PLACEHOLDERS = {
  CONTRACT_ID: 'شناسه قرارداد',
  TITLE: 'عنوان قرارداد',
  CREATED_AT: 'تاریخ ایجاد',
  
  // Parties
  SIDE1_NAMES: 'نام طرف اول',
  SIDE1_IDS: 'کد ملی طرف اول',
  SIDE2_NAMES: 'نام طرف دوم',
  SIDE2_IDS: 'کد ملی طرف دوم',
  
  // Property
  PROPERTY_TYPE: 'نوع ملک',
  PROPERTY_ADDRESS: 'آدرس ملک',
  PROPERTY_AREA: 'مساحت ملک',
  PROPERTY_PLAQUE: 'پلاک ثبتی',
  
  // Financial
  TOTAL_AMOUNT: 'مبلغ کل',
  CURRENCY: 'واحد پول',
  PAYMENT_TYPE: 'نحوه پرداخت',
  DEPOSIT_AMOUNT: 'مبلغ ودیعه',
  MONTHLY_RENT: 'اجاره ماهانه',
  
  // Dates
  START_DATE: 'تاریخ شروع',
  END_DATE: 'تاریخ پایان',
};

const DEFAULT_TEMPLATES: Record<string, string> = {
  RENT: `
# اجاره‌نامه املاک مسکونی (طرح نوین املاین)

**شماره قرارداد:** {{CONTRACT_ID}}
**تاریخ تنظیم:** {{CREATED_AT}}

---

### ماده ۱: طرفین قرارداد
**۱-۱- موجر (اجاره‌دهنده):** {{SIDE1_NAMES}} به کد ملی {{SIDE1_IDS}}
**۱-۲- مستأجر (اجاره‌کننده):** {{SIDE2_NAMES}} به کد ملی {{SIDE2_IDS}}

### ماده ۲: موضوع قرارداد و مشخصات مورد اجاره
تمامی منافع شش‌دانگ یک باب {{PROPERTY_TYPE}} به مساحت {{PROPERTY_AREA}} متر مربع واقع در **{{PROPERTY_ADDRESS}}** به شماره پلاک ثبتی {{PROPERTY_PLAQUE}} شامل کلیه تجهیزات و منصوبات (پارکینگ، انباری، انشعابات آب، برق، گاز و تلفن).

### ماده ۳: مدت اجاره
مدت این قرارداد از تاریخ **{{START_DATE}}** لغایت **{{END_DATE}}** به مدت ۱۲ ماه شمسی تعیین گردید.

### ماده ۴: مبلغ اجاره و نحوه پرداخت
۴-۱- **قرض‌الحسنه (ودیعه):** مبلغ {{DEPOSIT_AMOUNT}} ریال که در بدو قرارداد تسلیم موجر گردید.
۴-۲- **اجاره‌بهای ماهیانه:** مبلغ {{MONTHLY_RENT}} ریال که مستأجر مکلف است در ابتدای هر ماه به حساب موجر واریز نماید.
۴-۳- **مجموع ارزش قرارداد:** {{TOTAL_AMOUNT}} {{CURRENCY}}.

### ماده ۵: تسلیم مورد اجاره
موجر مکلف است مورد اجاره را در تاریخ شروع قرارداد، صحیح و سالم و در وضعیتی که قابلیت بهره‌برداری کامل داشته باشد، به مستأجر تحویل دهد.

### ماده ۶: شروط و تعهدات
{{CLAUSES}}

---
**گواهی و امضا:**
این قرارداد در دو نسخه الکترونیکی با اعتبار قانونی یکسان تنظیم شده و پس از تایید هویت و ثبت امضای دیجیتال (OTP) برای طرفین لازم‌الاجرا می‌باشد.
  `,
  SALE: `
# مبایعه‌نامه (قرارداد خرید و فروش)

**شماره قرارداد:** {{CONTRACT_ID}}
**تاریخ:** {{CREATED_AT}}

## ماده ۱: طرفین قرارداد
فروشنده: **{{SIDE1_NAMES}}** به کد ملی **{{SIDE1_IDS}}**
خریدار: **{{SIDE2_NAMES}}** به کد ملی **{{SIDE2_IDS}}**

## ماده ۲: مورد معامله
عبارت است از شش دانگ یک باب {{PROPERTY_TYPE}} به مساحت {{PROPERTY_AREA}} متر مربع واقع در {{PROPERTY_ADDRESS}} به شماره پلاک {{PROPERTY_PLAQUE}}.

## ماده ۳: ثمن معامله
قیمت کل مورد معامله مبلغ {{TOTAL_AMOUNT}} {{CURRENCY}} می‌باشد که به شرح ذیل پرداخت می‌شود:
{{PAYMENT_TYPE}}

## ماده ۴: تعهدات و شروط
{{CLAUSES}}
  `,
  PRE_SALE: `
# قرارداد پیش‌فروش ملک

**شماره قرارداد:** {{CONTRACT_ID}}
**تاریخ:** {{CREATED_AT}}

## ماده ۱: طرفین قرارداد
پیش‌فروشنده: **{{SIDE1_NAMES}}**
پیش‌خریدار: **{{SIDE2_NAMES}}**

## ماده ۲: مشخصات مورد معامله
واحد در حال ساخت واقع در {{PROPERTY_ADDRESS}} به مساحت تقریبی {{PROPERTY_AREA}} متر مربع.

## ماده ۳: زمان تحویل
تاریخ تحویل قطعی ملک برای تاریخ {{END_DATE}} تعیین گردید.

{{CLAUSES}}
  `,
  PARTNERSHIP_CONSTRUCTION: `
# قرارداد مشارکت در ساخت

**شماره قرارداد:** {{CONTRACT_ID}}
**تاریخ:** {{CREATED_AT}}

## ماده ۱: طرفین قرارداد
مالک/مالکین: **{{SIDE1_NAMES}}**
سازنده/سازندگان: **{{SIDE2_NAMES}}**

## ماده ۲: موضوع مشارکت
تخریب و نوسازی ملک واقع در {{PROPERTY_ADDRESS}} به مساحت {{PROPERTY_AREA}} متر مربع.

{{CLAUSES}}
  `,
  SETTLEMENT: `
# صلح‌نامه عمومی

**شماره قرارداد:** {{CONTRACT_ID}}
**تاریخ:** {{CREATED_AT}}

## ماده ۱: طرفین قرارداد
مصالح: **{{SIDE1_NAMES}}**
متصالح: **{{SIDE2_NAMES}}**

## ماده ۲: مورد صلح
تمامی حقوق فرضی و واقعی {{PROPERTY_TYPE}} واقع در {{PROPERTY_ADDRESS}}.

{{CLAUSES}}
  `,
  PRE_PURCHASE: `
# قرارداد پیش‌خرید

**شماره قرارداد:** {{CONTRACT_ID}}
**تاریخ:** {{CREATED_AT}}

## ماده ۱: طرفین قرارداد
فروشنده: **{{SIDE1_NAMES}}**
خریدار: **{{SIDE2_NAMES}}**

## ماده ۲: مشخصات مورد معامله
مورد معامله یک واحد {{PROPERTY_TYPE}} در حال احداث واقع در {{PROPERTY_ADDRESS}} می‌باشد.

{{CLAUSES}}
  `,
  ASSIGNMENT: `
# قرارداد انتقال (صلح حقوق)

**شماره قرارداد:** {{CONTRACT_ID}}

## ماده ۱: طرفین قرارداد
ناقل: **{{SIDE1_NAMES}}**
منتقل‌الیه: **{{SIDE2_NAMES}}**

## ماده ۲: موضوع قرارداد
انتقال تمامی حقوق و تعهدات ناشی از قرارداد پایه شماره ... مربوط به {{PROPERTY_TYPE}} واقع در {{PROPERTY_ADDRESS}}.

{{CLAUSES}}
  `,
  GENERAL_PROPERTY_AGREEMENT: `
# قرارداد عمومی امور ملکی

**شماره قرارداد:** {{CONTRACT_ID}}

## ماده ۱: طرفین قرارداد
طرف اول: **{{SIDE1_NAMES}}**
طرف دوم: **{{SIDE2_NAMES}}**

## ماده ۲: موضوع توافق
توافق در خصوص امور ملکی مربوط به {{PROPERTY_TYPE}} واقع در {{PROPERTY_ADDRESS}}.

{{CLAUSES}}
  `,
  LEASE_TO_OWN: `
# قرارداد اجاره به شرط تملیک

**شماره قرارداد:** {{CONTRACT_ID}}

## ماده ۱: طرفین قرارداد
موجر: **{{SIDE1_NAMES}}**
مستأجر: **{{SIDE2_NAMES}}**

## ماده ۲: موضوع قرارداد
اجاره {{PROPERTY_TYPE}} واقع در {{PROPERTY_ADDRESS}} با شرط تملیک در پایان مدت اجاره.

{{CLAUSES}}
  `,
  PARTITION: `
# صورت‌جلسه افراز و تقسیم

**شماره قرارداد:** {{CONTRACT_ID}}

## ماده ۱: شرکاء
شریک اول: **{{SIDE1_NAMES}}**
شریک دوم: **{{SIDE2_NAMES}}**

## ماده ۲: موضوع افراز
تقسیم و افراز {{PROPERTY_TYPE}} واقع در {{PROPERTY_ADDRESS}} بین شرکاء بر اساس توافقات حاصله.

{{CLAUSES}}
  `
};

export async function generateContractText(contractId: string): Promise<string> {
  const contract = await prisma.contract.findUnique({
    where: { id: contractId },
    include: {
      parties: { include: { members: { include: { identity: true } } } },
      property: true,
      propertyDocument: true,
      financial: true,
    },
  });

  if (!contract) throw new Error('Contract not found');

  let template = DEFAULT_TEMPLATES[contract.contractType] || 'قالب قرارداد یافت نشد.';

  // Map data to placeholders
  const side1 = contract.parties.find(p => ['LANDLORD', 'SELLER', 'OWNER'].includes(p.sideCode));
  const side2 = contract.parties.find(p => ['TENANT', 'BUYER', 'BUILDER'].includes(p.sideCode));

  const values: Record<string, string> = {
    '{{CONTRACT_ID}}': contract.id.slice(0, 8).toUpperCase(),
    '{{TITLE}}': contract.title || 'بدون عنوان',
    '{{CREATED_AT}}': new Date(contract.createdAt).toLocaleDateString('fa-IR'),
    
    '{{SIDE1_NAMES}}': side1?.members.map(m => `${m.identity?.firstName} ${m.identity?.lastName}`).join(' و ') || '---',
    '{{SIDE1_IDS}}': side1?.members.map(m => m.identity?.nationalId).join(' و ') || '---',
    '{{SIDE2_NAMES}}': side2?.members.map(m => `${m.identity?.firstName} ${m.identity?.lastName}`).join(' و ') || '---',
    '{{SIDE2_IDS}}': side2?.members.map(m => m.identity?.nationalId).join(' و ') || '---',
    
    '{{PROPERTY_TYPE}}': contract.property?.propertyType || '---',
    '{{PROPERTY_ADDRESS}}': contract.property?.address || '---',
    '{{PROPERTY_AREA}}': contract.property?.totalArea.toString() || '0',
    '{{PROPERTY_PLAQUE}}': contract.propertyDocument?.mainPlaque || '---',
    
    '{{TOTAL_AMOUNT}}': contract.financial?.totalAmount.toLocaleString('fa-IR') || '۰',
    '{{CURRENCY}}': contract.financial?.currency === 'TOMAN' ? 'تومان' : 'ریال',
    '{{PAYMENT_TYPE}}': contract.financial?.paymentType || '---',
    '{{DEPOSIT_AMOUNT}}': contract.financial?.depositAmount?.toLocaleString('fa-IR') || '۰',
    '{{MONTHLY_RENT}}': contract.financial?.monthlyRentAmount?.toLocaleString('fa-IR') || '۰',
    
    '{{START_DATE}}': contract.effectiveStartDate ? new Date(contract.effectiveStartDate).toLocaleDateString('fa-IR') : '---',
    '{{END_DATE}}': contract.effectiveEndDate ? new Date(contract.effectiveEndDate).toLocaleDateString('fa-IR') : '---',
    
    '{{CLAUSES}}': 'این قرارداد تابع قوانین جاری کشور می‌باشد.', // Placeholder for actual clauses logic
  };

  // Replace all placeholders
  Object.entries(values).forEach(([key, value]) => {
    template = template.replace(new RegExp(key, 'g'), value);
  });

  return template;
}
