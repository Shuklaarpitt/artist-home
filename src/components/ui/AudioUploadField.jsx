import { useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { Headphones, Upload, X } from 'lucide-react';
import ClayButton from './ClayButton';
import { cn } from '../../lib/utils';

export default function AudioUploadField({ label, onFileSelect, fileName, error }) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = (file) => {
    if (file) onFileSelect(file);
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
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          handleFile(e.dataTransfer.files?.[0]);
        }}
        className={cn(
          'flex flex-col items-center justify-center rounded-3xl p-6',
          'border-2 border-dashed border-slate-200 bg-neutral-50/80',
          'shadow-[inset_4px_4px_12px_rgba(148,163,184,0.1),inset_-4px_-4px_12px_rgba(255,255,255,0.9)]',
          isDragging && 'border-teal-400 bg-teal-50/50',
          error && 'border-orange-300',
        )}
      >
        <Headphones className="mb-3 text-teal-400" size={36} />

        {fileName ? (
          <div className="flex items-center gap-3">
            <span className="font-bold text-slate-700">{fileName}</span>
            <button
              type="button"
              onClick={() => onFileSelect(null)}
              className="rounded-full bg-white p-1 text-slate-400 hover:text-orange-500"
              aria-label="Remove audio file"
            >
              <X size={16} />
            </button>
          </div>
        ) : (
          <>
            <p className="font-bold text-slate-600">Upload your podcast episode</p>
            <p className="mt-1 text-sm text-slate-400">MP3, WAV, or M4A</p>
          </>
        )}

        <ClayButton
          type="button"
          variant="secondary"
          size="sm"
          className="mt-4"
          onClick={() => inputRef.current?.click()}
        >
          <Upload size={16} />
          Choose File
        </ClayButton>

        <input
          ref={inputRef}
          type="file"
          accept="audio/*"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
      </div>

      {error && <p className="mt-1.5 text-sm font-medium text-orange-500">{error}</p>}
    </div>
  );
}

AudioUploadField.propTypes = {
  label: PropTypes.string,
  onFileSelect: PropTypes.func.isRequired,
  fileName: PropTypes.string,
  error: PropTypes.string,
};
