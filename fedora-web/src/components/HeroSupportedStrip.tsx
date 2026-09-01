import { Link } from 'react-router-dom';
import { Icons } from './Icons';
import { GAME_IMAGE_COUNT, GAME_IMAGES, gameImageUrl } from '../lib/gameImages';

export function HeroSupportedStrip() {
  const loop = GAME_IMAGES.length > 1 ? [...GAME_IMAGES, ...GAME_IMAGES] : GAME_IMAGES;

  return (
    <section className="hero-games-scroll" aria-label="Supported Roblox games">
      <div className="hero-games-scroll__kicker">
        <span className="hero-games-scroll__rule" aria-hidden />
        <p>
          Works with{' '}
          <span className="text-gradient-brand font-semibold">{GAME_IMAGE_COUNT}+</span> popular
          games
        </p>
        <span className="hero-games-scroll__rule" aria-hidden />
      </div>

      <div className="hero-games-scroll__viewport">
        <div className="hero-games-scroll__track">
          {loop.map((game, i) => (
            <div key={`${game.id}-${i}`} className="hero-games-scroll__card">
              <img
                src={gameImageUrl(game.file)}
                alt={i < GAME_IMAGES.length ? game.name : ''}
                title={game.name}
                loading="lazy"
                decoding="async"
              />
            </div>
          ))}
        </div>
      </div>

      <Link to="/product/premium" className="hero-games-scroll__cta">
        <Icons.Code size={16} className="text-brand" />
        See all supported games
        <Icons.ArrowRight size={15} />
      </Link>
    </section>
  );
}
