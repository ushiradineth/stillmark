import { useId, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { ArrowLeft, ArrowRight, FileText, Hash, Search } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { itemCount, normalizeSearch, searchGallery, timelinePage } from '../gallery.ts';
import type { GalleryImage, TagGroup } from '../gallery.ts';
import { routeHref } from '../route.ts';
import type { Route } from '../route.ts';
import { views } from './Header.tsx';
import { Modal } from './Modal.tsx';
import { Photo } from './Photo.tsx';

type Option = {
  id: string;
  label: string;
  hint: string;
  action: Route | 'jump';
} & ({ image: GalleryImage } | { icon: LucideIcon });

interface ResultGroup {
  label: string;
  options: Option[];
}

const viewOptions: Option[] = views.map(({ id, label, icon, hint }) => ({
  id, label, icon, hint, action: { view: id, page: 1 },
}));

function pageOption(route: Route, page: number, label: string, icon: LucideIcon): Option {
  return { id: `page-${page}`, label, icon, hint: `Page ${page}`, action: { ...route, page } };
}

export function CommandPalette({ images, tags, route, pageCount, onClose }: {
  images: readonly GalleryImage[];
  tags: readonly TagGroup[];
  route: Route;
  pageCount: number;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsId = useId();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [jumping, setJumping] = useState(false);
  const term = normalizeSearch(query);
  const pageOptions: Option[] = pageCount > 1 ? [
    { id: 'jump', label: 'Jump to page', icon: FileText, hint: 'Type a page number', action: 'jump' },
    ...(route.page > 1 ? [pageOption(route, route.page - 1, 'Previous page', ArrowLeft)] : []),
    ...(route.page < pageCount ? [pageOption(route, route.page + 1, 'Next page', ArrowRight)] : []),
  ] : [];
  const page = /^\d+$/.test(term) ? Number(term) : 0;
  const numberOptions = pageCount > 1 && page >= 1 && page <= pageCount ? [pageOption(route, page, `Go to page ${page}`, FileText)] : [];
  let groups: ResultGroup[];

  if (jumping) {
    groups = [{ label: 'Pages', options: numberOptions }];
  } else if (!term) {
    groups = [{ label: 'Go to', options: viewOptions }, { label: 'Pages', options: pageOptions }];
  } else {
    const results = searchGallery(term, images, tags);
    const matches = (option: Option) => normalizeSearch(`${option.label} ${option.hint}`).includes(term);
    groups = [
      { label: 'Images', options: results.images.map((image) => ({
        id: image.id, image, label: image.title, hint: 'Image',
        action: { view: 'timeline', page: timelinePage(images.indexOf(image)), imageId: image.id },
      })) },
      { label: 'Tags', options: results.tags.map(({ tag, images }) => ({
        id: tag.id, label: tag.name, icon: Hash, hint: itemCount(images.length, 'image'),
        action: { view: 'tags', tagId: tag.id, page: 1 },
      })) },
      { label: 'Go to', options: viewOptions.filter(matches) },
      { label: 'Pages', options: numberOptions.length ? numberOptions : pageOptions.filter(matches) },
    ];
  }

  const options = groups.flatMap((group) => group.options);
  const optionId = (index: number) => `${resultsId}-${index}`;

  function choose(option: Option) {
    if (option.action === 'jump') {
      setJumping(true);
      setQuery('');
      setActive(0);
      inputRef.current?.focus();
      return;
    }
    dialogRef.current?.close();
    window.location.assign(routeHref(option.action));
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing || !options.length) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      const next = (active + step + options.length) % options.length;
      setActive(next);
      document.getElementById(optionId(next))?.scrollIntoView({ block: 'nearest' });
    } else if (event.key === 'Enter') {
      const option = options[active];
      if (option) choose(option);
    }
  }

  return (
    <Modal className="command-panel" label="Command palette" dialogRef={dialogRef} onClose={onClose}>
      <div className="command-field">
        <Search size={20} aria-hidden="true" />
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-label={jumping ? 'Page number' : 'Search images, tags, or commands'}
          aria-autocomplete="list"
          aria-expanded="true"
          aria-controls={resultsId}
          aria-activedescendant={options[active] ? optionId(active) : undefined}
          autoComplete="off"
          inputMode={jumping ? 'numeric' : 'search'}
          placeholder={jumping ? 'Type a page number…' : 'Search images, tags, or commands…'}
          value={query}
          onChange={(event) => { setQuery(event.target.value); setActive(0); }}
          onKeyDown={onKeyDown}
        />
        <button className="command-dismiss" type="button" onClick={() => dialogRef.current?.close()} aria-label="Close command palette"><kbd>Esc</kbd></button>
      </div>
      <div className="command-results" id={resultsId} role="listbox" aria-label="Search results">
        {groups.filter(({ options }) => options.length > 0).map(({ label, options: rows }) => (
          <div role="group" aria-label={label} key={label}>
            <p className="index-label command-group-label" aria-hidden="true">{label}</p>
            {rows.map((option) => {
              const index = options.indexOf(option);
              return (
                <button
                  className="command-option"
                  key={option.id}
                  id={optionId(index)}
                  type="button"
                  role="option"
                  aria-selected={index === active}
                  tabIndex={-1}
                  onPointerMove={() => setActive(index)}
                  onClick={() => choose(option)}
                >
                  {'image' in option ? <span className="command-thumbnail"><Photo image={option.image} thumbnail decorative /></span> : <option.icon size={16} aria-hidden="true" />}
                  <span className="command-name">{option.label}</span>
                  <span className="command-hint">{option.hint}</span>
                  {index === active && <kbd aria-hidden="true">↵</kbd>}
                </button>
              );
            })}
          </div>
        ))}
      </div>
      {!options.length && <output className="command-empty">{jumping ? `Enter a page from 1 to ${pageCount}.` : 'No matching images, tags, or commands.'}</output>}
      <div className="command-footer" aria-hidden="true">
        <span><kbd>↑</kbd><kbd>↓</kbd> Move</span><span><kbd>↵</kbd> Open</span>
      </div>
    </Modal>
  );
}
