import { Document, Image, Page, StyleSheet, Text, View } from '@react-pdf/renderer';

/** PDF des plans (2D, 3D) : une page A4 paysage par vue, fabriqué dans le navigateur. */
const s = StyleSheet.create({
  page: { padding: 28, fontFamily: 'Helvetica', color: '#0f1b3d' },
  tete: { flexDirection: 'row', justifyContent: 'space-between', borderBottomWidth: 2, borderBottomColor: '#2340e8', paddingBottom: 8, marginBottom: 14 },
  titre: { fontSize: 16, fontFamily: 'Helvetica-Bold' },
  petit: { fontSize: 10, color: '#5d6782' },
  cadre: { flexGrow: 1, alignItems: 'center', justifyContent: 'center' },
});

export type VuePdf = { nom: string; src: string; w: number; h: number };
export function PlansPdf({ vues, titre, entreprise }: { vues: VuePdf[]; titre: string; entreprise: string }) {
  return (
    <Document title={`Plan ${titre}`} author={entreprise}>
      {vues.map((v) => (
        <Page key={v.nom} size="A4" orientation="landscape" style={s.page}>
          <View style={s.tete}><Text style={s.titre}>{titre || 'Plan du logement'}</Text><Text style={s.petit}>{entreprise}, {v.nom}</Text></View>
          <View style={s.cadre}><Image src={v.src} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} /></View>
        </Page>
      ))}
    </Document>
  );
}
