'use client';

import { useState, useTransition } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import { enregistrerSite } from '@/app/gestion/actions';
import type { Etat } from '@/app/actions';
import Link from 'next/link';
import { COULEURS, idYoutube, urlMedia, type Avis, type Couleur, type Question, type SiteContenu } from '@/lib/site-contenu';
import { Icone } from './icones';

const SECTIONS = { realisations: 'Nos réalisations', etapes: 'Les étapes', avis: 'Avis clients', questions: 'Questions fréquentes' } as const;

export function EditeurSite({ depart, services, defauts, questions }: { depart: SiteContenu; services: string[]; defauts: Record<'titre_fr' | 'sous_titre_fr' | 'titre_ar' | 'sous_titre_ar', string>; questions: Question[] }) {
  const [c, setC] = useState(depart);
  const [etat, setEtat] = useState<Etat>(null);
  const [envoi, setEnvoi] = useState('');
  const [attente, demarrer] = useTransition();
  const maj = (p: Partial<SiteContenu>) => { setC((x) => ({ ...x, ...p })); setEtat(null); };
  const majQ = (i: number, p: Partial<Question>) => maj({ questions: c.questions.map((a, j) => (j === i ? { ...a, ...p } : a)) });
  const majAvis = (i: number, p: Partial<Avis>) => maj({ avis: c.avis.map((a, j) => (j === i ? { ...a, ...p } : a)) });

  async function envoyer(f: File, champ: 'video' | 'image') {
    const max = champ === 'video' ? 50 : 8;
    if (f.size > max * 1048576) { setEnvoi(`Fichier trop lourd : ${max} Mo au plus.`); return; }
    const db = createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!);
    const ext = champ === 'video' ? (f.type === 'video/webm' ? 'webm' : f.type === 'video/quicktime' ? 'mov' : 'mp4') : f.type === 'image/png' ? 'png' : f.type === 'image/webp' ? 'webp' : 'jpg';
    const chemin = `site/${crypto.randomUUID()}.${ext}`;
    setEnvoi(champ === 'video' ? 'Envoi de la vidéo… gardez cette page ouverte.' : 'Envoi de la photo…');
    const { error } = await db.storage.from('medias').upload(chemin, f, { contentType: f.type, cacheControl: '31536000' });
    if (error) { console.error(error); setEnvoi("L'envoi a échoué. Vérifiez que la base est à jour, puis réessayez."); return; }
    const ancien = c[champ];
    if (ancien.startsWith('site/')) void db.storage.from('medias').remove([ancien]);
    maj({ [champ]: chemin }); setEnvoi('Fichier envoyé. Touchez « Enregistrer » pour le publier.');
  }

  const texte = (k: keyof typeof defauts, label: string, long = false, ar = false) => (
    <label className={long ? 'large' : undefined}>{label}
      {long ? <textarea rows={3} dir={ar ? 'rtl' : undefined} value={c[k]} placeholder={defauts[k]} onChange={(e) => maj({ [k]: e.target.value })} />
        : <input dir={ar ? 'rtl' : undefined} value={c[k]} placeholder={defauts[k]} onChange={(e) => maj({ [k]: e.target.value })} />}
    </label>
  );
  const yt = idYoutube(c.video);

  return (
    <form className="editeur-site" onSubmit={(e) => { e.preventDefault(); demarrer(async () => setEtat(await enregistrerSite(c))); }}>
      <section className="carte-reglage">
        <h2><Icone nom="accueil" />Texte d&apos;accueil</h2>
        <div className="grille">{texte('titre_fr', 'Grand titre (français)')}{texte('titre_ar', 'Grand titre (arabe)', false, true)}{texte('sous_titre_fr', 'Phrase sous le titre (français)', true)}{texte('sous_titre_ar', 'Phrase sous le titre (arabe)', true, true)}</div>
      </section>

      <section className="carte-reglage">
        <h2><Icone nom="realisations" />Vidéo et photo d&apos;accueil</h2>
        <p className="note">Une vidéo de chantier rassure vos clients. Le plus léger : mettez-la sur YouTube et collez le lien. Sinon, envoyez un fichier de 50 Mo au plus.</p>
        <div className="grille">
          <label className="large">Lien YouTube<input inputMode="url" placeholder="https://youtu.be/…" value={c.video.startsWith('site/') ? '' : c.video} onChange={(e) => maj({ video: e.target.value.trim() })} /></label>
          <label>Ou envoyer une vidéo<input type="file" accept="video/mp4,video/webm,video/quicktime" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void envoyer(f, 'video'); }} /></label>
          <label>Photo d&apos;accueil (ou image de la vidéo)<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void envoyer(f, 'image'); }} /></label>
        </div>
        {envoi && <p className="note" role="status">{envoi}</p>}
        <div className="apercus">
          {c.video && <figure>{yt ? <img src={`https://i.ytimg.com/vi/${yt}/mqdefault.jpg`} alt="Vidéo YouTube choisie" /> : <video src={urlMedia(c.video)} muted playsInline preload="metadata" />}<figcaption>Vidéo <button type="button" className="danger" onClick={() => maj({ video: '' })}>Retirer</button></figcaption></figure>}
          {c.image && <figure><img src={urlMedia(c.image)} alt="Photo d'accueil choisie" /><figcaption>Photo <button type="button" className="danger" onClick={() => maj({ image: '' })}>Retirer</button></figcaption></figure>}
        </div>
        {!c.video && !c.image && <p className="note">Sans vidéo ni photo, le site montre l&apos;illustration avant/après.</p>}
      </section>

      <section className="carte-reglage">
        <h2><Icone nom="prix" />Chiffres clés</h2>
        <p className="note">Affichés sous l&apos;accueil, par exemple « 12 ans d&apos;expérience », « 150 chantiers », « 1 an de garantie ». Laissez vide pour ne rien afficher.</p>
        {c.chiffres.map((x, i) => (
          <div className="grille trio" key={i}>
            <label>Chiffre<input value={x.valeur} placeholder={['12', '150', '1 an'][i]} onChange={(e) => maj({ chiffres: c.chiffres.map((y, j) => (j === i ? { ...y, valeur: e.target.value } : y)) })} /></label>
            <label>Texte (français)<input value={x.fr} placeholder={["ans d'expérience", 'chantiers terminés', 'de garantie'][i]} onChange={(e) => maj({ chiffres: c.chiffres.map((y, j) => (j === i ? { ...y, fr: e.target.value } : y)) })} /></label>
            <label>Texte (arabe)<input dir="rtl" value={x.ar} placeholder={['سنة خبرة', 'ورشة منجزة', 'ضمان'][i]} onChange={(e) => maj({ chiffres: c.chiffres.map((y, j) => (j === i ? { ...y, ar: e.target.value } : y)) })} /></label>
          </div>
        ))}
      </section>

      <section className="carte-reglage">
        <h2><Icone nom="demandes" />Avis clients</h2>
        <p className="note">Recopiez de vrais avis (WhatsApp, Facebook), avec l&apos;accord du client.</p>
        {c.avis.map((a, i) => (
          <fieldset className="ligne-avis" key={i}>
            <legend className="cache">Avis {i + 1}</legend>
            <label>Nom<input value={a.nom} onChange={(e) => majAvis(i, { nom: e.target.value })} /></label>
            <label>Ville<input value={a.ville} onChange={(e) => majAvis(i, { ville: e.target.value })} /></label>
            <label>Note<select value={a.note} onChange={(e) => majAvis(i, { note: Number(e.target.value) })}>{[5, 4, 3].map((n) => <option key={n} value={n}>{n} étoiles</option>)}</select></label>
            <label className="large">Avis<textarea rows={2} dir="auto" value={a.texte} onChange={(e) => majAvis(i, { texte: e.target.value })} /></label>
            <button type="button" className="danger" onClick={() => maj({ avis: c.avis.filter((_, j) => j !== i) })}>Retirer</button>
          </fieldset>
        ))}
        {c.avis.length < 8 && <button type="button" onClick={() => maj({ avis: [...c.avis, { nom: '', ville: '', texte: '', note: 5 }] })}><Icone nom="ajout" />Ajouter un avis</button>}
      </section>

      <section className="carte-reglage">
        <h2><Icone nom="site" />Couleur du site</h2>
        <div className="couleurs" role="radiogroup" aria-label="Couleur principale">{(Object.keys(COULEURS) as Couleur[]).map((k) => <button type="button" role="radio" aria-checked={c.couleur === k} key={k} onClick={() => maj({ couleur: k })}><span style={{ background: COULEURS[k][1] }} />{COULEURS[k][0]}</button>)}</div>
      </section>

      <section className="carte-reglage">
        <h2><Icone nom="telephone" />Zones et horaires</h2>
        <p className="note">Le téléphone, le WhatsApp et la ville se règlent dans <Link href="/gestion/entreprise">Entreprise</Link>.</p>
        <div className="grille">
          <label className="large">Zones d&apos;intervention<input value={c.zones} placeholder="Alger, Blida, Boumerdès, Tipaza" onChange={(e) => maj({ zones: e.target.value })} /></label>
          <label className="large">Horaires<input value={c.horaires} placeholder="Samedi au jeudi, 8 h à 18 h" onChange={(e) => maj({ horaires: e.target.value })} /></label>
        </div>
      </section>

      <section className="carte-reglage">
        <h2><Icone nom="demandes" />Questions fréquentes</h2>
        <p className="note">{c.questions.length ? 'Vos questions remplacent celles proposées.' : 'Les questions proposées sont affichées. Modifiez-les pour écrire les vôtres.'}</p>
        {c.questions.map((x, i) => (
          <fieldset className="ligne-avis" key={i}>
            <legend className="cache">Question {i + 1}</legend>
            <label className="large">Question<input dir="auto" value={x.q} onChange={(e) => majQ(i, { q: e.target.value })} /></label>
            <label className="large">Réponse<textarea rows={2} dir="auto" value={x.r} onChange={(e) => majQ(i, { r: e.target.value })} /></label>
            <button type="button" className="danger" onClick={() => maj({ questions: c.questions.filter((_, j) => j !== i) })}>Retirer</button>
          </fieldset>
        ))}
        <div className="rang">
          {c.questions.length === 0 && <button type="button" onClick={() => maj({ questions: questions.map((x) => ({ ...x })) })}>Modifier les questions proposées</button>}
          {c.questions.length < 10 && <button type="button" onClick={() => maj({ questions: [...c.questions, { q: '', r: '' }] })}><Icone nom="ajout" />Ajouter une question</button>}
        </div>
      </section>

      <section className="carte-reglage">
        <h2><Icone nom="entreprise" />Services et sections affichés</h2>
        <fieldset><legend>Services</legend><div className="rang">{services.map((n, i) => <label className="coche" key={n}><input type="checkbox" checked={c.services[i]} onChange={(e) => maj({ services: c.services.map((v, j) => (j === i ? e.target.checked : v)) })} />{n}</label>)}</div></fieldset>
        <fieldset><legend>Sections</legend><div className="rang">{(Object.keys(SECTIONS) as (keyof typeof SECTIONS)[]).map((k) => <label className="coche" key={k}><input type="checkbox" checked={c.sections[k]} onChange={(e) => maj({ sections: { ...c.sections, [k]: e.target.checked } })} />{SECTIONS[k]}</label>)}</div></fieldset>
      </section>

      <div className="barre-action"><button className="or" disabled={attente}>{attente ? 'Un instant…' : 'Enregistrer et publier'}</button><p role="status" className={etat?.erreur ? 'erreur' : 'ok'}>{!attente && (etat?.erreur ?? etat?.ok)}</p></div>
    </form>
  );
}
