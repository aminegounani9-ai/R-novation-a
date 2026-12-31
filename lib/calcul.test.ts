import { describe, expect, it } from 'vitest';
import { lireNombre, marge, totaux } from './calcul';
import { montantEnLettres } from './lettres';
import { ajouterJours, da, numeroWhatsApp, slug } from './format';

const l = (quantite: number, prix: number, cout: number | null = null) => ({ designation: '', unite: 'm²', quantite, prix, cout });

describe('totaux', () => {
  it('applique remise, TVA et acompte', () => {
    expect(totaux({ remise: 500, tva_pct: 19, acompte_pct: 40 }, [l(70, 300), l(70, 550), l(20.5, 2000)]))
      .toEqual({ brut: 100500, remise: 500, ht: 100000, tva: 19000, ttc: 119000, acompte: 47600 });
  });
  it('ne descend jamais sous zéro', () => expect(totaux({ remise: 900, tva_pct: 0, acompte_pct: 0 }, [l(1, 100)]).ttc).toBe(0));
  it('ne montre la marge que si chaque coût est connu', () => {
    expect(marge(1000, [l(10, 100, 60)])).toBe(400);
    expect(marge(1000, [l(10, 100, 60), l(1, 5)])).toBeNull();
  });
});

describe('saisie', () => {
  it.each([['1 250,50', 1250.5], ['20.5', 20.5], ['0', 0], ['', null], ['-5', null], ['12a', null], ['1.2.3', null]])('%s', (t, n) => expect(lireNombre(t)).toBe(n));
  it('formate', () => {
    expect(da(1234567.5)).toBe('1\u00a0234\u00a0567,50\u00a0DA');
    expect(numeroWhatsApp('0550 12 34 56')).toBe('213550123456');
    expect(numeroWhatsApp('+213 550 12 34 56')).toBe('213550123456');
    expect(slug('Salon à Kouba, été')).toBe('salon-a-kouba-ete');
    expect(ajouterJours('2026-12-30', 15)).toBe('2027-01-14');
  });
});

describe('montant en lettres', () => {
  it.each([
    [0, 'Zéro dinar algérien'], [1, 'Un dinar algérien'], [71, 'Soixante et onze dinars algériens'], [80, 'Quatre-vingts dinars algériens'],
    [81, 'Quatre-vingt-un dinars algériens'], [200, 'Deux cents dinars algériens'], [80000, 'Quatre-vingt mille dinars algériens'],
    [200000, 'Deux cent mille dinars algériens'], [1000000, 'Un million de dinars algériens'],
    [2300091, 'Deux millions trois cent mille quatre-vingt-onze dinars algériens'],
    [1234.5, 'Mille deux cent trente-quatre dinars algériens et cinquante centimes'],
  ])('%d', (n, texte) => expect(montantEnLettres(n)).toBe(texte));
});
