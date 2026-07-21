import PropTypes from 'prop-types';
import { cn } from '../../lib/utils';

const VARIANT_STYLES = {
  blue: 'bg-blue-500 text-white ring-blue-300/60 shadow-[0_4px_14px_rgba(59,130,246,0.45)]',
  purple: 'bg-violet-500 text-white ring-violet-300/60 shadow-[0_4px_14px_rgba(139,92,246,0.45)]',
  orange: 'bg-orange-400 text-slate-900 ring-orange-300/60 shadow-[0_4px_14px_rgba(251,146,60,0.45)]',
  teal: 'bg-teal-400 text-slate-900 ring-teal-300/60 shadow-[0_4px_14px_rgba(45,212,191,0.45)]',
  fuchsia: 'bg-fuchsia-400 text-white ring-fuchsia-300/60 shadow-[0_4px_14px_rgba(232,121,249,0.45)]',
};
 
export default function VibrantBadge({ label, icon: Icon, variant = 'purple', className }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-2xl px-3.5 py-1.5',
        'text-[11px] font-black uppercase tracking-widest ring-2 backdrop-blur-sm',
        VARIANT_STYLES[variant],
        className,
      )}
    >
      {Icon && <Icon size={14} strokeWidth={2.75} aria-hidden="true" />}
      {label}
    </span>
  );
}

VibrantBadge.propTypes = {
  label: PropTypes.string.isRequired,
  icon: PropTypes.elementType,
  variant: PropTypes.oneOf(['blue', 'purple', 'orange', 'teal', 'fuchsia']),
  className: PropTypes.string,
};
