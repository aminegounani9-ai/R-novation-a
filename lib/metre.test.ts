import { describe, expect, it } from 'vitest';
import { baseProposee, lignesDevis, prixAjuste, quantite, surfaces, totalMetre, type Piece } from './metre';

const salon: Piece = { id: '1', nom: 'Salon', longueur: 5, largeur: 4, hauteur: 2.8, ouvertures: [
  { type: 'porte', mur: 2, largeur: 0.9, hauteur: 2.1, position: 0.5 }, { type: 'fenetre', mur: 0, largeur: 1.5, hauteur: 1.2, position: 1.5 }], travaux: [] };

describe('métré', () => {
  it('calcule les surfaces', () => {
    expect(surfaces(salon)).toEqual({ sol: 20, plafond: 20, perimetre: 18, murs: 46.71, plinthes: 17.1, ouvertures: 3.69 });
  });
  it('calcule les quantités avec chute', () => {
    expect(quantite(salon, { designation: 'Carrelage', unite: 'm²', base: 'sol', quantite: 0, chute: 10, prix: 1200, cout: null })).toBe(22);
    expect(quantite(salon, { designation: 'Peinture', unite: 'm²', base: 'murs_plafond', quantite: 0, chute: 0, prix: 550, cout: null })).toBe(66.71);
    expect(quantite(salon, { designation: 'Spots', unite: 'pièce', base: 'unite', quantite: 6, chute: 0, prix: 700, cout: null })).toBe(6);
  });
  it('ajuste les prix et fait les lignes du devis', () => {
    expect(prixAjuste(550, 10)).toBe(605);
    expect(prixAjuste(550, -20)).toBe(440);
    const p = { ...salon, travaux: [{ designation: 'Peinture', unite: 'm²', base: 'murs_plafond' as const, quantite: 0, chute: 0, prix: 500, cout: 300 }, { designation: 'Vide', unite: 'pièce', base: 'unite' as const, quantite: 0, chute: 0, prix: 100, cout: null }] };
    expect(lignesDevis([p], 10)).toEqual([{ designation: 'Peinture (Salon)', unite: 'm²', quantite: 66.71, prix: 550, cout: 300 }]);
    expect(totalMetre([p], 10)).toBe(36691);
  });
  it('propose une base', () => {
    expect(baseProposee('Faux plafond BA13', 'm²')).toBe('plafond');
    expect(baseProposee('Faïence et carrelage standard', 'm²')).toBe('sol');
    expect(baseProposee('Peinture simple', 'm²')).toBe('murs_plafond');
    expect(baseProposee('Pose de spot LED', 'pièce')).toBe('unite');
    expect(baseProposee('Plinthes', 'ml')).toBe('plinthes');
  });
});

import { metierDe, parMetier } from './metiers';
describe('métiers', () => {
  it('range chaque prestation dans son métier', () => {
    expect(metierDe('Peinture satinée').id).toBe('peinture');
    expect(metierDe('Emplacement climatiseur').id).toBe('climatisation');
    expect(metierDe('Faux plafond BA13').id).toBe('platre');
    expect(metierDe('Installation de WC').id).toBe('plomberie');
    expect(metierDe('Nettoyage de fin de chantier').id).toBe('autre');
    expect(parMetier([{ designation: 'Pose de spot LED' }, { designation: 'Enduit de lissage' }]).map((g) => g.metier.id)).toEqual(['peinture', 'electricite']);
  });
});
