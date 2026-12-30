import type { Metadata } from 'next';
import { devisDepuisDemande, supprimerDemande } from '../actions';
import { Confirmer } from '@/components/confirmer';
import { ChoixStatut } from '@/components/statut-demande';
import { dateFr, lienWhatsApp } from '@/lib/format';
import { lire, membre } from '@/lib/supabase';
import type { Demande } from '@/lib/types';

export const metadata: Metadata = { title: 'Demandes' };

export default async function Demandes() {
  const { db } = await membre();
  const liste = lire<Demande[]>(await db.from('demandes').select('*').order('cree_le', { ascending: false }).limit(200));
  return (
    <>
      <div className="titre"><h1>Demandes du site</h1></div>
      {!liste.length && <p className="vide">Les demandes de devis envoyées depuis votre site arrivent ici, même si le client n'a pas terminé son message WhatsApp.</p>}
      {liste.map((d) => (
        <article className={`demande ${d.statut}`} key={d.id}>
          <h2 dir="auto">{d.nom || 'Sans nom'}, {d.commune}</h2><p className="note">Reçue le {dateFr(d.cree_le)}{d.debut && `, début souhaité : ${d.debut.toLowerCase()}`}</p>
          <p><b>{d.travaux.join(', ')}</b>{d.surface && `, ${d.surface} m²`}</p>{d.message && <p dir="auto" style={{ whiteSpace: 'pre-line' }}>{d.message}</p>}
          <div className="rang"><ChoixStatut id={d.id} statut={d.statut} />
            {d.telephone && <a className="btn" href={lienWhatsApp(d.telephone, `Bonjour ${d.nom}, merci pour votre demande de devis. `)} target="_blank" rel="noopener">WhatsApp {d.telephone}</a>}
            <form action={devisDepuisDemande.bind(null, d.id)}><button className="or">Créer le devis</button></form>
            <Confirmer question="Supprimer cette demande ?" action={supprimerDemande.bind(null, d.id)} /></div>
        </article>
      ))}
    </>
  );
}
