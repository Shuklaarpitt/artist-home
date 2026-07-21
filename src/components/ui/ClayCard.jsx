import React from 'react';
import PropTypes from 'prop-types';
import { cn } from '../../lib/utils';

/**
 * ClayCard: A tactile wrapper with soft shadows and rounded corners.
 */
const ClayCard = ({
  children,
  className,
  colSpan,
  rowSpan,
  onClick,
  ...props
}) => {
  // Mapping spans to ensure Tailwind picks up the classes
  const colSpans = {
    1: 'md:col-span-1',
    2: 'md:col-span-2',
    3: 'md:col-span-3',
    4: 'md:col-span-4',
    full: 'col-span-full',
  };

  const rowSpans = {
    1: 'row-span-1',
    2: 'row-span-2',
    3: 'row-span-3',
  };

  return (
    <div
      onClick={onClick}
      className={cn(
        // Base Claymorphic style
        'bg-slate-50/80 backdrop-blur-sm rounded-3xl border-2 border-white/90',
        'shadow-[8px_8px_20px_rgba(0,0,0,0.05),-8px_-8px_20px_rgba(255,255,255,0.8),inset_2px_2px_4px_rgba(255,255,255,0.4)]',
        'transition-all duration-300 ease-out p-6',

        // Hover effects
        onClick && 'cursor-pointer hover:scale-[1.02] hover:shadow-[12px_12px_30px_rgba(0,0,0,0.08),-10px_-10px_24px_rgba(255,255,255,0.9)]',

        // Layout
        colSpan && colSpans[colSpan],
        rowSpan && rowSpans[rowSpan],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};

ClayCard.propTypes = {
  children: PropTypes.node,
  className: PropTypes.string,
  colSpan: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  rowSpan: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  onClick: PropTypes.func,
};

export default ClayCard;
