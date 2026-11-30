export type View = 'timeline' | 'tags' | 'starred';

export type Route = ({ view: 'timeline' | 'starred' } | { view: 'tags'; tagId?: string }) & {
  page: number;
  imageId?: string;
};

export function parseRoute(hash: string): Route {
  const [path = '', query] = hash.replace(/^#/, '').split('?');
  const [, view, tagId] = path.split('/');
  const params = new URLSearchParams(query);
  const page = Number(params.get('page'));
  const position = { page: Number.isSafeInteger(page) && page >= 1 ? page : 1, imageId: params.get('image') || undefined };
  if (view === 'tags') return { view, ...position, ...(tagId && /^[\w-]+$/.test(tagId) ? { tagId } : {}) };
  return { view: view === 'starred' ? view : 'timeline', ...position };
}

export function routeHref(route: Route) {
  const { view, page, imageId } = route;
  const path = view === 'tags' && route.tagId ? `/tags/${route.tagId}` : `/${view}`;
  const params = new URLSearchParams();
  if (page > 1) params.set('page', String(page));
  if (imageId) params.set('image', imageId);
  return `#${path}${params.size ? `?${params}` : ''}`;
}
