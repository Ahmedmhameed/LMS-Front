export type SignalState = 'unconfirmed' | 'confirmed' | 'needs_review' | 'alert' | 'neutral';

export interface SignalDotProps {
  status?: SignalState;
  state?: SignalState;
  size?: 'sm' | 'md' | 'lg';
  pulse?: boolean;
  label?: string;
  className?: string;
}

export function SignalDot({
  status,
  state,
  size = 'md',
  pulse = false,
  label,
  className = '',
}: SignalDotProps) {
  const activeState = status || state || 'neutral';

  const sizeClasses = {
    sm: 'w-1.5 h-1.5',
    md: 'w-2 h-2',
    lg: 'w-2.5 h-2.5',
  };

  let dotStyle = `rounded-full shrink-0 border ${sizeClasses[size]} ${pulse ? 'animate-pulse' : ''}`;

  switch (activeState) {
    case 'unconfirmed':
      // Hollow teal dot for unconfirmed AI output
      dotStyle += ' bg-transparent border-[var(--signal-teal)] text-[var(--signal-teal)]';
      break;
    case 'confirmed':
      // Solid green dot for human-confirmed / released state
      dotStyle += ' bg-[var(--confirmed-green)] border-[var(--confirmed-green)]';
      break;
    case 'needs_review':
      // Solid amber dot for pending review
      dotStyle += ' bg-[var(--calibrate-amber)] border-[var(--calibrate-amber)]';
      break;
    case 'alert':
      // Solid red dot for errors or rejections
      dotStyle += ' bg-[var(--alert-red)] border-[var(--alert-red)]';
      break;
    default:
      // Solid neutral dot
      dotStyle += ' bg-[var(--graphite-600)]/40 border-[var(--graphite-600)]/40 dark:bg-slate-500/40';
      break;
  }

  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-mono font-medium ${className}`}>
      <span className={dotStyle} />
      {label && <span className="text-[var(--graphite-600)] dark:text-[var(--graphite-400)]">{label}</span>}
    </span>
  );
}
