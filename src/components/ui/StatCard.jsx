import PropTypes from 'prop-types';
import { cn } from '../../lib/utils';

export default function StatCard({ label, value, icon: Icon, accent = 'blue', trend }) {
  const accentStyles = {
    blue: 'text-blue-500 bg-blue-50',
    purple: 'text-violet-500 bg-violet-50',
    orange: 'text-orange-500 bg-orange-50',
    teal: 'text-teal-500 bg-teal-50',
  };

  return (
    <div
      className={cn(
        'rounded-3xl border-[3px] border-white/90 bg-white/80 p-5',
        'shadow-[8px_8px_20px_rgba(148,163,184,0.14),-6px_-6px_16px_rgba(255,255,255,0.95)]',
        'transition-transform duration-300 hover:scale-[1.02]',
      )}
    >
      <div className="mb-3 flex items-center justify-between">
        <span className="text-sm font-bold uppercase tracking-wider text-slate-400">{label}</span>
        {Icon && (
          <span className={cn('rounded-xl p-2', accentStyles[accent])}>
            <Icon size={18} />
          </span>
        )}
      </div>
      <p className="text-3xl font-black text-slate-800">{value}</p>
      {trend && <p className="mt-1 text-sm font-bold text-teal-500">{trend}</p>}
    </div>
  );
}

StatCard.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  icon: PropTypes.elementType,
  accent: PropTypes.oneOf(['blue', 'purple', 'orange', 'teal']),
  trend: PropTypes.string,
};
