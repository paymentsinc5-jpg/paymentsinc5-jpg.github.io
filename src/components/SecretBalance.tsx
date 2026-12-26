import { useEffect, useRef } from 'react';
import { formatCents } from '../wallet';

type SecretBalanceProps = {
  cents: number;
  onSecretOpen: () => void;
  onSingleTap?: () => void;
  className?: string;
  label?: string;
  as?: 'span' | 'strong' | 'div';
};

/**
 * Displays a balance and opens the hidden customizer on a triple tap.
 * A single tap can still perform its normal action after a short triple-tap window.
 */
export function SecretBalance({
  cents,
  onSecretOpen,
  onSingleTap,
  className,
  label,
  as = 'span',
}: SecretBalanceProps) {
  const taps = useRef(0);
  const timer = useRef<number | null>(null);
  const Tag = as;

  useEffect(() => {
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    };
  }, []);

  const handleTap = () => {
    taps.current += 1;
    if (timer.current !== null) window.clearTimeout(timer.current);
    if (taps.current >= 3) {
      taps.current = 0;
      timer.current = null;
      if (navigator.vibrate) navigator.vibrate(12);
      onSecretOpen();
      return;
    }
    timer.current = window.setTimeout(() => {
      const count = taps.current;
      taps.current = 0;
      timer.current = null;
      if (count === 1 && onSingleTap) onSingleTap();
    }, 480);
  };

  return (
    <Tag
      className={`secret-balance${className ? ` ${className}` : ''}`}
      role={onSingleTap ? 'button' : undefined}
      tabIndex={onSingleTap ? 0 : undefined}
      aria-label={label ? `${label}: ${formatCents(cents)}. Triple tap to customize.` : undefined}
      onClick={(event) => {
        event.stopPropagation();
        handleTap();
      }}
      onKeyDown={(event) => {
        if (onSingleTap && (event.key === 'Enter' || event.key === ' ')) {
          event.preventDefault();
          onSingleTap();
        }
      }}
      onDoubleClick={(event) => event.preventDefault()}
    >
      {formatCents(cents)}
    </Tag>
  );
}
