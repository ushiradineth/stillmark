export interface GalleryTag {
  id: string;
  name: string;
  startedOn?: string;
}

export interface GalleryImage {
  id: string;
  title: string;
  alt: string;
  addedOn: string;
  tagIds: readonly string[];
  objectKey: string;
  thumbnailKey?: string;
  width: number;
  height: number;
  source: { url: string; name: string; photographer?: string };
}

export const IMAGES_PER_PAGE = 8;
export const TAGS_PER_PAGE = 3;
export const timelinePage = (imageIndex: number) => Math.floor(imageIndex / IMAGES_PER_PAGE) + 1;

const monthFormat = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric', timeZone: 'UTC' });
const shortMonthFormat = new Intl.DateTimeFormat('en', { month: 'short', year: 'numeric', timeZone: 'UTC' });
const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export const formatMonth = (date: string) => monthFormat.format(new Date(date));
export const formatShortMonth = (date: string) => shortMonthFormat.format(new Date(date));
export const formatDate = (date: string) => dateFormat.format(new Date(date));

export function orderByDate(images: readonly GalleryImage[]) {
  return images.toSorted((a, b) => b.addedOn.localeCompare(a.addedOn));
}

export function groupByMonth(orderedImages: readonly GalleryImage[]) {
  const groups = new Map<string, GalleryImage[]>();
  for (const image of orderedImages) {
    const month = image.addedOn.slice(0, 7);
    const group = groups.get(month);
    if (group) group.push(image);
    else groups.set(month, [image]);
  }
  return Array.from(groups, ([month, images]) => ({ month, images }));
}

export interface TagGroup {
  tag: GalleryTag;
  images: readonly GalleryImage[];
}

export function groupByTag(tags: readonly GalleryTag[], orderedImages: readonly GalleryImage[]): TagGroup[] {
  const groups = new Map(tags.map((tag) => [tag.id, { tag, images: [] as GalleryImage[] }]));
  for (const image of orderedImages) {
    for (const id of image.tagIds) groups.get(id)?.images.push(image);
  }
  return Array.from(groups.values());
}

export function paginate<T>(items: readonly T[], requestedPage: number, pageSize: number) {
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const page = Math.min(pageCount, Math.max(1, requestedPage));
  const offset = (page - 1) * pageSize;
  const end = Math.min(items.length, offset + pageSize);
  return { items: items.slice(offset, end), page, pageCount, start: items.length ? offset + 1 : 0, end, total: items.length };
}

export const itemCount = (n: number, unit: 'image' | 'tag') => `${n} ${unit}${n === 1 ? '' : 's'}`;

export function normalizeSearch(value: string) {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
}

export function searchGallery(query: string, images: readonly GalleryImage[], groups: readonly TagGroup[]) {
  const term = normalizeSearch(query);
  const matchedTags = groups.filter(({ tag }) => normalizeSearch(tag.name).includes(term));
  const tagIds = new Set(matchedTags.map(({ tag }) => tag.id));
  const direct: GalleryImage[] = [];
  const related: GalleryImage[] = [];
  for (const image of images) {
    if (normalizeSearch(image.title).includes(term)) direct.push(image);
    else if (image.tagIds.some((id) => tagIds.has(id)) || normalizeSearch(image.source.photographer ?? '').includes(term)) related.push(image);
  }
  return { images: [...direct, ...related], tags: matchedTags };
}

export function assetUrl(objectKey: string, base: string) {
  const path = objectKey.split('/').map(encodeURIComponent).join('/');
  return `${base.replace(/\/+$/, '')}/${path}`;
}
