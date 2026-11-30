import { useEffect, useLayoutEffect, useState, useSyncExternalStore } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Gallery } from './components/Gallery.tsx';
import { Header, views } from './components/Header.tsx';
import { Viewer, ViewerControls } from './components/Viewer.tsx';
import { site } from './config.ts';
import { images, tags } from './content/gallery.ts';
import { groupByTag, IMAGES_PER_PAGE, itemCount, orderByDate, paginate, TAGS_PER_PAGE } from './gallery.ts';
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
  const tagId = route.view === 'tags' ? route.tagId : undefined;
  const starred = ordered.filter((image) => stars.has(image.id));
  const gallery = route.view === 'tags' ? {
    kind: route.view,
    page: paginate(tagId ? tagGroups.filter(({ tag }) => tag.id === tagId) : tagGroups, route.page, TAGS_PER_PAGE),
  } : {
    kind: route.view,
    page: route.view === 'timeline'
      ? paginate(ordered, route.page, IMAGES_PER_PAGE)
      : paginate(starred, 1, Math.max(starred.length, 1)),
  };
  const listRoute = { ...route, page: gallery.page.page, imageId: undefined };
  const copy = viewCopy[route.view];
  const image = route.imageId ? ordered.find(({ id }) => id === route.imageId) : undefined;
  const pageImages = gallery.kind === 'tags'
    ? [...new Map(gallery.page.items.flatMap((group) => group.images.map((item) => [item.id, item] as const))).values()]
    : gallery.page.items;
  const sequence = image && !pageImages.some(({ id }) => id === image.id) ? [image] : pageImages;
  const index = sequence.findIndex(({ id }) => id === image?.id);
  const adjacentHref = (offset: number) => {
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

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    writePreference(THEME_KEY, theme);
  }, [theme]);

  useEffect(() => writePreference(STARS_KEY, JSON.stringify([...stars])), [stars]);
  useLayoutEffect(() => window.scrollTo(0, 0), [hash]);

  function onToggleStar(id: string) {
    setStars((previous) => toggleStar(previous, id));
  }

  return (
    <>
      <Header title={image?.title ?? copy.title} view={route.view} theme={theme} onThemeChange={setTheme}>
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
      /> : <Gallery {...gallery} route={listRoute} tags={tags} stars={stars} onToggleStar={onToggleStar} />}
    </>
  );
}
