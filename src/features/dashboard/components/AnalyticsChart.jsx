import PropTypes from 'prop-types';
import { cn } from '../../../lib/utils';

export default function AnalyticsChart({ data }) {
  const maxViews = Math.max(...data.map((d) => d.views), 1);

  return (
    <div className="rounded-3xl border-[3px] border-white/90 bg-white/80 p-5 sm:p-6">
      <h3 className="mb-6 text-lg font-black text-slate-700">Weekly Views</h3>
      <div className="flex items-end justify-between gap-2 sm:gap-3">
        {data.map((day) => (
          <div key={day.label} className="flex flex-1 flex-col items-center gap-2">
            <div className="relative flex h-32 w-full items-end justify-center">
              <div
                className={cn(
                  'w-full max-w-[40px] rounded-t-2xl bg-gradient-to-t from-blue-500 to-violet-400',
                  'shadow-[0_4px_12px_rgba(59,130,246,0.3)] transition-all duration-500 hover:scale-[1.05]',
                )}
                style={{ height: `${(day.views / maxViews) * 100}%`, minHeight: '8px' }}
                title={`${day.views} views`}
              />
            </div>
            <span className="text-xs font-bold text-slate-400">{day.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

AnalyticsChart.propTypes = {
  data: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      views: PropTypes.number.isRequired,
      revenue: PropTypes.number,
    }),
  ).isRequired,
};
