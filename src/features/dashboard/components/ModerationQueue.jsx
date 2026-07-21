import PropTypes from 'prop-types';
import { Check, X } from 'lucide-react';
import MediaTypeBadge from '../../../components/ui/MediaTypeBadge';
import ClayButton from '../../../components/ui/ClayButton';

export default function ModerationQueue({ items, onApprove, onReject }) {
  return (
    <div className="rounded-3xl border-[3px] border-white/90 bg-white/80 p-5 sm:p-6">
      <h3 className="mb-5 text-lg font-black text-slate-700">Moderation Queue</h3>
      <ul className="space-y-4">
        {items.map((item) => (
          <li
            key={item.id}
            className="rounded-2xl border border-slate-100 bg-neutral-50/60 p-4 transition-all hover:scale-[1.01]"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="font-black text-slate-800">{item.title}</p>
                <p className="mt-1 text-sm font-bold text-slate-400">by {item.creator}</p>
                <MediaTypeBadge mediaType={item.mediaType} className="mt-2" />
                <p className="mt-2 text-xs font-bold uppercase tracking-wider text-orange-500">
                  {item.flagReason}
                </p>
              </div>
              <div className="flex gap-2">
                <ClayButton variant="primary" size="sm" onClick={() => onApprove(item.id)}>
                  <Check size={14} />
                  Approve
                </ClayButton>
                <ClayButton variant="danger" size="sm" onClick={() => onReject(item.id)}>
                  <X size={14} />
                  Reject
                </ClayButton>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

ModerationQueue.propTypes = {
  items: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      title: PropTypes.string.isRequired,
      mediaType: PropTypes.string.isRequired,
      creator: PropTypes.string.isRequired,
      flagReason: PropTypes.string.isRequired,
    }),
  ).isRequired,
  onApprove: PropTypes.func.isRequired,
  onReject: PropTypes.func.isRequired,
};
