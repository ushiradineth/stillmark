import type { GalleryImage, GalleryTag } from '../gallery.ts';

export const tags: readonly GalleryTag[] = [
  { id: 'architecture', name: 'Architecture', startedOn: '2026-11-01' },
  { id: 'concrete', name: 'Concrete', startedOn: '2026-10-01' },
  { id: 'light-shadow', name: 'Light & Shadow' },
  { id: 'facades', name: 'Facades' },
  { id: 'colonnades', name: 'Colonnades' },
  { id: 'courtyards', name: 'Courtyards' },
  { id: 'infrastructure', name: 'Infrastructure' },
  { id: 'interiors', name: 'Interiors' },
  { id: 'waters-edge', name: 'Water’s Edge' },
];

function photo(image: Omit<GalleryImage, 'objectKey' | 'thumbnailKey'>): GalleryImage {
  return {
    ...image,
    objectKey: `photos/${image.id}.webp`,
    thumbnailKey: `photos/${image.id}-thumb.webp`,
  };
}

function wonder(file: string): GalleryImage['source'] {
  return { url: `https://cdn.wonder.so/images/01a22914-68d6-793f-a38d-ae004b721dfe/${file}.jpg`, name: 'Wonder' };
}

function commons(file: string, photographer: string): GalleryImage['source'] {
  return { url: `https://commons.wikimedia.org/wiki/File:${file}`, name: 'Wikimedia Commons', photographer };
}

