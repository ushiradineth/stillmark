import { ArrowLeft, ChevronLeft, ChevronRight, Hash } from 'lucide-react';
import { formatMonth, formatShortMonth, groupByMonth, itemCount } from '../gallery.ts';
import type { GalleryImage, GalleryTag, TagGroup, paginate } from '../gallery.ts';
import { routeHref } from '../route.ts';
import type { Route } from '../route.ts';
import { Photo, StarButton } from './Photo.tsx';

type Page<T> = ReturnType<typeof paginate<T>>;

type GalleryProps = {
  route: Route;
  tags: readonly GalleryTag[];
  stars: ReadonlySet<string>;
  onToggleStar: (id: string) => void;
  onOpenImage: (anchorId: string) => void;
} & (
  { kind: 'tags'; page: Page<TagGroup> } |
  { kind: 'timeline' | 'starred'; page: Page<GalleryImage> }
);

function ImageGrid({ images, route, tags, stars, scope = 'list', onToggleStar, onOpenImage }: {
  images: readonly GalleryImage[];
  route: Route;
  tags: readonly GalleryTag[];
  stars: ReadonlySet<string>;
  scope?: string;
  onToggleStar: (id: string) => void;
  onOpenImage: (anchorId: string) => void;
}) {
  return (
    <ul className="image-grid">
      {images.map((image) => {
        const primaryTag = route.view === 'tags' ? undefined : tags.find((tag) => tag.id === image.tagIds[0]);
        const href = routeHref({ ...route, imageId: image.id });
        return (
          <li className="image-card" key={image.id}>
            <a
              className="card-link"
              id={`photo:${scope}:${image.id}`}
              href={href}
              aria-label={`Open ${image.title}`}
              onClick={(event) => {
                if (!event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey) onOpenImage(event.currentTarget.id);
              }}
            >
              <div className="image-frame"><Photo image={image} thumbnail /></div>
              <div className="image-caption">
                <span>{image.title}</span>
                {primaryTag && <span className="caption-tag">{primaryTag.name}</span>}
              </div>
            </a>
            <StarButton image={image} starred={stars.has(image.id)} onToggle={onToggleStar} compact />
          </li>
        );
      })}
    </ul>
  );
}

function Pagination({ page, route, unit }: { page: Page<unknown>; route: Route; unit: 'image' | 'tag' }) {
  if (page.pageCount < 2) return null;
  const href = (number: number) => routeHref({ ...route, page: number, imageId: undefined });
  const numbers = page.pageCount <= 5
    ? Array.from({ length: page.pageCount }, (_, index) => index + 1)
    : [...new Set([1, page.page - 1, page.page, page.page + 1, page.pageCount])].filter((n) => n > 0 && n <= page.pageCount);

  return (
    <div className="pagination">
      <p>{page.start}–{page.end} of {itemCount(page.total, unit)}</p>
      <nav className="page-nav" aria-label={`${unit === 'image' ? 'Image' : 'Tag'} pages`}>
        {page.page === 1 ? (
          <button className="round-control" type="button" aria-label="Previous page" disabled><ChevronLeft size={16} aria-hidden="true" /></button>
        ) : (
          <a className="round-control" href={href(page.page - 1)} aria-label="Previous page"><ChevronLeft size={16} aria-hidden="true" /></a>
        )}
        {numbers.map((n, i) => (
          <span className="page-slot" key={n}>
            {n - (numbers[i - 1] ?? 0) > 1 && <span className="page-gap">…</span>}
            <a className="page-number" href={href(n)} aria-label={`Page ${n}`} aria-current={page.page === n ? 'page' : undefined}>{n}</a>
          </span>
        ))}
        {page.page === page.pageCount ? (
          <button className="round-control" type="button" aria-label="Next page" disabled><ChevronRight size={16} aria-hidden="true" /></button>
        ) : (
          <a className="round-control" href={href(page.page + 1)} aria-label="Next page"><ChevronRight size={16} aria-hidden="true" /></a>
        )}
      </nav>
    </div>
  );
}

export function Gallery(props: GalleryProps) {
  const { kind, page, route, tags, stars, onToggleStar, onOpenImage } = props;
  const grid = { route, tags, stars, onToggleStar, onOpenImage };
  if (page.total === 0) {
    return (
      <main className="gallery-main">
        <div className="empty-state">
          <h2>{kind === 'starred' ? 'No starred images yet' : kind === 'tags' ? 'No tags to show' : 'No images yet'}</h2>
          {kind === 'starred' && <p>Star an image to save it here.</p>}
          {kind !== 'timeline' && <a className="back-link" href={routeHref({ view: kind === 'tags' ? 'tags' : 'timeline', page: 1 })}>
            <ArrowLeft size={15} aria-hidden="true" />{kind === 'tags' ? 'All tags' : 'Back to Timeline'}
          </a>}
        </div>
      </main>
    );
  }

  if (kind === 'tags') {
    return (
      <main className="gallery-main tag-gallery">
        {page.items.map(({ tag, images }) => (
          <section className="tag-group" key={tag.id} aria-labelledby={`tag-${tag.id}`}>
            <div className="tag-meta">
              <h2 id={`tag-${tag.id}`}>
                <a href={routeHref({ view: 'tags', tagId: tag.id, page: 1 })}><Hash size={16} aria-hidden="true" />{tag.name}</a>
              </h2>
              <p>{itemCount(images.length, 'image')}</p>
              {tag.startedOn && <time className="index-label" dateTime={tag.startedOn}>Started {formatShortMonth(tag.startedOn)}</time>}
            </div>
            {images.length > 0 ? <ImageGrid {...grid} images={images} scope={tag.id} /> : <p className="muted">No images in this tag yet.</p>}
          </section>
        ))}
        <Pagination page={page} route={route} unit="tag" />
      </main>
    );
  }

  return (
    <main className={`gallery-main ${kind}-gallery`}>
      {kind === 'timeline' ? groupByMonth(page.items).map(({ month, images }) => (
        <section className="date-group" key={month} aria-labelledby={`month-${month}`}>
          <div className="section-header">
            <h2 id={`month-${month}`}>{formatMonth(`${month}-01`)}</h2>
            <span className="index-label">{itemCount(images.length, 'image')}</span>
          </div>
          <ImageGrid {...grid} images={images} />
        </section>
      )) : <ImageGrid {...grid} images={page.items} />}
      <Pagination page={page} route={route} unit="image" />
    </main>
  );
}
