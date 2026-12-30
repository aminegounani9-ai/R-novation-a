const UNITES = 'zéro un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize dix-sept dix-huit dix-neuf'.split(' ');
const DIZAINES = ['', '', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante'];

/** `accord` : « quatre-vingts » et « cents » prennent un s, sauf devant « mille ». */
function sousCent(n: number, accord: boolean): string {
  if (n < 20) return UNITES[n];
  if (n < 70) {
    const u = n % 10;
    return DIZAINES[Math.floor(n / 10)] + (u === 1 ? ' et un' : u ? `-${UNITES[u]}` : '');
  }
  if (n < 80) return n === 71 ? 'soixante et onze' : `soixante-${UNITES[n - 60]}`;
  if (n === 80) return accord ? 'quatre-vingts' : 'quatre-vingt';
  return `quatre-vingt-${UNITES[n - 80]}`;
}

function sousMille(n: number, accord: boolean): string {
  const c = Math.floor(n / 100), r = n % 100;
  const cent = c ? `${c > 1 ? `${UNITES[c]} ` : ''}cent${c > 1 && !r && accord ? 's' : ''}` : '';
  return [cent, r ? sousCent(r, accord) : ''].filter(Boolean).join(' ');
}

function entier(n: number): string {
  if (!n) return 'zéro';
  const mots: string[] = [];
  for (const [valeur, nom] of [[1e9, 'milliard'], [1e6, 'million']] as const) {
    const q = Math.floor(n / valeur);
    if (q) mots.push(`${sousMille(q, true)} ${nom}${q > 1 ? 's' : ''}`);
    n %= valeur;
  }
  const m = Math.floor(n / 1000);
  if (m) mots.push(m > 1 ? `${sousMille(m, false)} mille` : 'mille');
  if (n % 1000) mots.push(sousMille(n % 1000, true));
  return mots.join(' ');
}

export function montantEnLettres(montant: number): string {
  const total = Math.round(montant * 100), da = Math.floor(total / 100), c = total % 100;
  const mots = entier(da);
  return mots[0].toUpperCase() + mots.slice(1)
    + (da >= 1e6 && da % 1e6 === 0 ? ' de' : '') + (da > 1 ? ' dinars algériens' : ' dinar algérien')
    + (c ? ` et ${entier(c)} centime${c > 1 ? 's' : ''}` : '');
}
