import { useState } from 'react';
import { ImageOff, Star } from 'lucide-react';
import { site } from '../config.ts';
import { assetUrl } from '../gallery.ts';
import type { GalleryImage } from '../gallery.ts';

export function Photo({ image, thumbnail = false, eager = false, decorative = false }: {
  image: GalleryImage;
  thumbnail?: boolean;
  eager?: boolean;
  decorative?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) return (
    <span className="photo-fallback" aria-hidden={decorative}>
      <ImageOff size={20} aria-hidden="true" />
      {!decorative && <span>Image unavailable</span>}
    </span>
  );

  return (
    <img
      className="photo"
      src={assetUrl(thumbnail ? image.thumbnailKey ?? image.objectKey : image.objectKey, site.imageBaseUrl)}
      alt={decorative ? '' : image.alt}
      width={image.width}
      height={image.height}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}

export function StarButton({ image, starred, onToggle, compact = false }: {
  image: GalleryImage;
  starred: boolean;
  onToggle: (id: string) => void;
  compact?: boolean;
}) {
  const action = starred ? 'Unstar' : 'Star';
  return (
    <button
      className={`star-button${compact ? ' star-button--compact' : ''}`}
      type="button"
      aria-label={`Star ${image.title}`}
      aria-pressed={starred}
      title={compact ? `${action} ${image.title}` : undefined}
      onClick={() => onToggle(image.id)}
    >
      <Star size={16} fill={starred ? 'currentColor' : 'none'} aria-hidden="true" />
      {!compact && (starred ? 'Starred' : 'Star image')}
    </button>
  );
}
