/** برچسب فارسی نقش‌های شناخته‌شده در `User.role` */

const MAP: Record<string, string> = {
  CLIENT: 'کاربر',
  ADMIN: 'مدیر سامانه',
  AGENCY: 'مشاور املاک',
};

export function roleLabelFa(role: string | undefined | null): string {
  if (!role) return 'کاربر';
  return MAP[role] ?? role;
}
