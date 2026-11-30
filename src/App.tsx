import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ArrowLeft } from 'lucide-react';
import { CommandPalette } from './components/CommandPalette.tsx';
import { Gallery } from './components/Gallery.tsx';
import { Header, views } from './components/Header.tsx';
import { Viewer, ViewerControls } from './components/Viewer.tsx';
import { site } from './config.ts';
import { images, tags } from './content/gallery.ts';
import { groupByTag, IMAGES_PER_PAGE, itemCount, orderByDate, paginate, TAGS_PER_PAGE, timelinePage } from './gallery.ts';
import { parseStars, readPreference, STARS_KEY, THEME_KEY, toggleStar, writePreference } from './preferences.ts';
import type { Theme } from './preferences.ts';
import { parseRoute, routeHref } from './route.ts';

const ordered = orderByDate(images);
const tagGroups = groupByTag(tags, ordered);
const viewCopy = {
  timeline: { title: site.archiveTitle, description: 'Browse the collection by when images were added.' },
  tags: { title: 'Tags', description: 'An image can appear under more than one tag.' },
  starred: { title: 'Starred', description: 'Your stars are saved in this browser.' },
};

function subscribeToHash(callback: () => void) {
  window.addEventListener('hashchange', callback);
  return () => window.removeEventListener('hashchange', callback);
}

const getHash = () => window.location.hash;

export function App() {
  const hash = useSyncExternalStore(subscribeToHash, getHash);
  const route = parseRoute(hash);
  const [theme, setTheme] = useState<Theme>(() => readPreference(THEME_KEY) === 'light' ? 'light' : 'dark');
  const [stars, setStars] = useState(() => parseStars(readPreference(STARS_KEY)));
  const [searchOpen, setSearchOpen] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const returnPoint = useRef<{ href: string; scroll: number; anchorId: string }>(null);
  const wasViewing = useRef(false);
  const storageWritable = useRef(true);
  const tagId = route.view === 'tags' ? route.tagId : undefined;
  const starred = ordered.filter((image) => stars.has(image.id));
  const imageIndex = ordered.findIndex(({ id }) => id === route.imageId);
  const image = ordered[imageIndex];
  const gallery = route.view === 'tags' ? {
    kind: route.view,
    page: paginate(tagId ? tagGroups.filter(({ tag }) => tag.id === tagId) : tagGroups, route.page, TAGS_PER_PAGE),
  } : {
    kind: route.view,
    page: route.view === 'timeline'
      ? paginate(ordered, image ? timelinePage(imageIndex) : route.page, IMAGES_PER_PAGE)
      : paginate(starred, 1, Math.max(starred.length, 1)),
  };
  const listRoute = { ...route, page: gallery.page.page, imageId: undefined };
  const copy = viewCopy[route.view];
  const pageImages = gallery.kind === 'tags'
    ? [...new Map(gallery.page.items.flatMap((group) => group.images.map((item) => [item.id, item] as const))).values()]
    : gallery.page.items;
  const sequence = image && !pageImages.some(({ id }) => id === image.id) ? [image] : pageImages;
  const index = sequence.findIndex(({ id }) => id === image?.id);
  const adjacentHref = (offset: number) => {
    if (route.view === 'timeline' && image && ordered.length > 1) {
      const nextIndex = (imageIndex + offset + ordered.length) % ordered.length;
      return routeHref({ view: 'timeline', page: timelinePage(nextIndex), imageId: ordered[nextIndex]?.id });
    }
    if (sequence.length < 2 || index < 0) return undefined;
    const adjacent = sequence.at((index + offset + sequence.length) % sequence.length);
    return adjacent ? routeHref({ ...listRoute, imageId: adjacent.id }) : undefined;
  };
  const navigation = {
    backHref: routeHref(listRoute),
    backLabel: views.find(({ id }) => id === route.view)?.label ?? 'Timeline',
    previousHref: adjacentHref(-1),
    nextHref: adjacentHref(1),
    index,
    total: sequence.length,
  };
  const { backHref } = navigation;
  const viewing = Boolean(image);

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    writePreference(THEME_KEY, theme);
  }, [theme]);

  useEffect(() => {
    function onStorage(event: StorageEvent) {
      if (event.key === STARS_KEY || event.key === null) setStars(parseStars(readPreference(STARS_KEY)));
    }
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  useLayoutEffect(() => {
    const leavingViewer = wasViewing.current && !viewing;
    const enteringViewer = !wasViewing.current && viewing;
    wasViewing.current = viewing;
    if (leavingViewer) {
      const point = returnPoint.current;
      returnPoint.current = null;
      const anchor = point?.href === backHref ? document.getElementById(point.anchorId) : null;
      if (anchor && point) {
        anchor.focus({ preventScroll: true });
        window.scrollTo(0, point.scroll);
        return;
      }
    }
    if (enteringViewer || leavingViewer) headingRef.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [hash, viewing, backHref]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k' && !document.querySelector('dialog[open]')) {
        event.preventDefault();
        setSearchOpen(true);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  function onToggleStar(id: string) {
    const latest = readPreference(STARS_KEY);
    const next = toggleStar(storageWritable.current && latest !== null ? parseStars(latest) : stars, id);
    storageWritable.current = writePreference(STARS_KEY, JSON.stringify([...next]));
    setStars(next);
    if (route.view === 'starred' && image?.id === id && !next.has(id)) {
      window.location.assign(navigation.nextHref ?? backHref);
    }
  }

  return (
    <>
      <Header title={image?.title ?? copy.title} headingRef={headingRef} view={route.view} theme={theme} onThemeChange={setTheme} onSearch={() => setSearchOpen(true)}>
        {image ? <ViewerControls {...navigation} /> : <div className="description-row">
          {tagId ? <a className="back-link" href={routeHref({ view: 'tags', page: 1 })}>
            <ArrowLeft size={15} aria-hidden="true" /> All tags
          </a> : <p>{copy.description}</p>}
          <span className="index-label">{itemCount(gallery.page.total, route.view === 'tags' ? 'tag' : 'image')}</span>
        </div>}
      </Header>
      {image ? <Viewer
        image={image}
        tags={tags.filter(({ id }) => image.tagIds.includes(id))}
        starred={stars.has(image.id)}
        navigation={navigation}
        onToggleStar={onToggleStar}
      /> : <Gallery
        {...gallery}
        route={listRoute}
        tags={tags}
        stars={stars}
        onToggleStar={onToggleStar}
        onOpenImage={(anchorId) => { returnPoint.current = { href: backHref, scroll: window.scrollY, anchorId }; }}
      />}
      {searchOpen && <CommandPalette images={ordered} tags={tagGroups} route={listRoute} pageCount={gallery.page.pageCount} onClose={() => setSearchOpen(false)} />}
    </>
  );
}
