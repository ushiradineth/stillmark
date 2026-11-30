import assert from 'node:assert/strict';
import { test } from 'node:test';
import { assetUrl, formatDate, groupByMonth, groupByTag, orderByDate, paginate, searchGallery } from '../src/gallery.ts';
import type { GalleryImage, GalleryTag } from '../src/gallery.ts';
import { parseStars, toggleStar } from '../src/preferences.ts';
import { parseRoute, routeHref } from '../src/route.ts';
import type { Route } from '../src/route.ts';

const tags: GalleryTag[] = [{ id: 'concrete', name: 'Concrete', startedOn: '2025-11-01' }, { id: 'design', name: 'Design' }];
const image = (id: string, title: string, addedOn: string, tagIds: string[]): GalleryImage => ({
  id, title, addedOn, tagIds, alt: title, width: 1200, height: 800, objectKey: `photos/${id}.webp`,
  source: { url: 'https://example.com/photo', name: 'Example' },
});
const older = image('tower', 'Concrete Tower', '2025-12-31', ['concrete']);
const newer = image('stairs', 'Café Stairs', '2026-01-01', ['design', 'concrete']);
const ordered = orderByDate([older, newer]);

test('time ordering groups by the date added, independent of tags and time zone', () => {
  assert.deepEqual(groupByMonth(ordered), [{ month: '2026-01', images: [newer] }, { month: '2025-12', images: [older] }]);
  assert.equal(formatDate(newer.addedOn), '1 January 2026');
});

test('the same image can be in both tag groups without duplicating the timeline', () => {
  assert.deepEqual(groupByTag(tags, ordered), [{ tag: tags[0], images: [newer, older] }, { tag: tags[1], images: [newer] }]);
  assert.equal(ordered.length, 2);
});

test('page ranges use the actual item count and clamp out-of-bounds pages', () => {
  assert.deepEqual(paginate([1, 2, 3, 4, 5], 9, 2), { items: [5], page: 3, pageCount: 3, start: 5, end: 5, total: 5 });
  assert.deepEqual(paginate([], -1, 8), { items: [], page: 1, pageCount: 1, start: 0, end: 0, total: 0 });
});

test('search prioritizes direct titles over tag matches and ignores accents', () => {
  const groups = groupByTag(tags, ordered);
  assert.deepEqual(searchGallery(' concrete ', ordered, groups), { images: [older, newer], tags: [groups[0]] });
  assert.deepEqual(searchGallery('cafe', ordered, groups).images, [newer]);
  assert.deepEqual(searchGallery('unmatched', ordered, groups), { images: [], tags: [] });
});

test('stars serialize as image IDs and tolerate corrupted storage', () => {
  const existing = parseStars('["tower","tower",12]');
  const next = toggleStar(existing, 'stairs');
  assert.deepEqual([...existing], ['tower']);
  assert.deepEqual([...parseStars(JSON.stringify([...toggleStar(next, 'tower')]))], ['stairs']);
  assert.equal(parseStars('{bad').size, 0);
});

test('view, page, selected tag, and viewer image survive static-host deep links', () => {
  const route: Route = { view: 'tags', tagId: 'light-and-shadow', page: 3, imageId: 'stairs' };
  assert.deepEqual(parseRoute(routeHref(route)), route);
  assert.equal(parseRoute('#/timeline?page=-9').page, 1);
  assert.equal(parseRoute('#/something-else').view, 'timeline');
});

test('asset keys work on subpath deployments and R2 custom domains', () => {
  assert.equal(assetUrl('photos/a study.webp', './'), './photos/a%20study.webp');
  assert.equal(assetUrl('photos/a study.webp', 'https://media.example.com/'), 'https://media.example.com/photos/a%20study.webp');
});
