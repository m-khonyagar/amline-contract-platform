/** محتوای هم‌راستا با محصول مرجع (app.amline.ir) برای UI و راهنما */

import type { IconName } from '@/components/ui/Icon';
import type { ContractStatus } from '@/types/contract';

export const publicBlogUrl = process.env.NEXT_PUBLIC_BLOG_URL ?? 'https://amline.ir/blog';

export const publicMarketingSite = 'https://amline.ir';

/** اسلایدهای هیرو هم‌نام با بیلد فعلی app.amline.ir (/_next/static/media/) */
export const heroSliderSlides = [
  {
    src: 'https://app.amline.ir/_next/static/media/slider-01.bb8a4c8f.jpg',
    alt: 'قراردادهای هوشمند املاک',
  },
  {
    src: 'https://app.amline.ir/_next/static/media/slider-02.00129701.jpg',
    alt: 'امضای دیجیتال و رهگیری',
  },
  {
    src: 'https://app.amline.ir/_next/static/media/slider-03.6138acdd.jpg',
    alt: 'پشتیبانی و امنیت معامله',
  },
] as const;

export const commissionCalculatorPath = '/commission/calculate';

export const inquiryExternalLinks = [
  {
    id: 'property',
    label: 'استعلام ملک',
    href: 'https://my.ssaa.ir/portal/ssar/request-status',
    rel: 'nofollow noopener noreferrer' as const,
  },
  {
    id: 'document',
    label: 'استعلام سند',
    href: 'https://my.ssaa.ir/portal/ssar/originality-document',
    rel: 'nofollow noopener noreferrer' as const,
  },
  {
    id: 'cheque',
    label: 'استعلام چک',
    href: 'https://www.cbi.ir/EstelamSayad/24090.aspx',
    rel: 'nofollow noopener noreferrer' as const,
  },
  {
    id: 'contract',
    label: 'استعلام قرارداد',
    href: '/contracts/inquiry',
    rel: undefined,
  },
] as const;

export const contractGuideSteps = [
  {
    title: 'تکمیل اطلاعات مالک و مستاجر',
    body:
      'اطلاعات شناسنامه‌ای، شماره تماس، کد ملی و آدرس مالک و مستاجر ثبت شده و احراز هویت پایه‌ای انجام می‌شود.',
  },
  {
    title: 'اسکن سند و تکمیل اطلاعات ملک',
    body:
      'تصویر سند مالکیت، نوع ملک، متراژ، طبقه، تعداد اتاق‌ها و سایر مشخصات ملک ثبت می‌شود.',
  },
  {
    title: 'تاریخ و مبلغ قرارداد',
    body:
      'بازه زمانی قرارداد، مبلغ اجاره، رهن و نحوه پرداخت (چک یا نقد) توسط کاربر تعیین می‌شود.',
  },
  {
    title: 'امضای قرارداد توسط مالک و مستأجر',
    body: 'پس از تأیید نهایی متن، طرفین با ارسال کد، قرارداد را به‌صورت دیجیتال امضا می‌کنند.',
  },
  {
    title: 'تایید کارشناس و صدور کد رهگیری',
    body:
      'بعد از امضای قرارداد کارشناس حقوقی، قرارداد شما را تایید کرده و کد رهگیری شما به صورت رایگان دریافت می‌شود.',
  },
] as const;

export const contractBenefits = [
  {
    title: 'دریافت کد رهگیری رایگان',
    body:
      'بعد از اینکه قراردادت را در املاین نوشتی، برایت کد رهگیری رسمی گرفته می‌شود تا خیالت از همه چیز راحت باشد.',
  },
  {
    title: 'حق کمیسیون شفاف و قانونی',
    body:
      'املاین فقط حداقل کمیسیون قانونی را دریافت می‌کند که توسط اتحادیه مشاوران املاک تعیین شده؛ نه بیشتر، نه کمتر.',
  },
  {
    title: '۷ روز هفته، ۲۴ ساعت',
    body:
      'در هر ساعتی از شبانه‌روز، حتی نیمه‌شب یا بامداد، می‌توانی قرارداد مورد نظرت را در کمتر از ده دقیقه بنویسی.',
  },
] as const;

