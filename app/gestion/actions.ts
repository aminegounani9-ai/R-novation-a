'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import type { Etat } from '@/app/actions';
import { lireNombre } from '@/lib/calcul';
import { ajouterJours, aujourdhui, slug } from '@/lib/format';
import { lire, membre } from '@/lib/supabase';
import { idYoutube, normaliser, type SiteContenu } from '@/lib/site-contenu';
import { STATUTS, STATUTS_DEMANDE, type Demande, type Doc, type Ligne, type TypeDocument } from '@/lib/types';

const texte = (f: FormData, k: string) => String(f.get(k) ?? '').trim();
const ECHEC = "L'enregistrement a échoué. Vérifiez la connexion et réessayez.";
const estDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
const journal = (e: { message: string }) => { console.error(e.message); return { erreur: ECHEC }; };

export type SaisieLigne = { designation: string; unite: string; quantite: string; prix: string; cout: string };
export type SaisieDocument = Omit<Doc, 'numero' | 'jeton' | 'envoye_le' | 'remise' | 'acompte_pct' | 'source_id'> & { remise: string; acompte_pct: string };

export async function enregistrerDocument(d: SaisieDocument, lignes: SaisieLigne[]): Promise<Etat> {
  const { db } = await membre();
  const remise = lireNombre(d.remise || '0'), acompte = lireNombre(d.acompte_pct || '0');
  if (!(d.statut in STATUTS) || !estDate(d.date) || !estDate(d.valable_jusqu_au)) return { erreur: 'Vérifiez les dates et le statut.' };
  if (d.valable_jusqu_au < d.date) return { erreur: 'La date de validité est avant la date du document.' };
  if (remise === null) return { erreur: 'La remise doit être un nombre positif.' };
  if (acompte === null || acompte > 100) return { erreur: "L'acompte doit être entre 0 et 100 %." };
  const l = [];
  for (const [i, x] of lignes.entries()) {
    const quantite = lireNombre(x.quantite || '0'), prix = lireNombre(x.prix || '0'), cout = x.cout ? lireNombre(x.cout) : null;
    if (quantite === null || prix === null || (x.cout && cout === null)) return { erreur: `Ligne ${i + 1} : la quantité, le prix et le coût doivent être des nombres positifs.` };
    if (!x.designation.trim()) return { erreur: `Ligne ${i + 1} : écrivez la désignation.` };
    l.push({ designation: x.designation.trim(), unite: x.unite, quantite, prix, cout });
  }
  if (d.statut !== 'brouillon' && (!l.length || !d.client_nom.trim())) return { erreur: 'Ajoutez un client et au moins une prestation avant de quitter le statut Brouillon.' };
  const { error } = await db.rpc('enregistrer_document', { d: { ...d, remise, acompte_pct: acompte }, l });
  if (error) return journal(error);
  revalidatePath('/gestion', 'layout');
  return { ok: 'Enregistré' };
}

type Depart = { type: TypeDocument; client?: { id: string; nom: string; telephone: string; adresse: string; nif: string }; source?: Doc; lignes?: Ligne[]; prefill?: Partial<Doc> };

async function creer({ type, client, source, lignes = [], prefill }: Depart) {
  const { db, entreprise: e } = await membre();
  const date = aujourdhui();
  const d = {
    type, statut: 'brouillon', date, valable_jusqu_au: ajouterJours(date, e.validite_jours), source_id: source?.id ?? null,
    client_id: source?.client_id ?? client?.id ?? null, client_nom: source?.client_nom ?? client?.nom ?? '',
    client_telephone: source?.client_telephone ?? client?.telephone ?? '', client_adresse: source?.client_adresse ?? client?.adresse ?? '',
    client_nif: source?.client_nif ?? client?.nif ?? '', chantier: source?.chantier ?? '', delai: source?.delai ?? '', notes: source?.notes ?? e.conditions,
    remise: source?.remise ?? 0, tva_pct: source?.tva_pct ?? e.tva_pct, acompte_pct: source?.acompte_pct ?? e.acompte_pct, ...prefill,
  };
  const id = lire<string>(await db.rpc('enregistrer_document', { d, l: lignes }));
  revalidatePath('/gestion', 'layout');
  redirect(`/gestion/documents/${id}`);
}

export async function nouveauDocument(f: FormData) {
  const { db } = await membre();
  const type = texte(f, 'type') === 'proforma' ? 'proforma' : 'devis';
  const id = texte(f, 'client');
  const client = id ? lire<Depart['client'] | null>(await db.from('clients').select('id, nom, telephone, adresse, nif').eq('id', id).maybeSingle()) ?? undefined : undefined;
  await creer({ type, client });
}

export async function copierDocument(f: FormData) {
  const { db } = await membre();
  const id = texte(f, 'id');
  const source = lire<Doc>(await db.from('documents').select('*').eq('id', id).single());
  const lignes = lire<Ligne[]>(await db.from('lignes').select('designation, unite, quantite, prix, cout').eq('document_id', id).order('position'));
  await creer({ type: texte(f, 'type') === 'proforma' ? 'proforma' : source.type, source, lignes });
}

