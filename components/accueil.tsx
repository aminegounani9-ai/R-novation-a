import Link from 'next/link';
import { APRES, AVANT } from './piece';
import { AvantApres } from './avant-apres';
import { FormulaireDemande } from './demande';
import { Icone, type NomIcone } from './icones';
import { Galerie } from './realisations';
import { TEXTES, type Langue } from '@/lib/textes';
import { contenuSite, entreprisePublique, realisationsPubliees } from '@/lib/public';
import { COULEURS, urlMedia } from '@/lib/site-contenu';
import { VideoAccueil } from './video-accueil';
import { lienWhatsApp } from '@/lib/format';
import '@/app/site.css';

const Piece = ({ svg }: { svg: string }) => <svg viewBox="0 0 700 520" role="presentation" dangerouslySetInnerHTML={{ __html: svg }} />;
const ICONES: NomIcone[] = ['peinture', 'plafond', 'cloison', 'electricite', 'plomberie', 'carrelage', 'menuiserie', 'climatisation'];

export async function Accueil({ langue }: { langue: Langue }) {
  const t = TEXTES[langue];
  const [e, realisations, c] = await Promise.all([entreprisePublique(), realisationsPubliees(), contenuSite()]);
  const titre = (langue === 'fr' ? c.titre_fr : c.titre_ar) || t.titre, sousTitre = (langue === 'fr' ? c.sous_titre_fr : c.sous_titre_ar) || t.sousTitre;
  const chiffres = c.chiffres.filter((x) => x.valeur && (langue === 'fr' ? x.fr : x.ar || x.fr));
  const services = t.services.map((x, i) => [x, i] as const).filter(([, i]) => c.services[i]);
  const tel = e.telephone || e.whatsapp, wa = e.whatsapp || e.telephone;
  return (
    <div className="site" lang={langue} dir={langue === 'ar' ? 'rtl' : 'ltr'} style={c.couleur !== 'bleu' ? ({ '--bleu': COULEURS[c.couleur][1] } as React.CSSProperties) : undefined}>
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
            <h1 className="xl">{titre}</h1>
            <p>{sousTitre}</p>
            <div className="rang">
              <a className="btn or grand" href="#devis">{t.appel}</a>
              {wa && <a className="btn grand" href={lienWhatsApp(wa, t.message[0])} target="_blank" rel="noopener"><Icone nom="whatsapp" />WhatsApp</a>}
            </div>
          </div>
          <figure className="cadre">
            <span className="scotch g" aria-hidden="true" /><span className="scotch d" aria-hidden="true" />
            {c.video ? <VideoAccueil video={c.video} image={c.image} titre={titre} />
              : c.image ? <img className="media" src={urlMedia(c.image)} alt="" />
              : <AvantApres avant={<Piece svg={AVANT} />} apres={<Piece svg={APRES} />} textes={{ avant: t.avant, apres: t.apres, comparer: t.comparer, note: t.illustration }} />}
          </figure>
        </div>
      </header>
      {chiffres.length > 0 && <section className="preuves" aria-label={langue === 'fr' ? 'En chiffres' : 'بالأرقام'}><div className="enveloppe"><dl>{chiffres.map((x) => <div key={x.valeur + x.fr}><dt>{langue === 'fr' ? x.fr : x.ar || x.fr}</dt><dd className="xl">{x.valeur}</dd></div>)}</dl></div></section>}
      <main>
        <section className="bloc enveloppe">
          <h2 className="xl">{t.travauxTitre}</h2>
          <ul className="services">{services.map(([[a, x], i]) => <li key={a}><span className="pastille"><Icone nom={ICONES[i]} /></span><h3>{a}</h3><p>{x}</p></li>)}</ul>
        </section>
        {c.sections.realisations && realisations.length > 0 && (
          <section className="bloc enveloppe">
            <div className="titre-ligne"><h2 className="xl">{t.realisationsTitre}</h2>{realisations.length > 3 && <Link href="/realisations" className="btn">{t.voir}</Link>}</div>
            <Galerie liste={realisations.slice(0, 3)} />
          </section>
        )}
        {c.sections.etapes && <section className="bloc etapes"><div className="enveloppe">
          <h2 className="xl">{t.etapesTitre}</h2>
          <ol>{t.etapes.map(([a, x], i) => <li key={a}><span className="ruban">{i + 1}</span><h3>{a}</h3><p>{x}</p></li>)}</ol>
        </div></section>}
        {c.sections.avis && c.avis.length > 0 && (
          <section className="bloc enveloppe">
            <h2 className="xl">{langue === 'fr' ? 'Ils nous ont confié leur appartement' : 'وثقوا بنا في شققهم'}</h2>
            <ul className="avis-clients">{c.avis.map((a, i) => <li key={i}><span className="etoiles" role="img" aria-label={`${a.note} / 5`}>{'★'.repeat(a.note)}<span>{'★'.repeat(5 - a.note)}</span></span><blockquote dir="auto">{a.texte}</blockquote><p dir="auto"><b>{a.nom}</b>{a.ville && `, ${a.ville}`}</p></li>)}</ul>
          </section>
        )}
        <section className="bloc zone-devis" id="devis"><div className="enveloppe deux">
          <div><h2 className="xl">{t.devisTitre}</h2><p>{t.devisTexte}</p>{(c.zones || c.horaires) && <ul className="infos-pratiques" dir="auto">{c.zones && <li><b>{langue === 'fr' ? 'Zones' : 'المناطق'}</b> {c.zones}</li>}{c.horaires && <li><b>{langue === 'fr' ? 'Horaires' : 'التوقيت'}</b> {c.horaires}</li>}</ul>}</div>
          <div className="carte-form"><FormulaireDemande t={t} whatsapp={wa} /></div>
        </div></section>
        {c.sections.questions && <section className="bloc enveloppe faq">
          <h2 className="xl">{t.questionsTitre}</h2>
          <div>{(c.questions.length ? c.questions.map((x) => [x.q, x.r] as const) : t.questions).map(([a, x]) => <details key={a}><summary dir="auto">{a}</summary><p dir="auto">{x}</p></details>)}</div>
        </section>}
      </main>
      <footer className="pied"><div className="enveloppe">
        <div><b className="marque"><span className="logo"><Icone nom="accueil" /></span>{e.nom}</b><p>{[e.activite, e.ville].filter(Boolean).join(', ')}</p>{c.horaires && <p dir="auto">{c.horaires}</p>}</div>
        <div className="rang">{tel && <a href={`tel:${tel.replace(/[^\d+]/g, '')}`} dir="ltr" className="btn"><Icone nom="telephone" />{tel}</a>}<Link href="/connexion" prefetch={false}>{t.gestion}</Link></div>
      </div></footer>
      <a className="btn or flottant" href="#devis">{t.appel}</a>
    </div>
  );
}
