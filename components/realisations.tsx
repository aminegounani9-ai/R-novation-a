import Link from 'next/link';
import { urlPhoto } from '@/lib/photo';
import type { RealisationPhotos } from '@/lib/public';

export function Galerie({ liste }: { liste: RealisationPhotos[] }) {
  return (
    <div className="galerie">
      {liste.map((r) => {
        const p = r.photos.find((x) => x.moment === 'apres') ?? r.photos[0];
        return (
          <Link key={r.id} href={`/realisations/${r.slug}`}>
            {p && <img src={urlPhoto(p.chemin)} alt="" loading="lazy" />}
            <h3 dir="auto">{r.titre}</h3><p>{[r.ville, r.surface, r.duree].filter(Boolean).join(', ')}</p>
          </Link>
        );
      })}
    </div>
  );
}
