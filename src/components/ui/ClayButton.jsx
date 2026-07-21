import PropTypes from 'prop-types';
import { cn } from '../../lib/utils';

const VARIANTS = {
  primary:
    'bg-blue-500 text-white shadow-[0_6px_20px_rgba(59,130,246,0.4)] hover:bg-blue-600 hover:shadow-[0_8px_24px_rgba(59,130,246,0.5)]',
  secondary:
    'bg-white text-slate-700 shadow-[inset_2px_2px_6px_rgba(148,163,184,0.15),4px_4px_12px_rgba(148,163,184,0.12)] hover:text-violet-600',
  accent:
    'bg-violet-500 text-white shadow-[0_6px_20px_rgba(139,92,246,0.4)] hover:bg-violet-600',
  ghost: 'bg-transparent text-slate-600 hover:bg-white/60 hover:text-violet-600',
  danger:
    'bg-orange-400 text-slate-900 shadow-[0_6px_20px_rgba(251,146,60,0.4)] hover:bg-orange-500',
}; 

const SIZES = {
  sm: 'px-4 py-2 text-sm',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-6 py-3 text-base',
};

export default function ClayButton({
  children,
  variant = 'primary',
  size = 'md',
  className,
  type = 'button',
  disabled = false,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-2xl font-black',
        'border-2 border-white/80 transition-all duration-300',
        'hover:scale-[1.02] active:scale-[0.98]',
        'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-violet-300/40',
        'disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100',
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

ClayButton.propTypes = {
  children: PropTypes.node.isRequired,
  variant: PropTypes.oneOf(['primary', 'secondary', 'accent', 'ghost', 'danger']),
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  className: PropTypes.string,
  type: PropTypes.oneOf(['button', 'submit', 'reset']),
  disabled: PropTypes.bool,
};
