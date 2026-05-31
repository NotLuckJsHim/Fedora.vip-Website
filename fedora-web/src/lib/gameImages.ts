const GAME_IMAGE_FILES = [
  '1-jump-brainrot.webp',
  '99-Nights.webp',
  'Abyss.webp',
  'Arsenal.webp',
  'Bee-Swarm.webp',
  'Blox-Fruits.webp',
  'Brookhaven.webp',
  'grab-ores.webp',
  'Heroes-Battlegrounds.webp',
  'Jailbreak.webp',
  'Jump20Brainrots.webp',
  'Kick20Lucky-Block.webp',
  'Legend-Battlegrounds.webp',
  'Murder202.webp',
  'Murderers20Sheriffs.webp',
  'Pet2099.webp',
  'Rivals.webp',
  'Sailor-Piece.webp',
  'Sniper-Duels.webp',
  'Steal20Brainrot.webp',
  'Strongest-Battlegrounds.webp',
  'Swing-Obby.webp',
  'Tsunami.webp',
  'Ultimate-Battlegrounds.webp',
] as const;

export function gameImageUrl(file: string): string {
  return `/img/${file}`;
}

function fileToLabel(file: string): string {
  const base = file.replace(/\.(webp|png)$/i, '');
  return base
    .replace(/-/g, ' ')
    .replace(/20/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export type GameImage = {
  id: string;
  name: string;
  url: string;
  file: string;
};

export const GAME_IMAGES: GameImage[] = GAME_IMAGE_FILES.map((file) => ({
  id: file.replace(/\.(webp|png)$/i, ''),
  name: fileToLabel(file),
  file,
  url: gameImageUrl(file),
})).sort((a, b) => a.name.localeCompare(b.name));

export const GAME_IMAGE_COUNT = GAME_IMAGES.length;