export const trustHighlights = [
  { label: 'دسترسی ۲۴ ساعته به سامانه' },
  { label: 'کد رهگیری آنلاین' },
  { label: 'دارای مجوز اتحادیه املاک' },
  { label: 'ارزان و به‌صرفه' },
] as const;

export const guideFooterLinks = [
  { label: 'راهنمای انعقاد قرارداد', href: '/guide/contract' },
  { label: 'نحوه محاسبه کمیسیون', href: '/commission/calculate' },
  { label: 'روند دریافت کد رهگیری', href: '/landing/phone-tracking-code' },
  { label: 'ضمانت قرارداد چیست؟', href: '/landing/contract-guarantee' },
] as const;

/** دسترسی سریع صفحهٔ اصلی — مسیرها با روت‌های واقعی اپ هم‌خوان‌اند */
export const homeQuickLinks: readonly {
  href: string;
  label: string;
  desc: string;
  icon: IconName;
}[] = [
  { href: '/contracts/new', label: 'قرارداد جدید', desc: 'ویزارد ۱۷ مرحله‌ای', icon: 'doc' },
  { href: '/contracts', label: 'قراردادها', desc: 'لیست و پیگیری', icon: 'folder' },
  { href: commissionCalculatorPath, label: 'محاسبه کمیسیون', desc: 'کمیسیون و مالیات', icon: 'money' },
  { href: '/leads', label: 'ثبت نیاز', desc: 'درخواست ملکی', icon: 'target' },
  { href: '/support', label: 'پشتیبانی', desc: 'تیکت و تماس', icon: 'ticket' },
  { href: '/settings', label: 'تنظیمات', desc: 'پروفایل و ظاهر', icon: 'palette' },
];

/** بلوک «چرا پلتفرم املاین؟» — هشت قابلیت کلیدی */
export const homePlatformFeatures: readonly {
  icon: IconName;
  title: string;
  desc: string;
}[] = [
  { icon: 'target', title: '۱۲ نوع قرارداد', desc: 'اجاره، خرید، مشارکت و...' },
  { icon: 'lock', title: 'امضای OTP', desc: 'تأیید هویت و امضای دیجیتال' },
  { icon: 'zap', title: '۱۷ مرحلهٔ ویزارد', desc: 'فرآیند کامل ایجاد قرارداد' },
  { icon: 'money', title: 'کمیسیون + VAT', desc: 'محاسبهٔ خودکار کمیسیون و مالیات' },
  { icon: 'chart', title: '۲۷ وضعیت زنده', desc: 'State machine و رهگیری لحظه‌ای' },
  { icon: 'sparkles', title: '۲۰ موتور خدمات', desc: 'یکپارچه‌سازی سرویس‌ها در فرایند' },
  { icon: 'moon', title: 'دارک مود', desc: 'تم روشن و تیره با حفظ خوانایی' },
  { icon: 'key', title: 'اعتبارسنجی', desc: 'کد ملی، موبایل و قوانین امضا' },
];

/** نمونهٔ نمایشی وضعیت‌ها — هم‌راستا با `stateMachine` و لیست قراردادها */
export const homeStatusShowcase: readonly ContractStatus[] = [
  'DRAFT',
  'AWAITING_SIGNATURES',
  'COMMISSION_PENDING',
  'UNDER_REVIEW',
  'ACTIVE',
  'COMPLETED',
  'EXPIRED',
  'TERMINATED',
  'INVALIDATED',
  'ARCHIVED',
  'OPS_FOLLOWUP',
  'AWAITING_TRACKING',
];

export const homeMarketingStats = [
  { label: 'قراردادهای فعال', value: '۱,۲۴۰+', icon: 'doc' as const, color: 'text-blue-500' },
  { label: 'آژانس‌های تاییدشده', value: '۴۵۰+', icon: 'users' as const, color: 'text-primary' },
  { label: 'معاملات موفق', value: '۸,۹۰۰+', icon: 'check' as const, color: 'text-amber-500' },
] as const;
