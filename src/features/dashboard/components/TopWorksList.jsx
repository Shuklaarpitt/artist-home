import PropTypes from 'prop-types';
import MediaTypeBadge from '../../../components/ui/MediaTypeBadge';
import { Eye, DollarSign } from 'lucide-react';

export default function TopWorksList({ works }) {
  return (
    <div className="rounded-3xl border-[3px] border-white/90 bg-white/80 p-5 sm:p-6">
      <h3 className="mb-5 text-lg font-black text-slate-700">Top Performing Works</h3>
      <ul className="space-y-4">
        {works.map((work) => (
          <li
            key={work.id}
            className="flex flex-col gap-3 rounded-2xl border border-slate-100 bg-neutral-50/60 p-4 transition-all hover:scale-[1.01] sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <p className="font-black text-slate-800">{work.title}</p>
              <MediaTypeBadge mediaType={work.mediaType} className="mt-2" />
            </div>
            <div className="flex items-center gap-4 text-sm font-bold text-slate-500">
              <span className="inline-flex items-center gap-1">
                <Eye size={14} className="text-blue-500" />
                {work.views.toLocaleString()}
              </span>
              <span className="inline-flex items-center gap-1">
                <DollarSign size={14} className="text-teal-500" />${work.revenue}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

TopWorksList.propTypes = {
  works: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      title: PropTypes.string.isRequired,
      mediaType: PropTypes.string.isRequired,
      views: PropTypes.number.isRequired,
      revenue: PropTypes.number.isRequired,
    }),
  ).isRequired,
};
