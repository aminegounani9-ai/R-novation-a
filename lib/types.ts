export type TypeDocument = 'devis' | 'proforma';
export const STATUTS = { brouillon: 'Brouillon', envoye: 'Envoyé', accepte: 'Accepté', termine: 'Terminé', refuse: 'Refusé' } as const;
export type Statut = keyof typeof STATUTS;
export const STATUTS_DEMANDE = { nouvelle: 'Nouvelle', contactee: 'Contactée', visite: 'Visite prévue', devis: 'Devis fait', perdue: 'Sans suite' } as const;
export type StatutDemande = keyof typeof STATUTS_DEMANDE;
export const TITRES: Record<TypeDocument, string> = { devis: 'Devis', proforma: 'Facture proforma' };
export const UNITES = ['m²', 'ml', 'pièce', 'jour', 'forfait'];
export const TRAVAUX = ['Peinture', 'Faux plafond BA13', 'Cloison BA13', 'Électricité', 'Plomberie', 'Carrelage', 'Menuiserie', 'Climatisation', 'Rénovation complète'];

export type Entreprise = {
  nom: string; activite: string; adresse: string; ville: string; telephone: string; whatsapp: string; email: string;
  rc: string; nif: string; nis: string; ai: string; rib: string;
  validite_jours: number; acompte_pct: number; tva_pct: number; conditions: string;
};
export type EntreprisePublique = Pick<Entreprise, 'nom' | 'activite' | 'ville' | 'telephone' | 'whatsapp' | 'email'>;
export type Client = { id: string; nom: string; telephone: string; email: string; adresse: string; nif: string; source: string; notes: string };
export type Prestation = { id: string; designation: string; unite: string; prix: number; cout: number | null };
export type LignePublique = { designation: string; unite: string; quantite: number; prix: number };
export type Ligne = LignePublique & { cout: number | null };
export type DocumentPublic = {
  type: TypeDocument; numero: string; statut: Statut; date: string; valable_jusqu_au: string;
  client_nom: string; client_telephone: string; client_adresse: string; client_nif: string;
  chantier: string; delai: string; notes: string; remise: number; tva_pct: number; acompte_pct: number;
};
export type Doc = DocumentPublic & { id: string; client_id: string | null; source_id: string | null; jeton: string; envoye_le: string | null };
export type Paiement = { id: string; document_id: string; montant: number; date: string; mode: string };
export type Demande = {
  id: string; nom: string; telephone: string; commune: string; travaux: string[]; surface: string;
  debut: string; message: string; statut: StatutDemande; cree_le: string;
};
export type Realisation = {
  id: string; slug: string; titre: string; description: string; ville: string; surface: string; duree: string; travaux: string[]; publie: boolean;
};
export type Photo = { id: string; realisation_id: string; chemin: string; moment: 'avant' | 'pendant' | 'apres' };
export type Partage = { document: DocumentPublic; lignes: LignePublique[]; entreprise: Entreprise };
