/** ادغام کلاس‌های شرطی — بدون وابستگی خارجی */
export function cn(...parts: Array<string | undefined | false | null>): string {
  return parts.filter(Boolean).join(' ');
}