export async function supprimerDocument(id: string) {
  const { db } = await membre();
  lire(await db.from('documents').delete().eq('id', id));
  revalidatePath('/gestion', 'layout');
  redirect('/gestion/documents');
}

export async function ajouterPaiement(_: Etat, f: FormData): Promise<Etat> {
  const { db } = await membre();
  const montant = lireNombre(texte(f, 'montant')), date = texte(f, 'date');
  if (!montant || !estDate(date)) return { erreur: 'Indiquez un montant et une date.' };
  const { error } = await db.from('paiements').insert({ document_id: texte(f, 'document'), montant, date, mode: texte(f, 'mode') });
  if (error) return journal(error);
  revalidatePath('/gestion', 'layout');
  return { ok: 'Paiement ajouté' };
}

export async function supprimerPaiement(id: string) {
  const { db } = await membre();
  lire(await db.from('paiements').delete().eq('id', id));
  revalidatePath('/gestion', 'layout');
}

export async function enregistrerClient(_: Etat, f: FormData): Promise<Etat> {
  const { db } = await membre();
  const id = texte(f, 'id');
  const c = Object.fromEntries(['nom', 'telephone', 'email', 'adresse', 'nif', 'source', 'notes'].map((k) => [k, texte(f, k)]));
  if (!c.nom) return { erreur: 'Le nom est obligatoire.' };
  const r = id ? await db.from('clients').update(c).eq('id', id) : await db.from('clients').insert(c).select('id').single();
  if (r.error) return journal(r.error);
  revalidatePath('/gestion', 'layout');
  if (!id) redirect(`/gestion/clients/${(r.data as unknown as { id: string }).id}`);
  return { ok: 'Enregistré' };
}

export async function supprimerClient(id: string) {
  const { db } = await membre();
  lire(await db.from('clients').delete().eq('id', id));
  revalidatePath('/gestion', 'layout');
  redirect('/gestion/clients');
}

export async function enregistrerPrestation(_: Etat, f: FormData): Promise<Etat> {
  const { db } = await membre();
  const id = texte(f, 'id'), prix = lireNombre(texte(f, 'prix')), c = texte(f, 'cout'), cout = c ? lireNombre(c) : null;
  if (!texte(f, 'designation') || prix === null || (c && cout === null)) return { erreur: 'Indiquez une désignation et des montants positifs.' };
  const p = { designation: texte(f, 'designation'), unite: texte(f, 'unite'), prix, cout };
  const { error } = id ? await db.from('prestations').update(p).eq('id', id) : await db.from('prestations').insert(p);
  if (error) return journal(error);
  revalidatePath('/gestion/prestations');
  return { ok: 'Enregistré' };
}

export async function supprimerPrestation(id: string) {
  const { db } = await membre();
  lire(await db.from('prestations').delete().eq('id', id));
  revalidatePath('/gestion/prestations');
}

export async function statutDemande(id: string, statut: string) {
  const { db } = await membre();
  if (!(statut in STATUTS_DEMANDE)) throw new Error('Statut inconnu');
  lire(await db.from('demandes').update({ statut }).eq('id', id));
  revalidatePath('/gestion', 'layout');
}

export async function supprimerDemande(id: string) {
  const { db } = await membre();
  lire(await db.from('demandes').delete().eq('id', id));
  revalidatePath('/gestion', 'layout');
}

/** Transforme une demande du site en client et en devis brouillon. */
export async function devisDepuisDemande(id: string) {
  const { db } = await membre();
  const x = lire<Demande>(await db.from('demandes').select('*').eq('id', id).single());
  const client = lire<{ id: string; nom: string; telephone: string; adresse: string; nif: string }>(await db.from('clients')
    .insert({ nom: x.nom || `Demande de ${x.commune}`, telephone: x.telephone, adresse: x.commune, source: 'Site web', notes: x.message })
    .select('id, nom, telephone, adresse, nif').single());
  lire(await db.from('demandes').update({ statut: 'devis' }).eq('id', id));
  await creer({ type: 'devis', client, prefill: { chantier: [x.travaux.join(', '), x.surface && `${x.surface} m²`].filter(Boolean).join(', ') } });
}

export async function enregistrerEntreprise(_: Etat, f: FormData): Promise<Etat> {
  const { db } = await membre();
  const champs = ['nom', 'activite', 'adresse', 'ville', 'telephone', 'whatsapp', 'email', 'rc', 'nif', 'nis', 'ai', 'rib', 'conditions'];
  const validite = Number(texte(f, 'validite_jours')), acompte = lireNombre(texte(f, 'acompte_pct')), tva = Number(texte(f, 'tva_pct'));
  if (!texte(f, 'nom')) return { erreur: 'Le nom commercial est obligatoire.' };
  if (!Number.isInteger(validite) || validite < 1 || validite > 365) return { erreur: 'La validité doit être entre 1 et 365 jours.' };
  if (acompte === null || acompte > 100 || ![0, 9, 19].includes(tva)) return { erreur: "Vérifiez l'acompte et la TVA." };
  const { error } = await db.from('entreprise').update({ ...Object.fromEntries(champs.map((k) => [k, texte(f, k)])), validite_jours: validite, acompte_pct: acompte, tva_pct: tva }).eq('id', 1);
  if (error) return journal(error);
  revalidatePath('/', 'layout');
  return { ok: 'Enregistré' };
}

