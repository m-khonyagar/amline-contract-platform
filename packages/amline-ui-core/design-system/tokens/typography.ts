/** مقیاس تایپ — با فونت Vazirmatn (ریشهٔ layout) */
export const typeTokens = {
  h1: 'text-3xl md:text-4xl font-black tracking-tighter text-slate-900 dark:text-white',
  h2: 'text-xl md:text-2xl font-black text-slate-900 dark:text-white',
  h3: 'text-lg font-black text-slate-800 dark:text-slate-100',
  body: 'text-sm md:text-base font-medium text-slate-600 dark:text-slate-400 leading-relaxed',
  caption: 'text-[10px] md:text-xs font-bold text-slate-400 dark:text-slate-500 tracking-wide',
  /** اعداد، مبلغ، کد رهگیری */
  numeric: 'font-mono tabular-nums tracking-tight',
  label: 'text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500',
} as const;
