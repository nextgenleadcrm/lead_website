/** The chat wallpaper of the app: our own drawings, from lead_mobileapp/src/features/lead/Wallpaper.tsx, as one repeating tile */
const DOODLES = [
  'M5 4h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8l-4 4v-4H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM8 10h.1M12 10h.1M16 10h.1',
  'M6 3H4v6a5 5 0 0 0 10 0V3h-2M9 14v2a5 5 0 0 0 10 0v-3M19 13a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  'M12 20C5 15 3 12 3 8.5a4.5 4.5 0 0 1 9-1 4.5 4.5 0 0 1 9 1c0 3.5-2 6.5-9 11.5zM5 11h4l2-3 2 5 1.5-2H19',
  'M4 10h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 11h1.5a2.5 2.5 0 0 1 0 5H17M8 7c-1-1.5 1-2 0-4M12.5 7c-1-1.5 1-2 0-4',
  'M21 3 3 10.5l7 3.5 3.5 7zM21 3 10 14',
  'M5 13 13 5a4.2 4.2 0 0 1 6 6l-8 8a4.2 4.2 0 0 1-6-6zM9 9l6 6M14 7.5l1-1',
  'M4 20C4 9 10 4 20 4c0 10-5 16-13 13M4 20 14 10M9 15v-4M12 12h4',
  'M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1zM12 16.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z',
  'M12 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM12 6c-2-4 2-4 0 0M14 8c4-2 4 2 0 0M12 10c2 4-2 4 0 0M10 8c-4 2-4-2 0 0M12 12v9M12 18c3 0 4-1 4-3M12 20c-3 0-4-1-4-3',
  'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 5V3M12 21v-2M5 12H3M21 12h-2M7 7 5.5 5.5M18.5 18.5 17 17M7 17l-1.5 1.5M18.5 5.5 17 7',
  'M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM10 5h4M12 19h.1',
  'M6 19a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM18 19a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM6 15l3-7h7l2 7M9 8l4 7H6M13 15l3-7-1-3h2.5M7.5 6h3',
  'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4',
  'M9 18V6l10-2v12M6.5 20.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM16.5 18.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM9 9.5l10-2',
  'M6.5 16a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM17.5 16a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM10 12c1-1 3-1 4 0M3 12l1-5M21 12l-1-5',
  'M7 14a4 4 0 0 1 0-8 5.5 5.5 0 0 1 10.5 1.5A3.3 3.3 0 0 1 17 14zM8 17l-1 3M12.5 17l-1 3M17 17l-1 3',
  'M4.5 13.5l9-9a4 4 0 0 1 6 6l-9 9a4 4 0 0 1-6-6zM8.5 9.5l6 6M12 9.5h.1M14.5 12h.1M9.5 12h.1M12 14.5h.1',
  'M3 6h18v12H3zM3 7l9 7 9-7',
  'M5 20c-1-5-1-10 0-16l4 4h6l4-4c1 6 1 11 0 16zM9 12v1M15 12v1M11 15.5l1 1 1-1M2 14l4 1M22 14l-4 1',
  'M3 11l9-8 9 8M5 9.5V20h14V9.5M10 20v-6h4v6',
  'M12 15c-4 0-6-4-6-7a6 6 0 0 1 12 0c0 3-2 7-6 7zM11 17l1-2 1 2zM12 17c2 2-2 3 0 5M9 8c0-2 1-3 2.5-3',
  'M3 12a9 9 0 0 1 18 0c-2-2-4-2-6 0-1.5-2-4.5-2-6 0-2-2-4-2-6 0zM12 11v7a2 2 0 0 0 4 0M12 3V2',
  'M12 6c-3-2-6-2-9-1v13c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v13M6 9l3 .5M6 12l3 .5M15 9.5l3-.5M15 12.5l3-.5',
  'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 14c2 3 6 3 8 0M9 9v1M15 9v1',
];
const COLUMNS = 6, CELL = 34;

export function wallpaper(): string {
  const drawn = DOODLES.map((d, i) => {
    const x = (i % COLUMNS) * CELL + 5, y = Math.floor(i / COLUMNS) * CELL + 5, turn = ((i * 7) % 17) * 3 - 24;
    return `<path d="${d}" transform="translate(${x} ${y}) rotate(${turn} 12 12)"/>`;
  }).join('');
  const w = COLUMNS * CELL, h = Math.ceil(DOODLES.length / COLUMNS) * CELL;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><g fill="none" stroke="#111b21" stroke-opacity=".08" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${drawn}</g></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg).replace(/[()']/g, (c) => '%' + c.charCodeAt(0).toString(16))}")`;
}
