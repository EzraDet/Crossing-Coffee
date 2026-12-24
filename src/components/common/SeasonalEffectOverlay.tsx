import React from 'react';
import type { SeasonalEffect } from '../../types';

interface SeasonalEffectOverlayProps {
  effect?: SeasonalEffect | null;
}

const SNOW_PARTICLES = Array.from({ length: 38 }, (_, idx) => {
  const isGlyph = idx % 3 === 1;
  return {
    id: idx + 1,
    kind: isGlyph ? ('glyph' as const) : ('dot' as const),
    char: isGlyph ? (idx % 2 === 0 ? '❅' : '❄') : undefined,
  };
});

const GOLD_SPARKLES = Array.from({ length: 32 }, (_, idx) => idx + 1);
const RAIN_DROPS = Array.from({ length: 38 }, (_, idx) => idx + 1);
const PETALS = Array.from({ length: 24 }, (_, idx) => idx + 1);
const HEARTS = Array.from({ length: 20 }, (_, idx) => idx + 1);
const FESTIVE_SPARKS = Array.from({ length: 32 }, (_, idx) => idx + 1);

/**
 * Pure-CSS seasonal particle overlay for the Crossing Coffee Hero Banner.
 * All positions, sizes, delays, durations, and keyframes live in src/index.css
 * for lightweight GPU-composited performance and zero inline styles.
 */
export const SeasonalEffectOverlay: React.FC<SeasonalEffectOverlayProps> = ({
  effect = 'snow',
}) => {
  if (!effect || effect === 'none') {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="seasonal-effect-overlay pointer-events-none absolute inset-0 z-10 overflow-hidden"
    >
      {effect === 'snow' &&
        SNOW_PARTICLES.map((p) => (
          <span
            key={`snow-${p.id}`}
            className={`snowfall-particle snow-p-${p.id} ${
              p.kind === 'glyph' ? 'snow-glyph' : 'snow-dot'
            }`}
          >
            {p.kind === 'glyph' ? p.char : null}
          </span>
        ))}

      {effect === 'gold_sparkles' &&
        GOLD_SPARKLES.map((id) => (
          <span
            key={`sparkle-${id}`}
            className={`gold-sparkle sparkle-p-${id}`}
          />
        ))}

      {effect === 'rain' &&
        RAIN_DROPS.map((id) => (
          <span key={`rain-${id}`} className={`rain-drop rain-p-${id}`} />
        ))}

      {effect === 'petals' &&
        PETALS.map((id) => (
          <span key={`petal-${id}`} className={`falling-petal petal-p-${id}`} />
        ))}

      {effect === 'hearts' &&
        HEARTS.map((id) => (
          <span key={`heart-${id}`} className={`floating-heart heart-p-${id}`}>
            ♥
          </span>
        ))}

      {effect === 'festive' &&
        FESTIVE_SPARKS.map((id) => (
          <span
            key={`festive-${id}`}
            className={`festive-spark festive-p-${id} ${
              id % 3 === 0 ? 'festive-amber' : id % 3 === 1 ? 'festive-gold' : 'festive-cream'
            }`}
          />
        ))}
    </div>
  );
};
