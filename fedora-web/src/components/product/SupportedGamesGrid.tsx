import { useState } from 'react';
import { Icons } from '../Icons';
import { GAME_IMAGES, gameImageUrl, supportedGamesLabel } from '../../lib/gameImages';

function GameTile({ file, name }: { file: string; name: string }) {
  const [src, setSrc] = useState(gameImageUrl(file));

  return (
    <li className="supported-games__item">
      <img
        src={src}
        alt=""
        loading="lazy"
        onError={() => {
          if (!src.includes('new-logo')) setSrc('/fedora-logo-nobg.png');
        }}
      />
      <span className="supported-games__name">{name}</span>
    </li>
  );
}

export function SupportedGamesGrid() {
  return (
    <section className="supported-games" aria-labelledby="supported-games-title">
      <div className="supported-games__head">
        <p id="supported-games-title" className="section-label mb-0">
          <Icons.Code size={14} className="text-brand" />
          Supported games
        </p>
        <p className="supported-games__sub">
          <span className="font-bold text-brand">{supportedGamesLabel()}</span>
          {GAME_IMAGES.length === 1 ? ' — more coming soon' : ' popular Roblox experiences'}
        </p>
      </div>
      <ul className={`supported-games__grid ${GAME_IMAGES.length === 1 ? 'supported-games__grid--single' : ''}`}>
        {GAME_IMAGES.map((game) => (
          <GameTile key={game.id} file={game.file} name={game.name} />
        ))}
      </ul>
    </section>
  );
}
