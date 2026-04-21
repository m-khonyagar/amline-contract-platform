import AdminGuard from '@/components/AdminGuard';

/** جلوگیری از prerender استاتیک در بیلد — گارد فقط در کلاینت معنا دارد */
export const dynamic = 'force-dynamic';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminGuard>{children}</AdminGuard>;
}
