import { cn } from '@/utils/cn'

const tones = {
  primary: 'border-primary/25 bg-primary/10 text-primary',
  neutral: 'border-line bg-panel text-muted',
  success: 'border-success/25 bg-success/10 text-success',
  warning: 'border-warning/25 bg-warning/10 text-warning',
  danger: 'border-danger/25 bg-danger/10 text-danger',
}

export function Badge({ tone = 'primary', dot = false, className, children, ...props }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em]',
        tones[tone],
        className,
      )}
      {...props}
    >
      {dot ? (
        <span
          className="size-1.5 rounded-full bg-current animate-pulse-soft"
          aria-hidden="true"
        />
      ) : null}
      {children}
    </span>
  )
}
