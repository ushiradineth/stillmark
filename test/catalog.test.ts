import assert from 'node:assert/strict';
import { test } from 'node:test';
import { images, tags } from '../src/content/gallery.ts';

const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function assertDate(value: string, label: string) {
  assert.match(value, /^\d{4}-\d{2}-\d{2}$/, label);
  assert.equal(new Date(value).toISOString().slice(0, 10), value, label);
}

test('gallery IDs are valid, unique, and stable across the two browsing paths', () => {
  const tagIds = new Set(tags.map(({ id }) => id));
  assert.equal(tagIds.size, tags.length, 'Duplicate tag ID');
  assert.equal(new Set(images.map(({ id }) => id)).size, images.length, 'Duplicate image ID');
  for (const tag of tags) assert.match(tag.id, slug);
  for (const image of images) {
    assert.match(image.id, slug);
    assert.equal(new Set(image.tagIds).size, image.tagIds.length, `Duplicate tag on ${image.id}`);
    for (const id of image.tagIds) assert.ok(tagIds.has(id), `Unknown tag ${id} on ${image.id}`);
  }
});

test('the catalog uses calendar dates and public source links', () => {
  for (const tag of tags) if (tag.startedOn) assertDate(tag.startedOn, tag.id);
  for (const image of images) {
    assertDate(image.addedOn, image.id);
    assert.ok(image.alt.trim(), `Missing alt text for ${image.id}`);
    assert.ok(image.width > 0 && image.height > 0, `Missing dimensions for ${image.id}`);
    const { protocol, username, password } = new URL(image.source.url);
    assert.equal(protocol, 'https:', `Non-HTTPS source on ${image.id}`);
    assert.ok(!username && !password, `Credentials in source URL on ${image.id}`);
    for (const key of [image.objectKey, image.thumbnailKey]) {
      if (!key) continue;
      assert.ok(key.split('/').every((part) => part && part !== '.' && part !== '..'), `Invalid object key ${key}`);
    }
  }
});
