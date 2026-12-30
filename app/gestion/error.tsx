'use client';

export default function Erreur({ reset }: { reset: () => void }) {
  return <><h1>Cette page n'a pas pu s'ouvrir</h1><p>La base de données n'a pas répondu. Vos données ne sont pas perdues.</p><button className="or" onClick={reset}>Réessayer</button></>;
}
