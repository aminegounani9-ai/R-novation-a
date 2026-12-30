import 'server-only';
import path from 'node:path';
import { Document, Font, Page, StyleSheet, Text, View, renderToBuffer } from '@react-pdf/renderer';
import { totaux } from './calcul';
import { da, dateFr, quantite } from './format';
import { montantEnLettres } from './lettres';
import { TITRES, type Partage } from './types';

const police = (f: string) => path.join(process.cwd(), 'assets/fonts', f);
Font.register({ family: 'Archivo', fonts: [400, 700, 800].map((w) => ({ src: police(`archivo-latin-${w}-normal.ttf`), fontWeight: w })) });
Font.register({ family: 'Cairo', fonts: [400, 700, 800].map((w) => ({ src: police(`cairo-arabic-${w === 400 ? 400 : 700}-normal.ttf`), fontWeight: w })) });
Font.registerHyphenationCallback((mot) => [mot]);

const BLEU = '#1b3fd6', ENCRE = '#111a3a', CRAIE = '#ffd43a', DOUX = '#eef1fd', GRIS = '#4d5880', FILET = '#c9d1f2', M = 40;
const s = StyleSheet.create({
  page: { fontFamily: ['Archivo', 'Cairo'], fontSize: 9.5, color: ENCRE, paddingTop: 30, paddingBottom: 66 },
  // Pas sur la page : le numéro de page dynamique se décale s'il hérite d'un interligne.
  corps: { fontSize: 9.5, lineHeight: 1.45 },
  tete: { backgroundColor: BLEU, color: '#fff', paddingHorizontal: M, marginTop: -30, paddingTop: 30, paddingBottom: 26, flexDirection: 'row', justifyContent: 'space-between' },
  nom: { fontSize: 20, fontWeight: 800, lineHeight: 1.15, marginBottom: 5 },
  titre: { fontSize: 20, fontWeight: 800, lineHeight: 1.15, textAlign: 'right', marginBottom: 5 },
  numero: { backgroundColor: CRAIE, color: ENCRE, fontWeight: 700, fontSize: 11, paddingHorizontal: 9, paddingTop: 4, paddingBottom: 2, alignSelf: 'flex-end' },
  infos: { flexDirection: 'row', paddingHorizontal: M, paddingVertical: 20, gap: 24 },
  label: { color: GRIS, fontSize: 8.5, marginBottom: 2 },
  fort: { fontWeight: 700, fontSize: 11 },
  ligne: { flexDirection: 'row', marginHorizontal: M, paddingVertical: 7, paddingHorizontal: 8, borderBottomWidth: 0.7, borderBottomColor: FILET, gap: 8 },
  entete: { backgroundColor: ENCRE, color: '#fff', fontWeight: 700, fontSize: 8.5, borderBottomWidth: 0, marginTop: 0 },
  c1: { flex: 1 }, c2: { width: 44, textAlign: 'right' }, c3: { width: 42 }, c4: { width: 76, textAlign: 'right' }, c5: { width: 86, textAlign: 'right' },
  bas: { flexDirection: 'row', marginHorizontal: M, marginTop: 16, gap: 28 },
  total: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3, paddingHorizontal: 10 },
  grand: { backgroundColor: BLEU, color: '#fff', fontWeight: 800, fontSize: 13, paddingTop: 9, paddingBottom: 7, marginTop: 4 },
  signature: { flex: 1, height: 84, borderWidth: 0.8, borderColor: FILET, padding: 9 },
  pied: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 52, paddingHorizontal: M, paddingTop: 10, color: GRIS, fontSize: 7.5, flexDirection: 'row', justifyContent: 'space-between', gap: 20 },
});
const joindre = (...x: (string | false)[]) => x.filter(Boolean).join('   ');

