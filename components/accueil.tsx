import Link from 'next/link';
import { APRES, AVANT } from './piece';
import { AvantApres } from './avant-apres';
import { FormulaireDemande } from './demande';
import { Galerie } from './realisations';
import { TEXTES, type Langue } from '@/lib/textes';
import { entreprisePublique, realisationsPubliees } from '@/lib/public';
import '@/app/site.css';

const Piece = ({ svg }: { svg: string }) => <svg viewBox="0 0 700 520" role="presentation" dangerouslySetInnerHTML={{ __html: svg }} />;

export async function Accueil({ langue }: { langue: Langue }) {
  const t = TEXTES[langue];
  const [e, realisations] = await Promise.all([entreprisePublique(), realisationsPubliees()]);
  const tel = e.telephone || e.whatsapp;
  return (
    <div className="site" lang={langue} dir={langue === 'ar' ? 'rtl' : 'ltr'}>
      <header className="b haut">
        <div className="barre"><b>{e.nom}</b><Link className="langue" href={langue === 'fr' ? '/ar' : '/'} lang={langue === 'fr' ? 'ar' : 'fr'}>{t.autre}</Link></div>
        <div className="hero">
          <div><h1>{t.titre}</h1><p>{t.sousTitre}</p><a className="btn or" href="#devis">{t.appel}</a></div>
          <AvantApres avant={<Piece svg={AVANT} />} apres={<Piece svg={APRES} />} textes={{ avant: t.avant, apres: t.apres, comparer: t.comparer, note: t.illustration }} />
        </div>
      </header>
      <main>
        {realisations.length > 0 && <section className="b"><h2>{t.realisationsTitre}</h2><Galerie liste={realisations.slice(0, 3)} />{realisations.length > 3 && <p><Link href="/realisations">{t.voir}</Link></p>}</section>}
        <section className="b"><h2>{t.travauxTitre}</h2><div className="services">{t.services.map(([a, x]) => <div key={a}><h3>{a}</h3><p>{x}</p></div>)}</div></section>
        <section className="b etapes"><h2>{t.etapesTitre}</h2><ol>{t.etapes.map(([a, x]) => <li key={a}><h3>{a}</h3><p>{x}</p></li>)}</ol></section>
        <section className="b demande" id="devis"><div className="deux"><div><h2>{t.devisTitre}</h2><p>{t.devisTexte}</p></div><FormulaireDemande t={t} whatsapp={e.whatsapp || e.telephone} /></div></section>
        <section className="b"><h2>{t.questionsTitre}</h2><div>{t.questions.map(([a, x]) => <details key={a}><summary>{a}</summary><p>{x}</p></details>)}</div></section>
      </main>
      <footer className="b"><div><span><b>{e.nom}</b>{e.ville && <span>{e.ville}</span>}{tel && <a href={`tel:${tel.replace(/[^\d+]/g, '')}`} dir="ltr">{tel}</a>}</span><Link href="/gestion" prefetch={false}>{t.gestion}</Link></div></footer>
    </div>
  );
}
