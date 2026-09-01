export type GameImage = {
  id: string;
  name: string;
  url: string;
  file: string;
};

/** Supported games we actually ship scripts for — add more here as they go live. */
export const GAME_IMAGES: GameImage[] = [
  {
    id: 'anime-expeditions',
    name: 'Anime Expeditions',
    file: 'anime-expeditions.png',
    url: '/img/anime-expeditions.png',
  },
];

export const GAME_IMAGE_COUNT = GAME_IMAGES.length;

export function gameImageUrl(file: string): string {
  return `/img/${file}`;
}

export function supportedGamesLabel(): string {
  if (GAME_IMAGE_COUNT === 1) return GAME_IMAGES[0].name;
  return `${GAME_IMAGE_COUNT} supported games`;
}
