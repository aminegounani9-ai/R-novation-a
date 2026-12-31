import Link from 'next/link';
import { APRES, AVANT } from './piece';
import { AvantApres } from './avant-apres';
import { FormulaireDemande } from './demande';
import { Icone, type NomIcone } from './icones';
import { Galerie } from './realisations';
import { TEXTES, type Langue } from '@/lib/textes';
import { entreprisePublique, realisationsPubliees } from '@/lib/public';
import { lienWhatsApp } from '@/lib/format';
import '@/app/site.css';

const Piece = ({ svg }: { svg: string }) => <svg viewBox="0 0 700 520" role="presentation" dangerouslySetInnerHTML={{ __html: svg }} />;
const ICONES: NomIcone[] = ['peinture', 'plafond', 'cloison', 'electricite', 'plomberie', 'carrelage', 'menuiserie', 'climatisation'];

export async function Accueil({ langue }: { langue: Langue }) {
  const t = TEXTES[langue];
  const [e, realisations] = await Promise.all([entreprisePublique(), realisationsPubliees()]);
  const tel = e.telephone || e.whatsapp, wa = e.whatsapp || e.telephone;
  return (
    <div className="site" lang={langue} dir={langue === 'ar' ? 'rtl' : 'ltr'}>
      <header className="haut">
        <div className="barre enveloppe">
          <Link href={langue === 'fr' ? '/' : '/ar'} className="marque"><span className="logo"><Icone nom="accueil" /></span>{e.nom}</Link>
          <div className="rang">
            <Link className="langue" href={langue === 'fr' ? '/ar' : '/'} lang={langue === 'fr' ? 'ar' : 'fr'}>{t.autre}</Link>
            <a className="btn or bureau" href="#devis">{t.appel}</a>
          </div>
        </div>
        <div className="hero enveloppe">
          <div className="hero-texte">
            <h1 className="xl">{t.titre}</h1>
            <p>{t.sousTitre}</p>
            <div className="rang">
              <a className="btn or grand" href="#devis">{t.appel}</a>
              {wa && <a className="btn grand" href={lienWhatsApp(wa, t.message[0])} target="_blank" rel="noopener"><Icone nom="whatsapp" />WhatsApp</a>}
            </div>
          </div>
          <figure className="cadre">
            <span className="scotch g" aria-hidden="true" /><span className="scotch d" aria-hidden="true" />
            <AvantApres avant={<Piece svg={AVANT} />} apres={<Piece svg={APRES} />} textes={{ avant: t.avant, apres: t.apres, comparer: t.comparer, note: t.illustration }} />
          </figure>
        </div>
      </header>
      <main>
        <section className="bloc enveloppe">
          <h2 className="xl">{t.travauxTitre}</h2>
          <ul className="services">{t.services.map(([a, x], i) => <li key={a}><span className="pastille"><Icone nom={ICONES[i]} /></span><h3>{a}</h3><p>{x}</p></li>)}</ul>
        </section>
        {realisations.length > 0 && (
          <section className="bloc enveloppe">
            <div className="titre-ligne"><h2 className="xl">{t.realisationsTitre}</h2>{realisations.length > 3 && <Link href="/realisations" className="btn">{t.voir}</Link>}</div>
            <Galerie liste={realisations.slice(0, 3)} />
          </section>
        )}
        <section className="bloc etapes"><div className="enveloppe">
          <h2 className="xl">{t.etapesTitre}</h2>
          <ol>{t.etapes.map(([a, x], i) => <li key={a}><span className="ruban">{i + 1}</span><h3>{a}</h3><p>{x}</p></li>)}</ol>
        </div></section>
        <section className="bloc zone-devis" id="devis"><div className="enveloppe deux">
          <div><h2 className="xl">{t.devisTitre}</h2><p>{t.devisTexte}</p></div>
          <div className="carte-form"><FormulaireDemande t={t} whatsapp={wa} /></div>
        </div></section>
        <section className="bloc enveloppe faq">
          <h2 className="xl">{t.questionsTitre}</h2>
          <div>{t.questions.map(([a, x]) => <details key={a}><summary>{a}</summary><p>{x}</p></details>)}</div>
        </section>
      </main>
      <footer className="pied"><div className="enveloppe">
        <div><b className="marque"><span className="logo"><Icone nom="accueil" /></span>{e.nom}</b><p>{[e.activite, e.ville].filter(Boolean).join(', ')}</p></div>
        <div className="rang">{tel && <a href={`tel:${tel.replace(/[^\d+]/g, '')}`} dir="ltr" className="btn"><Icone nom="telephone" />{tel}</a>}<Link href="/connexion" prefetch={false}>{t.gestion}</Link></div>
      </div></footer>
      <a className="btn or flottant" href="#devis">{t.appel}</a>
    </div>
  );
}
