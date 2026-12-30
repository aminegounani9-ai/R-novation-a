'use client';

import { useState } from 'react';

/** Deux images superposées, départagées par un curseur. */
export function AvantApres({ avant, apres, textes }: { avant: React.ReactNode; apres: React.ReactNode; textes: { avant: string; apres: string; comparer: string; note?: string } }) {
  const [x, setX] = useState(45);
  return (
    <div className="ba" style={{ '--x': `${x}%` } as React.CSSProperties}>
      {apres}<div className="av" aria-hidden="true">{avant}</div><i />
      <span className="g">{textes.avant}</span><span className="d">{textes.apres}</span>{textes.note && <span className="n">{textes.note}</span>}
      <input type="range" min={4} max={96} value={x} aria-label={textes.comparer} onChange={(e) => setX(Number(e.target.value))} />
    </div>
  );
}
