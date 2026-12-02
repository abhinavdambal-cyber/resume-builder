import { AlertCircle, CheckCircle2, Info, AlertTriangle } from 'lucide-react';
import type { ReactNode } from 'react';

export type StatusVariant = 'info' | 'success' | 'warning' | 'error';

interface StatusBannerProps {
  variant: StatusVariant;
  title?: string;
  children: ReactNode;
  action?: ReactNode;
  className?: string;
}

const VARIANT_STYLES: Record<
  StatusVariant,
  { container: string; iconColor: string; role: 'alert' | 'status' }
> = {
  info: {
    container: 'border-divider bg-paper text-aubergine',
    iconColor: 'text-aubergine',
    role: 'status',
  },
  success: {
    container: 'border-success/35 bg-paper text-success',
    iconColor: 'text-success',
    role: 'status',
  },
  warning: {
    container: 'border-coral bg-paper text-aubergine',
    iconColor: 'text-aubergine',
    role: 'status',
  },
  error: {
    container: 'border-error/40 bg-paper text-error',
    iconColor: 'text-error',
    role: 'alert',
  },
};

export function StatusBanner({
  variant,
  title,
  children,
  action,
  className = '',
}: StatusBannerProps) {
  const styles = VARIANT_STYLES[variant];
  const Icon =
    variant === 'error'
      ? AlertCircle
      : variant === 'success'
        ? CheckCircle2
        : variant === 'warning'
          ? AlertTriangle
          : Info;

  return (
    <div
      role={styles.role}
      aria-live={variant === 'error' ? 'assertive' : 'polite'}
      className={`flex flex-col gap-3 rounded-xl border p-4 text-sm sm:flex-row sm:items-start sm:justify-between ${styles.container} ${className}`}
    >
      <div className="flex items-start gap-3">
        <Icon
          aria-hidden="true"
          className={`mt-0.5 h-5 w-5 shrink-0 ${styles.iconColor}`}
        />
        <div className="space-y-1">
          {title ? <p className="font-semibold">{title}</p> : null}
          <div className="leading-relaxed">{children}</div>
        </div>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
