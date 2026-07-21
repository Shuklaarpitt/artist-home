import { useCallback, useState } from 'react';
import PropTypes from 'prop-types';
import { ImagePlus, X } from 'lucide-react';
import { cn } from '../../lib/utils';

export default function FileDropzone({
  label,
  accept = 'image/*',
  onFileSelect,
  previewUrl,
  error,
}) {
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = useCallback(
    (file) => {
      if (file) onFileSelect(file);
    },
    [onFileSelect],
  );

  const onDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    handleFile(event.dataTransfer.files?.[0]);
  };

  return (
    <div className="w-full">
      {label && <p className="mb-2 text-sm font-bold text-slate-600">{label}</p>}

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        className={cn(
          'relative flex min-h-[200px] flex-col items-center justify-center rounded-3xl',
          'border-2 border-dashed border-slate-200 bg-neutral-50/80 p-6 text-center',
          'shadow-[inset_4px_4px_12px_rgba(148,163,184,0.1),inset_-4px_-4px_12px_rgba(255,255,255,0.9)]',
          'transition-all duration-300 hover:border-teal-300',
          isDragging && 'border-teal-400 bg-teal-50/50',
          error && 'border-orange-300',
        )}
      >
        {previewUrl ? (
          <>
            <img src={previewUrl} alt="Preview" className="max-h-48 rounded-2xl object-contain" />
            <button
              type="button"
              onClick={() => onFileSelect(null)}
              className="absolute right-3 top-3 rounded-full bg-white p-1.5 text-slate-500 shadow-md hover:text-orange-500"
              aria-label="Remove image"
            >
              <X size={16} />
            </button>
          </>
        ) : (
          <>
            <ImagePlus className="mb-3 text-teal-400" size={36} />
            <p className="font-bold text-slate-600">Drag & drop your artwork here</p>
            <p className="mt-1 text-sm text-slate-400">or click to browse</p>
            <input
              type="file"
              accept={accept}
              className="absolute inset-0 cursor-pointer opacity-0"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
          </>
        )}
      </div>

      {error && <p className="mt-1.5 text-sm font-medium text-orange-500">{error}</p>}
    </div>
  );
}

FileDropzone.propTypes = {
  label: PropTypes.string,
  accept: PropTypes.string,
  onFileSelect: PropTypes.func.isRequired,
  previewUrl: PropTypes.string,
  error: PropTypes.string,
};
