'use client';

import Header from '@/components/Header';
import Link from 'next/link';
import { legalDraftNotice } from '@/content/legacySnapshot';
import Icon from '@/components/ui/Icon';

export default function TermsPage() {
  const definitions = [
    'شرکت: شرکت تحلیل آوران املاک روز (سهامی خاص) به شماره ثبت ۲۱۵۶۷ و شناسه ملی ۱۴۰۱۲۶۷۲۷۶۱.',
    'املاین: بستر نرم‌افزاری امن و آنلاین برای انعقاد قراردادهای ملکی شامل رهن، اجاره، خرید و فروش.',
    'کاربر: هر شخص حقیقی یا حقوقی که به وب‌اپ/پلتفرم دسترسی پیدا کرده و از خدمات استفاده می‌کند.',
    'کاربر موجر/مالک: شخصی که حق انتقال منافع ملک را داشته و قرارداد را در املاین منعقد می‌کند.',
    'کاربر مستاجر: شخص حقیقی یا حقوقی که برای مدت مشخص، در ازای اجاره‌بها یا ودیعه، ملک را اجاره می‌کند.',
    'داوری املاین: مرجع اختصاصی حل اختلافات ناشی از قراردادها، روابط کاربران با یکدیگر و روابط کاربران با املاین.',
  ];

  const generalRules = [
    'استفاده از پلتفرم به معنای مطالعه و پذیرش کامل قوانین و مقررات جاری است و نسخه به‌روزشده این صفحه ملاک عمل خواهد بود.',
    'تمامی خدمات سیستمی در ۷ روز هفته و ۲۴ ساعت فعال است؛ رسیدگی غیرسیستمی (پشتیبانی تلفنی/تیکت) در ساعات کاری انجام می‌شود.',
    'املاین می‌تواند در صورت نقض مقررات، ایجاد اختلال یا آسیب به حقوق سایرین، حساب کاربری را محدود، تعلیق یا مسدود کند.',
    'ارائه اطلاعات ناقص یا نادرست در هویت، شماره شبا، شماره تماس و سایر داده‌های قراردادی، مسئولیت مستقیم را متوجه کاربر می‌کند.',
    'استخراج داده، کپی‌برداری سازمان‌یافته یا استفاده تجاری بدون مجوز از محتوای املاین ممنوع و قابل پیگیری قانونی است.',
    'املاین می‌تواند برای پیشگیری از تقلب، صحت داده‌های هویتی را از مراجع ذی‌صلاح استعلام و اقدامات مقتضی انجام دهد.',
  ];

  const arbitrationArticles = [
    {
      title: 'ماده ۱ تا ۳: مبانی، تعاریف و قانون حاکم',
      desc: 'آیین‌نامه داوری املاین برای حل‌وفصل سریع، کم‌هزینه، بی‌طرفانه و شفاف تدوین شده و تابع قوانین جمهوری اسلامی ایران و مقررات داوری داخلی/بین‌المللی است.',
    },
    {
      title: 'ماده ۴ و ۵: موافقت‌نامه داوری و اثر آن',
      desc: 'پذیرش الکترونیکی شرایط استفاده، به‌منزله موافقت‌نامه داوری معتبر تلقی می‌شود و با وجود شرط داوری، دعاوی باید ابتدا به داوری ارجاع شوند.',
    },
    {
      title: 'ماده ۶ تا ۱۱: انتخاب داور',
      desc: 'داور باید مستقل، بی‌طرف و واجد شرایط قانونی باشد. انتخاب داور توسط املاین انجام می‌شود و فرایند جرح/جایگزینی داور تعریف شده است.',
    },
    {
      title: 'ماده ۱۲ تا ۱۴: صلاحیت',
      desc: 'اختلافات قراردادی مرتبط با خدمات پلتفرم قابل ارجاع است؛ دعاوی غیرقابل داوری طبق قوانین آمره از صلاحیت داوری خارج خواهند بود.',
    },
    {
      title: 'ماده ۱۵ تا ۲۳: روند رسیدگی',
      desc: 'ثبت درخواست، تبادل لوایح، جلسات حضوری/آنلاین، امکان کارشناسی رسمی، رعایت حق دفاع و تداوم رسیدگی حتی در صورت عدم همکاری طرف مقابل.',
    },
    {
      title: 'ماده ۲۴ تا ۳۰: رأی و اعتراض',
      desc: 'رأی باید مکتوب، مستدل و قابل ابلاغ قانونی باشد؛ اجرای رأی الزام‌آور است و اعتراض فقط در چارچوب موارد قانونی ابطال امکان‌پذیر است.',
    },
    {
      title: 'ماده ۳۱ تا ۳۸: هزینه‌ها، محرمانگی و اجرا',
      desc: 'نرخ حق‌الزحمه داوری، تقسیم هزینه‌ها، محرمانگی اسناد/جلسات، ضمانت اجرای تخلف و لازم‌الاجرا بودن نهایی آیین‌نامه مشخص شده است.',
    },
  ];

  const fullLegalText = [
    'تعاریف و اصطلاحات: شرکت تحلیل آوران املاک روز که نسبت به ارائه خدمات املاین اقدام می‌کند. املاین نام تجاری متعلق به شرکت تحلیل‌آوران املاک روز (سهامی خاص) به شماره ثبت ۲۱۵۶۷ است و تابع قوانین جمهوری اسلامی ایران می‌باشد. وب‌اپ املاین بستر نرم‌افزاری با آدرس رسمی املاین است که ارتباط مستقیم طرفین قرارداد را برای انعقاد آنلاین قرارداد فراهم می‌کند.',
    'کاربر اعم از هر شخص حقیقی یا حقوقی است که به پلتفرم دسترسی پیدا کرده و از خدمات استفاده می‌کند. کاربر موجر و کاربر مستاجر با ثبت‌نام در سامانه و پذیرش شرایط، مسئول صحت اطلاعات هویتی، بانکی، ثبتی و قراردادی خود هستند. ارائه اطلاعات ناقص یا نادرست می‌تواند منجر به تعلیق یا مسدودسازی حساب کاربری شود.',
    'قوانین و مقررات عمومی: ورود، ثبت‌نام، مشاهده خدمات، استفاده از حساب کاربری، انتشار آگهی، درخواست قرارداد و امضای قرارداد در املاین به‌معنای پذیرش کامل مفاد این صفحه است. املاین حق اصلاح، به‌روزرسانی و تغییر تعرفه‌ها، فرآیندها و محتوای پلتفرم را در هر زمان برای خود محفوظ می‌دارد و نسخه منتشرشده در همین صفحه ملاک عمل خواهد بود.',
    'کاربر متعهد است از خدمات املاین برای فعالیت غیرقانونی یا خلاف عرف استفاده نکند. در صورت نقض مقررات، ایجاد اختلال در پلتفرم یا لطمه به حقوق سایرین، املاین می‌تواند حسب قوانین جاری و صلاحدید حرفه‌ای، دسترسی کاربر را محدود، تعلیق یا مسدود کند و موضوع را به مراجع ذی‌صلاح اعلام نماید.',
    'قوانین اختصاصی قرارداد اجاره: املاین صرفاً بستر تسهیل ارتباط مستقیم بین موجر و مستاجر برای انعقاد قرارداد است و خود طرف قرارداد اجاره محسوب نمی‌شود. مسئولیت توافقات اصلی، اطلاعات ملک، شرایط تحویل، تعداد ساکنین، صحت اسناد و اجرای تعهدات قراردادی با طرفین قرارداد است.',
    'در صورت تاخیر مستاجر در تخلیه پس از پایان مدت قرارداد، موجر حق دارد بابت هر روز تاخیر، معادل ۳ برابر اجاره‌بهای روزانه را طبق قرارداد مطالبه کند. در صورت تاخیر موجر در تحویل ملک یا بروز ایراد اساسی در مدارک یا وضعیت حقوقی ملک، مسئولیت جبران خسارات مستقیم و تبعی بر عهده موجر خواهد بود.',
    'مقررات پرداخت و تضمین: همه پرداخت‌های مالی شامل رهن، اجاره، کمیسیون و هزینه‌های مرتبط باید از مسیرهای رسمی املاین انجام شود. تراکنش خارج از بستر رسمی، مشمول تضمین‌های پلتفرم نخواهد بود. زمان انتقال بانکی تابع شبکه بانکی است و تاخیرهای بانکی خارج از کنترل املاین تلقی می‌شود.',
    'حریم خصوصی و امنیت داده: اطلاعات کاربران محرمانه است و صرفاً در چارچوب ارائه خدمت، الزامات قراردادی یا دستور مقام صالح قضایی قابل استفاده و اشتراک خواهد بود. املاین از کوکی، لایه‌های امنیتی و روش‌های استاندارد حفاظت داده استفاده می‌کند؛ با این حال مسئولیت سوءاستفاده مجرمانه با متخلف است.',
    'مالکیت فکری: نام، نشان تجاری، دامنه، محتوا، تصاویر، ویدئوها، متون، داده‌ها، اسکریپت‌ها و خروجی‌های سامانه متعلق به املاین است. هرگونه برداشت سازمان‌یافته داده، کپی‌برداری تجاری، بازنشر بدون مجوز یا استفاده از علائم مشابه گمراه‌کننده، ممنوع و قابل پیگیری قانونی است.',
    'آیین‌نامه داوری املاین: کلیه اختلافات ناشی از قراردادها و روابط مبتنی بر استفاده از پلتفرم، مطابق شرط داوری، در اتاق داوری املاین رسیدگی می‌شود. پذیرش الکترونیکی مقررات به‌منزله موافقت‌نامه داوری معتبر است. رأی داوری پس از ابلاغ رسمی لازم‌الاجرا بوده و اعتراض صرفاً در موارد قانونی ابطال رأی امکان‌پذیر خواهد بود.',
    'فرآیند داوری: ثبت درخواست از طریق سامانه داوری، تعیین داور واجد شرایط، تبادل لوایح، امکان برگزاری جلسه حضوری یا آنلاین، استفاده از نظر کارشناس رسمی در موارد لازم، صدور رأی مستدل، ابلاغ قانونی و امکان تقاضای اجرای رأی از دادگاه صالح. املاین می‌تواند در چارچوب آیین‌نامه، هزینه‌ها و تعرفه‌های داوری را مطابق قوانین اعمال کند.',
  ];

  return (
    <>
      <Header />
      <main id="page-main" className="flex-grow container mx-auto px-4 sm:px-6 py-10 md:py-12 animate-fade-in">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <span className="text-primary font-black text-[10px] tracking-[0.2em] mb-4 block">چارچوب حقوقی</span>
            <h1 className="text-5xl font-black text-slate-900 dark:text-white mb-6 tracking-tighter">قوانین، مقررات و آیین‌نامه داوری</h1>
            <p className="text-lg text-slate-500 dark:text-slate-400 font-medium">شفافیت و امنیت حقوقی، اولویت اصلی پلتفرم املاین است.</p>
          </div>

          <div className="mb-10 rounded-2xl border border-amber-300 bg-amber-50 px-5 py-4 text-sm text-amber-900">
            <p className="font-bold">نسخه سند: پیش‌نویس حقوقی ۰.۹</p>
            <p className="mt-1">{legalDraftNotice}</p>
          </div>

          <div className="space-y-12">
            <section className="glass-card !p-10 border-none shadow-2xl">
              <h2 className="text-2xl font-black text-slate-800 dark:text-white mb-8 flex items-center gap-4">
                <span className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center"><Icon name="gavel" size={18} /></span>
                فصل اول: تعاریف و کلیات
              </h2>
              <ul className="space-y-4 text-slate-600 dark:text-slate-400 leading-loose font-medium">
                {definitions.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span className="mt-3 h-2 w-2 rounded-full bg-primary" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="glass-card !p-10 border-none shadow-2xl">
              <h2 className="text-2xl font-black text-slate-800 dark:text-white mb-8 flex items-center gap-4">
                <span className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center"><Icon name="gavel" size={18} /></span>
                فصل دوم: آیین‌نامه داوری اختصاصی
              </h2>
              <div className="space-y-8">
                {arbitrationArticles.map((item) => (
                  <div key={item.title} className="p-6 bg-slate-50 dark:bg-slate-800/50 rounded-3xl border border-slate-100 dark:border-slate-800">
                    <h3 className="font-black text-slate-800 dark:text-white mb-3">{item.title}</h3>
                    <p className="text-slate-600 dark:text-slate-400 leading-loose text-sm font-medium">{item.desc}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="glass-card !p-10 border-none shadow-2xl">
              <h2 className="text-2xl font-black text-slate-800 dark:text-white mb-8 flex items-center gap-4">
                <span className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center"><Icon name="shield" size={18} /></span>
                فصل سوم: قوانین و مقررات عمومی استفاده
              </h2>
              <ul className="space-y-4 text-slate-600 dark:text-slate-400 leading-loose font-medium">
                {generalRules.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span className="mt-3 h-2 w-2 rounded-full bg-primary" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="glass-card !p-10 border-none shadow-2xl">
              <h2 className="text-2xl font-black text-slate-800 dark:text-white mb-8 flex items-center gap-4">
                <span className="w-10 h-10 rounded-xl bg-cyan-500/10 text-cyan-600 flex items-center justify-center"><Icon name="lock" size={18} /></span>
                فصل چهارم: حریم خصوصی و داده‌ها
              </h2>
              <div className="space-y-4 text-slate-600 dark:text-slate-400 leading-loose text-sm font-medium">
                <p>املاین برای ارائه خدمت از کوکی و داده‌های ضروری استفاده می‌کند و پروتکل‌های حفاظتی برای جلوگیری از دسترسی غیرمجاز به‌کار می‌گیرد.</p>
                <p>اطلاعات شخصی کاربران محرمانه است و فقط در محدوده اجرای خدمت، الزامات قانونی یا دستور مراجع ذی‌صلاح به اشتراک گذاشته می‌شود.</p>
                <p>کاربر می‌پذیرد شماره سفارش، اطلاعات هویتی و داده‌های قرارداد محرمانه است و اشتراک‌گذاری غیرمجاز آن بر عهده کاربر خواهد بود.</p>
              </div>
            </section>

            <section className="glass-card !p-10 border-none shadow-2xl bg-slate-900 text-white">
              <h2 className="text-2xl font-black mb-8 flex items-center gap-4">
                <span className="w-10 h-10 rounded-xl bg-white/10 text-white flex items-center justify-center"><Icon name="alert" size={18} /></span>
                فصل پنجم: جرایم و خسارات قراردادی
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="p-8 rounded-[2rem] bg-white/5 border border-white/10">
                  <h4 className="text-primary font-black mb-4">تاخیر در تخلیه ملک</h4>
                  <p className="text-sm text-slate-400 leading-loose font-medium">
                    در صورتی که مستاجر پس از پایان مدت قرارداد ملک را تخلیه نکند، موظف به پرداخت جریمه‌ای معادل ۳ برابر اجاره‌بهای روزانه به ازای هر روز تاخیر می‌باشد.
                  </p>
                </div>
                <div className="p-8 rounded-[2rem] bg-white/5 border border-white/10">
                  <h4 className="text-primary font-black mb-4">تاخیر در تحویل ملک</h4>
                  <p className="text-sm text-slate-400 leading-loose font-medium">
                    در صورت عدم تحویل ملک در تاریخ مقرر توسط موجر، وی موظف به جبران خسارت مستقیم مستاجر بر اساس مفاد قرارداد و توافقات ثبت‌شده در سند الکترونیکی است.
                  </p>
                </div>
              </div>
            </section>

            <section className="glass-card !p-10 border-none shadow-2xl">
              <h2 className="text-2xl font-black text-slate-800 dark:text-white mb-8 flex items-center gap-4">
                <span className="w-10 h-10 rounded-xl bg-rose-500/10 text-rose-600 flex items-center justify-center"><Icon name="pin" size={18} /></span>
                فصل ششم: حدود مسئولیت و سلب مسئولیت
              </h2>
              <div className="space-y-4 text-slate-600 dark:text-slate-400 leading-loose text-sm font-medium">
                <p>املاین بستر تسهیل انعقاد قرارداد است و جایگزین مشاوره تخصصی مستقل حقوقی/مالیاتی در پرونده‌های پیچیده نیست.</p>
                <p>در اختلالات بانکی، مخابراتی، اینترنتی یا موارد خارج از کنترل معقول پلتفرم، مسئولیت مستقیم متوجه عامل اختلال خواهد بود.</p>
                <p>در اختلافات ناشی از اطلاعات نادرست یا اسناد ناقص طرفین، مسئولیت مستقیم متوجه ارائه‌دهنده اطلاعات است.</p>
                <p>رأی داوری املاین پس از ابلاغ رسمی لازم‌الاجرا است و پیگیری قضایی اجرای رأی از مسیر قانونی امکان‌پذیر خواهد بود.</p>
              </div>
            </section>

            <section className="glass-card !p-10 border-none shadow-2xl">
              <h2 className="text-2xl font-black text-slate-800 dark:text-white mb-8 flex items-center gap-4">
                <span className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center"><Icon name="doc" size={18} /></span>
                ضمیمه: متن کامل قوانین و مقررات
              </h2>
              <div className="space-y-4 text-slate-600 dark:text-slate-300 leading-loose text-sm font-medium">
                {fullLegalText.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </section>
          </div>

          <div className="mt-20 text-center">
            <Link href="/" className="btn-secondary !inline-flex !px-12">
              بازگشت به صفحه اصلی
            </Link>
          </div>
        </div>
      </main>
      <footer className="py-12 border-t border-slate-100 dark:border-slate-800 text-center text-sm text-slate-400 font-bold bg-white dark:bg-slate-950">
        © ۲۰۲۶ پلتفرم قرارداد املاین. تمامی حقوق محفوظ است.
      </footer>
    </>
  );
}
