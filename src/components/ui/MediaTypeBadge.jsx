import PropTypes from 'prop-types';
import { BookOpen, Headphones, Palette } from 'lucide-react';
import VibrantBadge from './VibrantBadge';

const MEDIA_TYPE_CONFIG = {
  story: { variant: 'fuchsia', icon: BookOpen, label: 'Story' },
  art: { variant: 'orange', icon: Palette, label: 'Art' },
  podcast: { variant: 'teal', icon: Headphones, label: 'Podcast' },
};

export default function MediaTypeBadge({ mediaType, className }) {
  const config = MEDIA_TYPE_CONFIG[mediaType] ?? MEDIA_TYPE_CONFIG.art;

  return (
    <VibrantBadge
      label={config.label}
      icon={config.icon}
      variant={config.variant}
      className={className}
    />
  );
}

MediaTypeBadge.propTypes = {
  mediaType: PropTypes.oneOf(['story', 'art', 'podcast']).isRequired,
  className: PropTypes.string,
};
