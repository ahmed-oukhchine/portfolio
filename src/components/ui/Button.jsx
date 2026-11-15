import { cn } from '@/utils/cn'

const variants = {
  primary:
    'bg-primary text-canvas shadow-glow hover:bg-primary-strong active:bg-primary-strong',
  secondary:
    'border border-line bg-panel/70 text-ink hover:border-primary/50 hover:bg-panel-raised',
  ghost: 'text-muted hover:bg-panel hover:text-ink',
}

const sizes = {
  sm: 'h-9 px-3.5 text-xs',
  md: 'h-11 px-5 text-sm',
  lg: 'h-12 px-6 text-sm',
}

export function Button({
  as: Component = 'button',
  variant = 'primary',
  size = 'md',
  className,
  type,
  ...props
}) {
  const componentProps = Component === 'button' ? { type: type ?? 'button' } : {}

  return (
    <Component
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full font-semibold tracking-wide transition duration-200 ease-out-expo disabled:pointer-events-none disabled:opacity-50',
        variants[variant],
        sizes[size],
        className,
      )}
      {...componentProps}
      {...props}
    />
  )
}
