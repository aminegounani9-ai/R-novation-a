import { describe, expect, it } from 'vitest';
import { idYoutube, normaliser } from './site-contenu';

describe('contenu du site', () => {
  it('reprend les valeurs par défaut', () => {
    const c = normaliser(null);
    expect(c.services).toHaveLength(8);
    expect(c.services.every(Boolean)).toBe(true);
    expect(c.chiffres).toHaveLength(3);
    expect(c.sections.avis).toBe(true);
  });
  it('borne et filtre', () => {
    const c = normaliser({ titre_fr: 'x'.repeat(500), avis: [{ nom: 'A', texte: 'Bien', note: 9 }, { nom: '', texte: 'vide' }], services: [false], sections: { etapes: false } });
    expect(c.titre_fr).toHaveLength(120);
    expect(c.avis).toEqual([{ nom: 'A', ville: '', texte: 'Bien', note: 5 }]);
    expect(c.services[0]).toBe(false);
    expect(c.services[1]).toBe(true);
    expect(c.sections.etapes).toBe(false);
  });
  it('lit les liens YouTube', () => {
    expect(idYoutube('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(idYoutube('https://youtu.be/dQw4w9WgXcQ?si=1')).toBe('dQw4w9WgXcQ');
    expect(idYoutube('https://youtube.com/shorts/dQw4w9WgXcQ')).toBe('dQw4w9WgXcQ');
    expect(idYoutube('https://exemple.com')).toBeNull();
  });
});

describe('réglages du site en plus', () => {
  it('garde questions, zones, horaires et une couleur connue', () => {
    const c = normaliser({ questions: [{ q: 'Délai ?', r: '2 semaines' }, { q: '', r: 'x' }], zones: ' Alger ', horaires: '8h-18h', couleur: 'vert' });
    expect(c.questions).toEqual([{ q: 'Délai ?', r: '2 semaines' }]);
    expect([c.zones, c.horaires, c.couleur]).toEqual(['Alger', '8h-18h', 'vert']);
    expect(normaliser({ couleur: 'rose' }).couleur).toBe('bleu');
  });
});