function Feuille({ document: d, lignes, entreprise: e }: Partage) {
  const t = totaux(d, lignes), taxe = d.tva_pct > 0;
  const ids = joindre(e.rc && `RC ${e.rc}`, e.nif && `NIF ${e.nif}`, e.nis && `NIS ${e.nis}`, e.ai && `AI ${e.ai}`);
  return (
    <Document title={`${TITRES[d.type]} ${d.numero}`} author={e.nom} language="fr">
      <Page size="A4" style={s.page}>
        <View style={s.corps}>
        <View style={s.tete}>
          <View style={{ width: 290 }}>
            <Text style={s.nom}>{e.nom}</Text>
            {[e.activite, [e.adresse, e.ville].filter(Boolean).join(', '), joindre(e.telephone, e.email)].filter(Boolean).map((x, i) => <Text key={i}>{x}</Text>)}
          </View>
          <View><Text style={s.titre}>{TITRES[d.type]}</Text><Text style={s.numero}>{d.numero}</Text></View>
        </View>
        <View style={s.infos}>
          <View style={{ flex: 1.3 }}>
            <Text style={s.label}>Client</Text><Text style={s.fort}>{d.client_nom || ' '}</Text>
            {[d.client_adresse, d.client_telephone, d.client_nif && `NIF ${d.client_nif}`].filter(Boolean).map((x, i) => <Text key={i}>{x}</Text>)}
          </View>
          <View style={{ flex: 1.2 }}><Text style={s.label}>Chantier</Text><Text>{d.chantier || 'À préciser'}</Text>{d.delai ? <Text>Durée : {d.delai}</Text> : null}</View>
          <View style={{ flex: 0.8 }}><Text style={s.label}>Date</Text><Text>{dateFr(d.date)}</Text><Text style={[s.label, { marginTop: 5 }]}>Valable jusqu'au</Text><Text style={{ fontWeight: 700 }}>{dateFr(d.valable_jusqu_au)}</Text></View>
        </View>
        <View>
        <View style={[s.ligne, s.entete]} fixed>
          <Text style={s.c1}>Désignation</Text><Text style={s.c2}>Quantité</Text><Text style={s.c3}>Unité</Text>
          <Text style={s.c4}>{taxe ? 'Prix unit. HT' : 'Prix unitaire'}</Text><Text style={s.c5}>{taxe ? 'Montant HT' : 'Montant'}</Text>
        </View>
        {lignes.map((l, i) => (
          <View key={i} style={s.ligne} wrap={false}>
            <Text style={s.c1}>{l.designation}</Text><Text style={s.c2}>{quantite(l.quantite)}</Text><Text style={s.c3}>{l.unite}</Text>
            <Text style={s.c4}>{da(l.prix)}</Text><Text style={[s.c5, { fontWeight: 700 }]}>{da(l.quantite * l.prix)}</Text>
          </View>
        ))}
        </View>
        <View style={s.bas} wrap={false}>
          <View style={{ flex: 1 }}>
            <Text style={s.label}>{d.type === 'devis' ? 'Arrêté le présent devis à la somme de' : 'Arrêtée la présente facture proforma à la somme de'}</Text>
            <Text style={{ fontWeight: 700 }}>{montantEnLettres(t.ttc)}{taxe ? ' TTC' : ''}.</Text>
          </View>
          <View style={{ width: 236 }}>
            {t.remise > 0 && <><View style={s.total}><Text>Total des travaux</Text><Text>{da(t.brut)}</Text></View><View style={s.total}><Text>Remise</Text><Text>{da(-t.remise)}</Text></View></>}
            {taxe && <><View style={s.total}><Text>Total HT</Text><Text>{da(t.ht)}</Text></View><View style={s.total}><Text>TVA {d.tva_pct} %</Text><Text>{da(t.tva)}</Text></View></>}
            <View style={[s.total, s.grand]}><Text>{taxe ? 'Total TTC' : 'Total à payer'}</Text><Text>{da(t.ttc)}</Text></View>
          </View>
        </View>
        <View style={{ marginHorizontal: M, marginTop: 18, backgroundColor: DOUX, padding: 12 }} wrap={false}>
          <Text style={{ fontWeight: 700, marginBottom: 3 }}>Conditions</Text>
          {!taxe && <Text>TVA non facturée.</Text>}
          {t.acompte > 0 && <Text>Acompte à la commande : {quantite(d.acompte_pct)} %, soit {da(t.acompte)}.</Text>}
          {e.rib ? <Text>Règlement : {e.rib}</Text> : null}
          {d.notes.split('\n').filter((x) => x.trim()).map((x, i) => <Text key={i}>{x}</Text>)}
        </View>
        <View style={{ flexDirection: 'row', gap: 14, marginHorizontal: M, marginTop: 16 }} wrap={false}>
          <View style={s.signature}><Text style={{ fontWeight: 700 }}>Le client</Text><Text style={s.label}>Bon pour accord, date et signature</Text></View>
          <View style={s.signature}><Text style={{ fontWeight: 700 }}>L'entreprise</Text><Text style={s.label}>Cachet et signature</Text></View>
        </View>
        </View>
        <View style={s.pied} fixed>
          <View style={{ flex: 1 }}><Text>{ids}</Text><Text>{d.type === 'proforma' ? 'Document non comptable, sans valeur de facture.' : 'Devis sans valeur de facture.'}</Text></View>
          <Text style={{ width: 110, height: 12, textAlign: 'right' }} render={({ pageNumber, totalPages }) => `${d.numero}, page ${pageNumber}/${totalPages}`} />
        </View>
      </Page>
    </Document>
  );
}

/** Réponse HTTP contenant le PDF, partagée par l'espace de gestion et le lien client. */
export async function reponsePdf(p: Partage) {
  const nom = `${p.document.numero} ${p.document.client_nom}`.trim();
  const ascii = nom.normalize('NFD').replace(/[^\w .-]/g, '');
  return new Response(new Uint8Array(await renderToBuffer(<Feuille {...p} />)), {
    headers: {
      'Content-Type': 'application/pdf', 'Cache-Control': 'private, no-store',
      'Content-Disposition': `inline; filename="${ascii}.pdf"; filename*=UTF-8''${encodeURIComponent(nom)}.pdf`,
    },
  });
}
