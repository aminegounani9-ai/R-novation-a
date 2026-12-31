import Link from 'next/link';

export default function Introuvable() {
  return <main style={{ padding: '15vh 20px', maxWidth: 620, margin: 'auto' }}><h1>Page introuvable</h1><p>Le lien est incomplet, ou le document n'est plus partagé.</p><Link className="btn or" href="/">Aller à l'accueil</Link></main>;
}
