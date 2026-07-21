import { useEffect } from 'react';
import PropTypes from 'prop-types';
import { X } from 'lucide-react';
import ClayButton from './ClayButton';
import { cn } from '../../lib/utils';

export default function ClayModal({ isOpen, onClose, title, children, footer, size = 'md' }) {
  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sizeClass = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
  }[size];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="clay-modal-title"
    >
      <button
        type="button"
        aria-label="Close modal backdrop"
        className="absolute inset-0 bg-slate-900/20 backdrop-blur-sm"
        onClick={onClose}
      />

      <div
        className={cn(
          'relative z-10 w-full rounded-3xl border-[3px] border-white/90 bg-white/95 p-6',
          'shadow-[14px_14px_40px_rgba(148,163,184,0.25),-8px_-8px_24px_rgba(255,255,255,1)]',
          'transition-all duration-200',
          sizeClass,
        )}
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <h2 id="clay-modal-title" className="text-2xl font-black text-slate-800">
            {title}
          </h2>
          <ClayButton variant="ghost" size="sm" onClick={onClose} aria-label="Close">
            <X size={18} />
          </ClayButton>
        </div>

        <div className="max-h-[70vh] overflow-y-auto">{children}</div>

        {footer && <div className="mt-6 flex flex-wrap justify-end gap-3">{footer}</div>}
      </div>
    </div>
  );
}

ClayModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  title: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
  footer: PropTypes.node,
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
};
