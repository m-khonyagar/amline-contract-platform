import type { CSSProperties } from 'react';
import type { LucideProps } from 'lucide-react';
import {
  AlertTriangle,
  Banknote,
  Bell,
  Building2,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  FileText,
  FolderOpen,
  Gavel,
  Gem,
  Home,
  KeyRound,
  LineChart,
  Loader2,
  Lock,
  MapPin,
  Menu,
  Phone,
  Moon,
  Palette,
  PenLine,
  Ruler,
  Search,
  Shield,
  Sparkles,
  Sun,
  Target,
  Ticket,
  Upload,
  User,
  Users,
  X,
  Zap,
} from 'lucide-react';

const ICON_MAP = {
  home: Home,
  sun: Sun,
  moon: Moon,
  target: Target,
  shield: Shield,
  zap: Zap,
  diamond: Gem,
  chart: LineChart,
  doc: FileText,
  users: Users,
  building: Building2,
  calendar: Calendar,
  search: Search,
  folder: FolderOpen,
  check: Check,
  money: Banknote,
  gavel: Gavel,
  lock: Lock,
  menu: Menu,
  phone: Phone,
  alert: AlertTriangle,
  pin: MapPin,
  ticket: Ticket,
  key: KeyRound,
  upload: Upload,
  loading: Loader2,
  bell: Bell,
  palette: Palette,
  user: User,
  eye: Eye,
  signature: PenLine,
  x: X,
  ruler: Ruler,
  chevronLeft: ChevronLeft,
  chevronRight: ChevronRight,
  sparkles: Sparkles,
} as const;

export type IconName = keyof typeof ICON_MAP;

/** ضربهٔ یکنواخت برای آیکون‌های رابط — کمی ظریف‌تر از پیش‌فرض Lucide */
const DEFAULT_STROKE = 1.65;

const VARIANT_CLASS: Record<'default' | 'muted' | 'primary' | 'on-primary', string> = {
  default: 'text-slate-700 dark:text-slate-200',
  muted: 'text-slate-400 dark:text-slate-500',
  primary: 'text-primary dark:text-primary-400',
  'on-primary': 'text-white',
};

export default function Icon({
  name,
  className = '',
  size = 20,
  style,
  strokeWidth = DEFAULT_STROKE,
  variant,
  'aria-hidden': ariaHidden = true,
  'aria-label': ariaLabel,
}: {
  name: IconName;
  className?: string;
  size?: number;
  style?: CSSProperties;
  strokeWidth?: number;
  variant?: keyof typeof VARIANT_CLASS;
  'aria-hidden'?: boolean;
  'aria-label'?: string;
}) {
  const Cmp = ICON_MAP[name];
  const variantClass = variant ? VARIANT_CLASS[variant] : '';
  const merged = [variantClass, className].filter(Boolean).join(' ');
  const props: LucideProps = {
    size,
    strokeWidth,
    className: merged,
    style,
    absoluteStrokeWidth: false,
    'aria-hidden': ariaLabel ? undefined : ariaHidden,
    'aria-label': ariaLabel,
  };
  return <Cmp {...props} />;
}
