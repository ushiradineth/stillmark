import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Maximize2, X } from 'lucide-react';
import { formatDate } from '../gallery.ts';
import type { GalleryImage, GalleryTag } from '../gallery.ts';
import { routeHref } from '../route.ts';
import { Modal } from './Modal.tsx';
import { Photo, StarButton } from './Photo.tsx';

export interface ViewerNavigation {
  backHref: string;
  backLabel: string;
  previousHref?: string;
  nextHref?: string;
  index: number;
  total: number;
}

export function ViewerControls({ backHref, backLabel, previousHref, nextHref, index, total }: ViewerNavigation) {
  return (
    <div className="viewer-controls">
      <a className="back-link" href={backHref}><ArrowLeft size={16} aria-hidden="true" /> Back to {backLabel}</a>
      <nav className="viewer-step" aria-label="Image navigation">
        {previousHref ? (
          <a className="round-control" aria-label="Previous image" href={previousHref}><ArrowLeft size={16} aria-hidden="true" /></a>
        ) : (
          <button className="round-control" type="button" aria-label="Previous image" disabled><ArrowLeft size={16} aria-hidden="true" /></button>
        )}
        <span className="viewer-index" aria-live="polite">{index + 1} / {total}</span>
        {nextHref ? (
          <a className="round-control" aria-label="Next image" href={nextHref}><ArrowRight size={16} aria-hidden="true" /></a>
        ) : (
          <button className="round-control" type="button" aria-label="Next image" disabled><ArrowRight size={16} aria-hidden="true" /></button>
        )}
      </nav>
    </div>
  );
}

export function Viewer({ image, tags, starred, navigation, onToggleStar }: {
  image: GalleryImage;
  tags: readonly GalleryTag[];
  starred: boolean;
  navigation: ViewerNavigation;
  onToggleStar: (id: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { backHref, previousHref, nextHref } = navigation;

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.isComposing || document.querySelector('dialog[open]')) return;
      const href = event.key === 'ArrowLeft' ? previousHref : event.key === 'ArrowRight' ? nextHref : event.key === 'Escape' ? backHref : undefined;
      if (!href) return;
      event.preventDefault();
      window.location.assign(href);
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [backHref, previousHref, nextHref]);

  return (
    <main className="viewer">
      <div className="viewer-stage">
        <Photo key={image.id} image={image} eager />
        <button className="round-control expand-image" type="button" aria-label="Expand image" title="Expand image" aria-haspopup="dialog" onClick={() => setExpanded(true)}>
          <Maximize2 size={16} aria-hidden="true" />
        </button>
      </div>
      <aside className="viewer-details" aria-label="Image details">
        <div className="viewer-credit">
          <span className="index-label">Photograph by</span>
          <p>{image.source.photographer ?? 'Uncredited'}</p>
        </div>
        <StarButton image={image} starred={starred} onToggle={onToggleStar} />
        <dl className="metadata">
          <div>
            <dt className="index-label">Source</dt>
            <dd><a className="source-link" href={image.source.url} target="_blank" rel="noreferrer">
              {image.source.name === 'Wonder' ? 'View reference on Wonder' : `View original on ${image.source.name}`}
              <ArrowUpRight size={14} aria-hidden="true" />
            </a></dd>
          </div>
          {tags.length > 0 && <div>
            <dt className="index-label">Tags</dt>
            <dd className="viewer-tags">{tags.map((tag) => (
              <a key={tag.id} href={routeHref({ view: 'tags', tagId: tag.id, page: 1 })}>{tag.name}</a>
            ))}</dd>
          </div>}
          <div>
            <dt className="index-label">Added</dt>
            <dd className="muted"><time dateTime={image.addedOn}>{formatDate(image.addedOn)}</time></dd>
          </div>
        </dl>
      </aside>
      {expanded && <Modal dialogRef={dialogRef} label={`${image.title}, expanded image`} className="image-modal" onClose={() => setExpanded(false)}>
        <Photo key={image.id} image={image} eager />
        <button className="round-control image-modal-close" type="button" aria-label="Close expanded image" onClick={() => dialogRef.current?.close()}>
          <X size={20} aria-hidden="true" />
        </button>
      </Modal>}
    </main>
  );
}