export async function enregistrerRealisation(_: Etat, f: FormData): Promise<Etat> {
  const { db } = await membre();
  const id = texte(f, 'id'), titre = texte(f, 'titre'), publie = f.get('publie') === 'on';
  if (!titre) return { erreur: 'Donnez un titre à cette réalisation.' };
  const r = { titre, publie, travaux: f.getAll('travaux').map(String), ...Object.fromEntries(['description', 'ville', 'surface', 'duree'].map((k) => [k, texte(f, k)])) };
  if (!id) {
    const n = await db.from('realisations').insert({ ...r, publie: false, slug: `${slug(titre) || 'chantier'}-${crypto.randomUUID().slice(0, 6)}` }).select('id').single();
    if (n.error) return journal(n.error);
    redirect(`/gestion/realisations/${n.data.id}`);
  }
  if (publie && !lire<unknown[]>(await db.from('photos').select('id').eq('realisation_id', id).limit(1)).length) return { erreur: 'Ajoutez au moins une photo avant de publier.' };
  const { error } = await db.from('realisations').update(r).eq('id', id);
  if (error) return journal(error);
  revalidatePath('/', 'layout');
  return { ok: publie ? 'Enregistré et visible sur le site' : 'Enregistré, non publié' };
}

export async function supprimerRealisation(id: string) {
  const { db } = await membre();
  const photos = lire<{ chemin: string }[]>(await db.from('photos').select('chemin').eq('realisation_id', id));
  if (photos.length) lire(await db.storage.from('photos').remove(photos.map((p) => p.chemin)));
  lire(await db.from('realisations').delete().eq('id', id));
  revalidatePath('/', 'layout');
  redirect('/gestion/realisations');
}

export async function lierPhoto(realisation: string, chemin: string, moment: string): Promise<Etat> {
  const { db } = await membre();
  const { error } = await db.from('photos').insert({ realisation_id: realisation, chemin, moment });
  if (error) return journal(error);
  revalidatePath('/', 'layout');
  return { ok: 'Photo ajoutée' };
}

export async function supprimerPhoto(id: string) {
  const { db } = await membre();
  const p = lire<{ chemin: string }>(await db.from('photos').select('chemin').eq('id', id).single());
  lire(await db.storage.from('photos').remove([p.chemin]));
  lire(await db.from('photos').delete().eq('id', id));
  revalidatePath('/', 'layout');
}


const MESSAGES_ACCES: Record<string, string> = { '42501': 'Seul le propriétaire gère les utilisateurs.', '23514': '' };

export async function ajouterUtilisateur(_: Etat, f: FormData): Promise<Etat> {
  const { db } = await membre();
  const email = texte(f, 'email').toLowerCase(), role = texte(f, 'role') === 'admin' ? 'admin' : 'membre';
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { erreur: "Écrivez une adresse e-mail valide." };
  const { error } = await db.rpc('ajouter_utilisateur', { p_email: email, p_nom: texte(f, 'nom'), p_role: role });
  if (error) return error.code && error.code in MESSAGES_ACCES ? { erreur: MESSAGES_ACCES[error.code] || error.message } : journal(error);
  revalidatePath('/gestion/utilisateurs');
  return { ok: `Accès ouvert pour ${email}` };
}

export async function retirerUtilisateur(email: string) {
  const { db } = await membre();
  const { error } = await db.rpc('retirer_utilisateur', { p_email: email });
  if (error) throw new Error(error.message);
  revalidatePath('/gestion/utilisateurs');
}

export async function enregistrerSite(contenu: SiteContenu): Promise<Etat> {
  const { db } = await membre();
  const c = normaliser(contenu);
  if (c.video && !idYoutube(c.video) && !/^site\/[\w-]+\.(mp4|webm|mov)$/.test(c.video)) return { erreur: 'Le lien de la vidéo doit être un lien YouTube.' };
  const { data, error } = await db.from('site').update({ contenu: c, modifie_le: new Date().toISOString() }).eq('id', 1).select('id');
  if (error) return error.code === '42P01' || error.code === 'PGRST205' ? { erreur: 'La base doit d’abord être mise à jour (fichier SQL « Mon site »).' } : journal(error);
  if (!data?.length) return { erreur: 'Enregistrement refusé. Reconnectez-vous puis réessayez.' };
  revalidatePath('/', 'layout');
  return { ok: 'Site mis à jour' };
}
