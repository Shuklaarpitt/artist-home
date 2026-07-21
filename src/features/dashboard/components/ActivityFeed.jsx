import PropTypes from 'prop-types';

export default function ActivityFeed({ items }) {
  return (
    <div className="rounded-3xl border-[3px] border-white/90 bg-white/80 p-5 sm:p-6">
      <h3 className="mb-5 text-lg font-black text-slate-700">Recent Activity</h3>
      <ul className="space-y-3">
        {items.map((item) => (
          <li
            key={item.id}
            className="flex items-center justify-between rounded-2xl border border-slate-100 bg-neutral-50/60 px-4 py-3"
          >
            <div>
              <p className="text-sm font-black text-slate-700">{item.action}</p>
              <p className="text-sm font-medium text-violet-500">{item.target}</p>
            </div>
            <span className="text-xs font-bold text-slate-400">{item.time}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

ActivityFeed.propTypes = {
  items: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      action: PropTypes.string.isRequired,
      target: PropTypes.string.isRequired,
      time: PropTypes.string.isRequired,
    }),
  ).isRequired,
};