export const images: readonly GalleryImage[] = [
  photo({
    id: 'curved-stair', title: 'Curved Stair', addedOn: '2026-11-18', tagIds: ['concrete'],
    alt: 'A pale staircase curves behind a concrete column, traced by a reddish handrail.',
    width: 1500, height: 1153,
    source: wonder('c0060db15ff9ad614a3963e116cf9279f3bc59c3a126ae4d289fd22eea3a0d0d'),
  }),
  photo({
    id: 'palm-courtyard', title: 'Palm Courtyard', addedOn: '2026-11-14', tagIds: ['architecture'],
    alt: 'Palm fronds sweep across a sunlit building with white window frames and a deep overhang.',
    width: 780, height: 1176,
    source: wonder('10fd5cf0a2b31995a16967bb9b2cb1e9f5f0bd313585cdb47703787b6f4877b2'),
  }),
  photo({
    id: 'glass-lobby', title: 'Glass Lobby', addedOn: '2026-11-09', tagIds: ['architecture'],
    alt: 'A tall, dim lobby opens to a wall of glass doors with sunlit trees beyond.',
    width: 780, height: 1125,
    source: wonder('f0ec20613f91bc30f1c5fc6645e02dd9fa593340ab6d88d3fb9e9de88b2d8492'),
  }),
  photo({
    id: 'pier-in-fog', title: 'Pier in Fog', addedOn: '2026-11-03', tagIds: ['light-shadow'],
    alt: 'A low pier and dark rocky edge border still gray water in dense fog.',
    width: 780, height: 439,
    source: wonder('2e364c09fb69eb5baa8873dc51187f93fba69ef353f9bf6d5fb1ea9e2b6fcc79'),
  }),
  photo({
    id: 'chateau-la-coste', title: 'Chateau La Coste', addedOn: '2026-10-27', tagIds: ['concrete'],
    alt: 'Pale vertical walls frame a narrow walkway leading to a slim opening of blue sky.',
    width: 780, height: 1384,
    source: wonder('cee2c18dffc8adcc24648283b1954c00899538ef8fd6925bc454745bcd03256a'),
  }),
  photo({
    id: 'shadows-on-concrete', title: 'Shadows on Concrete', addedOn: '2026-10-21',
    tagIds: ['light-shadow', 'concrete'],
    alt: 'Dappled leaf shadows fall across a grid of pale concrete panels beside warm-toned brick.',
    width: 780, height: 517,
    source: wonder('af41f53f3659470c1de940592498d44cc92c61223ff0805e5b17258ce28566aa'),
  }),
  photo({
    id: 'rowley-way', title: 'Rowley Way', addedOn: '2026-10-13', tagIds: ['architecture'],
    alt: 'A concrete stair rises from a tiled landing between bare walls in black and white.',
    width: 780, height: 1389,
    source: wonder('835846b73eae738e4523c69e31cc6325a5a6a92fdc59907facb89f608fb2ca74'),
  }),
  photo({
    id: 'rocky-shoreline', title: 'Rocky Shoreline', addedOn: '2026-10-06', tagIds: ['light-shadow'],
    alt: 'A lone figure stands on a sloping pebble beach under bare branches and a misty sky.',
    width: 780, height: 585,
    source: wonder('e1b8d4ae8f693760909dbc7f5cde83d7fb457397af621dd137e0f627f1245e2c'),
  }),
  photo({
    id: 'facade-in-monochrome', title: 'Facade in Monochrome', addedOn: '2026-09-28', tagIds: ['facades'],
    alt: 'A symmetrical concrete tower rises against a black sky, seen from directly below.',
    width: 1200, height: 1500,
    source: commons('Black_and_white_facade_(Unsplash).jpg', 'Osman Rana'),
  }),
  photo({
    id: 'level-d1', title: 'Level D1', addedOn: '2026-09-21', tagIds: ['interiors'],
    alt: 'Broad gray steps climb alongside a diagonal rail and a grid of concrete wall panels.',
    width: 1280, height: 853,
    source: commons('Level_D1_Concrete_Staircase_(Unsplash).jpg', 'Tobias van Schneider'),
  }),
  photo({
    id: 'saint-paul-colonnade', title: 'Saint Paul Colonnade', addedOn: '2026-09-14', tagIds: ['colonnades'],
    alt: 'Stone columns and a carved portico seen from below against a blue sky.',
    width: 1280, height: 851,
    source: commons('Colonnade_and_sky_of_Saint_Paul_(Rome).JPG', 'Livioandronico2013'),
  }),
  photo({
    id: 'dead-river-bridge', title: 'Dead River Bridge', addedOn: '2026-09-07', tagIds: ['infrastructure', 'waters-edge'],
    alt: 'A steel truss bridge crosses dark water in a densely wooded valley.',
    width: 1280, height: 903,
    source: commons('Steel_Bridge_over_the_Dead_River.jpg', 'Imzadi1979'),
  }),
  photo({
    id: 'curved-glass-stairwell', title: 'Curved Glass Stairwell', addedOn: '2026-08-28', tagIds: ['facades'],
    alt: 'A projecting glass stairwell meets the sweeping facade of an apartment building.',
    width: 1280, height: 960,
    source: commons('Curved_modern_apartment_building_with_glass_stairwell_tower.jpg', 'Wiki.cullin'),
  }),
  photo({
    id: 'tennfjorden', title: 'Tennfjorden', addedOn: '2026-08-21', tagIds: ['waters-edge'],
    alt: 'Rocky banks and autumn vegetation frame a still fjord reflecting distant jagged peaks.',
    width: 1280, height: 853,
    source: commons('Afternoon_at_Tennfjorden,_Raftsundet,_Hinn%C3%B8ya,_Norway,_2015_September_(02).jpg', 'Ximonic (Simo Räsänen)'),
  }),
  photo({
    id: 'zurich-airport-skylight', title: 'Zurich Airport Skylight', addedOn: '2026-08-14', tagIds: ['interiors'],
    alt: 'Sunlight through a skylight casts diagonal bands across a pale interior wall.',
    width: 1280, height: 895,
    source: commons('Light_filtering_through_a_skylight,_Zurich_Airport,_Zurich,_Switzerland_julesvernex2.jpg', 'Jules Verne Times Two'),
  }),
  photo({
    id: 'zappeion-courtyard', title: 'Zappeion Courtyard', addedOn: '2026-08-07', tagIds: ['courtyards', 'colonnades'],
    alt: 'Two tiers of white columns curve around a tiled courtyard with a circular flower bed.',
    width: 1280, height: 893,
    source: commons('Courtyard_Zappeion_Athens,_Greece.jpg', 'Jebulon'),
  }),
  photo({
    id: 'radhuset-station', title: 'Rådhuset Station', addedOn: '2026-07-28', tagIds: ['infrastructure', 'interiors'],
    alt: 'An escalator climbs between platforms carved out of warm orange rock in Stockholm.',
    width: 1280, height: 562,
    source: commons('R%C3%A5dhuset_underground_metro_station_Stockholm_2016_01b.jpg', 'Julian Herzog'),
  }),
  photo({
    id: 't-centralen', title: 'T-Centralen', addedOn: '2026-07-21', tagIds: ['infrastructure', 'interiors'],
    alt: 'A train blurs past a Stockholm metro platform under a blue-painted vaulted ceiling.',
    width: 1280, height: 815,
    source: commons('T-Centralen_central_underground_metro_station_Stockholm_2016_01.jpg', 'Julian Herzog'),
  }),
  photo({
    id: 'glass-panels', title: 'Glass Panels', addedOn: '2026-07-14', tagIds: ['facades'],
    alt: 'Pale blue glass panels overlap in a grid that fades into bright sky.',
    width: 1117, height: 1500,
    source: commons('Glass_panels_in_a_facade_(Unsplash).jpg', 'Joel Filipe'),
  }),
  photo({
    id: 'aros-skylight', title: 'ARoS Skylight', addedOn: '2026-07-07', tagIds: ['interiors'],
    alt: 'Striped sunlight crosses white ceiling beams and forms a row of bright rectangles on the wall.',
    width: 1280, height: 720,
    source: commons('Skylight_shadows_Aros.jpg', 'Ciara Ní Riain'),
  }),
  photo({
    id: 'cambridge-new-court', title: 'Cambridge New Court', addedOn: '2026-06-28', tagIds: ['courtyards'],
    alt: 'Pale stone buildings enclose a striped lawn at Corpus Christi College, Cambridge.',
    width: 1280, height: 554,
    source: commons('Corpus_Christi_College_New_Court,_Cambridge,_UK_-_Diliff.jpg', 'Diliff'),
  }),
  photo({
    id: 'mission-street-colonnade', title: 'Mission Street Colonnade', addedOn: '2026-06-21', tagIds: ['colonnades'],
    alt: 'A long row of square columns casts sharp bands of shadow across a city sidewalk.',
    width: 1072, height: 1500,
    source: commons('Colonnade,_Mission_and_First_(2024)-L1005696.jpg', 'Frank Schulenburg'),
  }),
  photo({
    id: 'shoreline-landscape', title: 'Shoreline Landscape', addedOn: '2026-06-14', tagIds: ['waters-edge'],
    alt: 'Water foams into a blue channel between low banks of reeds beneath a dramatic sky.',
    width: 1280, height: 866,
    source: commons('Shoreline_Landscape_(17033515619).jpg', 'bluesbby'),
  }),
  photo({
    id: 'steel-bridge-st-louis', title: 'Steel Bridge, St. Louis', addedOn: '2026-06-07', tagIds: ['infrastructure', 'waters-edge'],
    alt: 'A long steel truss bridge follows the horizon above a sandy riverbank.',
    width: 1280, height: 960,
    source: commons('Steel_Bridge_in_St._Louis.jpg', 'Lyfengine'),
  }),
];
