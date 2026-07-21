import PropTypes from 'prop-types';
import { cn } from '../../lib/utils';

export default function BentoGrid({ children, className }) {
  return (
    <div
      className={cn(
        'grid grid-cols-1 gap-6 md:grid-cols-3 md:gap-7 md:auto-rows-[240px] lg:grid-cols-4 lg:gap-8 lg:auto-rows-[260px]',
        className,
      )}
    >
      {children}
    </div>
  );
}

BentoGrid.propTypes = {
  children: PropTypes.node.isRequired,
  className: PropTypes.string,
};
