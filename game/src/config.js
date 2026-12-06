// The Keeper's Lamp: layout, palette and hotspot table for the cottage scene.
// Every position is in the game's logical 1280x720 canvas; the renderer scales it
// to the window. Hotspots are the things a click can reach: their stand point is
// where Mira stops to use them.
export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 720;
export const FLOOR_Y = 560;
export const WALK_SPEED = 280;

export const PALETTE = {
  wall: '#6b4a2f',
  wallDark: '#54371f',
  floor: '#7a5233',
  floorDark: '#5f3d24',
  gold: '#f2c14e',
  cream: '#f7ead0',
  ink: '#241a12',
  teal: '#2e6f6a',
  dusk: '#1d2b4a',
};

export const ITEMS = {
  'brass-key': { name: 'Brass Key', blurb: 'Warm from the hook by the door.' },
  'lantern-wick': { name: 'Lantern Wick', blurb: 'A fresh wick, oiled and ready.' },
  tinderbox: { name: 'Tinderbox', blurb: 'Flint, steel, and a pinch of courage.' },
};

// id, label shown on hover, the point the glint sits on, where Mira stands, click radius.
export const HOTSPOTS = [
  { id: 'key-hook', label: 'Brass Key', x: 188, y: 312, standX: 236, radius: 46 },
  { id: 'chest', label: 'Sea Chest', x: 792, y: 500, standX: 792, radius: 70 },
  { id: 'mantel', label: 'Tinderbox', x: 352, y: 288, standX: 352, radius: 46 },
  { id: 'bram', label: 'Bram, the old keeper', x: 548, y: 470, standX: 640, radius: 64 },
  { id: 'lamp', label: 'The Great Lamp', x: 1000, y: 408, standX: 1000, radius: 72 },
  { id: 'window', label: 'The window', x: 968, y: 250, standX: 968, radius: 90 },
  { id: 'rug', label: 'Bram’s rug', x: 640, y: 640, standX: 640, radius: 70 },
];

export function hotspotById(id) {
  return HOTSPOTS.find((spot) => spot.id === id) ?? null;
}
