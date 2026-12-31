'use client';

import { useState } from 'react';
import { idYoutube, urlMedia } from '@/lib/site-contenu';

/** Vidéo d'accueil : YouTube chargé seulement au toucher, ou fichier envoyé joué en boucle sans le son. */
export function VideoAccueil({ video, image, titre }: { video: string; image?: string; titre: string }) {
  const [lancee, setLancee] = useState(false);
  const yt = idYoutube(video);
  if (yt) {
    return lancee
      ? <iframe className="media" src={`https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0`} title={titre} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
      : (
        <button type="button" className="media lecture" onClick={() => setLancee(true)} aria-label={`Lire la vidéo : ${titre}`}>
          <img src={image ? urlMedia(image) : `https://i.ytimg.com/vi/${yt}/hqdefault.jpg`} alt="" loading="eager" />
          <span className="play" aria-hidden="true"><svg viewBox="0 0 24 24" width="30" height="30"><path d="M8 5v14l11-7z" fill="currentColor" /></svg></span>
        </button>
      );
  }
  return <video className="media" src={urlMedia(video)} poster={image ? urlMedia(image) : undefined} autoPlay muted loop playsInline preload="metadata" aria-label={titre} />;
}
