import PropTypes from 'prop-types';
import { cn } from '../../lib/utils';

export default function ClayTextarea({ label, id, className, error, rows = 8, ...props }) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className="mb-2 block text-sm font-bold text-slate-600">
          {label}
        </label>
      )}
      <textarea
        id={inputId}
        rows={rows}
        className={cn(
          'w-full resize-y rounded-2xl border-2 border-white bg-neutral-50/80 px-4 py-3',
          'text-slate-800 shadow-[inset_3px_3px_8px_rgba(148,163,184,0.12),inset_-2px_-2px_6px_rgba(255,255,255,0.9)]',
          'transition-all duration-200 placeholder:text-slate-400',
          'focus:border-violet-300 focus:outline-none focus:ring-4 focus:ring-violet-200/40',
          error && 'border-orange-300 ring-2 ring-orange-200/50',
          className,
        )}
        {...props}
      />
      {error && <p className="mt-1.5 text-sm font-medium text-orange-500">{error}</p>}
    </div>
  );
}

ClayTextarea.propTypes = {
  label: PropTypes.string,
  id: PropTypes.string,
  className: PropTypes.string,
  error: PropTypes.string,
  rows: PropTypes.number,
};
