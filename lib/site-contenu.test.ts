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
