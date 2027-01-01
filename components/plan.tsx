import { surfaces, type Ouverture, type Piece } from '@/lib/metre';

/** Plan coté des pièces, vue de dessus. Unités : mètres, converties en pixels par l'échelle E. */
const E = 60, MUR = 0.12, MARGE = 1.1;
const m = (n: number) => `${n.toFixed(2).replace('.', ',')} m`;

type Place = { p: Piece; x: number; y: number };
/** Range les pièces en rangées, comme sur une planche. */
function ranger(pieces: Piece[], largeurMax: number) {
  const places: Place[] = []; let x = 0, y = 0, haut = 0, larg = 0;
  for (const p of pieces) {
    const w = Math.max(p.longueur, 0.5), h = Math.max(p.largeur, 0.5);
    if (x > 0 && x + w > largeurMax) { x = 0; y += haut + MARGE; haut = 0; }
    places.push({ p, x, y }); x += w + MARGE; haut = Math.max(haut, h); larg = Math.max(larg, x - MARGE);
  }
  return { places, largeur: larg, hauteur: y + haut };
}

function Cote({ x1, y1, x2, y2, texte, vertical }: { x1: number; y1: number; x2: number; y2: number; texte: string; vertical?: boolean }) {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, t = 5;
  return (
    <g className="cote">
      <line x1={x1} y1={y1} x2={x2} y2={y2} />
      {vertical ? <><line x1={x1 - t} y1={y1} x2={x1 + t} y2={y1} /><line x1={x2 - t} y1={y2} x2={x2 + t} y2={y2} /></> : <><line x1={x1} y1={y1 - t} x2={x1} y2={y1 + t} /><line x1={x2} y1={y2 - t} x2={x2} y2={y2 + t} /></>}
      <text x={mx} y={my} transform={vertical ? `rotate(-90 ${mx} ${my})` : undefined} dy={-6} textAnchor="middle">{texte}</text>
    </g>
  );
}

function OuvertureSvg({ o, L, l }: { o: Ouverture; L: number; l: number }) {
  const long = o.mur % 2 === 0 ? L : l, w = Math.min(o.largeur, long), d = Math.min(Math.max(o.position, 0), long - w);
  // Point de départ et direction le long du mur, normale vers l'intérieur.
  const [ax, ay, dx, dy, nx, ny] = [[0, 0, 1, 0, 0, 1], [L, 0, 0, 1, -1, 0], [0, l, 1, 0, 0, -1], [0, 0, 0, 1, 1, 0]][o.mur];
  const x1 = (ax + dx * d) * E, y1 = (ay + dy * d) * E, x2 = (ax + dx * (d + w)) * E, y2 = (ay + dy * (d + w)) * E;
  const ep = MUR * E;
  const trou = <line x1={x1} y1={y1} x2={x2} y2={y2} className="trou" style={{ strokeWidth: ep + 2 }} />;
  if (o.type === 'fenetre') {
    return <g>{trou}{[-0.35, 0, 0.35].map((k) => <line key={k} className="vitre" x1={x1 + nx * k * ep} y1={y1 + ny * k * ep} x2={x2 + nx * k * ep} y2={y2 + ny * k * ep} />)}</g>;
  }
  const px = x2 + nx * w * E, py = y2 + ny * w * E;
  const sens = (dx * ny - dy * nx) > 0 ? 0 : 1;
  return <g>{trou}<line className="battant" x1={x2} y1={y2} x2={px} y2={py} /><path className="arc" d={`M ${x1} ${y1} A ${w * E} ${w * E} 0 0 ${sens} ${px} ${py}`} /></g>;
}

export function Plan({ pieces, titre, client, adresse, entreprise, date }: { pieces: Piece[]; titre: string; client: string; adresse: string; entreprise: string; date: string }) {
  const valides = pieces.filter((p) => p.longueur > 0 && p.largeur > 0);
  const { places, largeur, hauteur } = ranger(valides, 14);
  const bord = 70, cartouche = 96;
  const W = Math.max(largeur * E + bord * 2, 620), H = hauteur * E + bord * 2 + cartouche;
  const total = valides.reduce((s, p) => s + surfaces(p).sol, 0);
  return (
    <svg className="plan" viewBox={`0 0 ${W} ${H}`} xmlns="http://www.w3.org/2000/svg" role="img" aria-label={`Plan : ${titre}`} fontFamily="Arial, Helvetica, sans-serif">
      <style>{`.plan-fond{fill:#fff}.sol{fill:#f4f6fa}.mur{fill:none;stroke:#0f1b3d}.trou{stroke:#fff}.vitre{stroke:#2340e8;stroke-width:1.6}.battant{stroke:#0f1b3d;stroke-width:2}.arc{fill:none;stroke:#0f1b3d;stroke-width:1;stroke-dasharray:4 3}.cote line{stroke:#5d6782;stroke-width:1}.cote text{fill:#5d6782;font-size:13px}.nom{fill:#0f1b3d;font-size:16px;font-weight:700}.aire{fill:#5d6782;font-size:13px}.cart rect{fill:none;stroke:#0f1b3d}.cart text{fill:#0f1b3d;font-size:13px}.cart .g{font-size:17px;font-weight:700}`}</style>
      <rect className="plan-fond" width={W} height={H} />
      {places.map(({ p, x, y }) => {
        const ox = bord + x * E, oy = bord + y * E, L = p.longueur, l = p.largeur, s = surfaces(p);
        return (
          <g key={p.id} transform={`translate(${ox} ${oy})`}>
            <rect className="sol" width={L * E} height={l * E} />
            <rect className="mur" width={L * E} height={l * E} style={{ strokeWidth: MUR * E }} />
            {p.ouvertures.map((o, i) => <OuvertureSvg key={i} o={o} L={L} l={l} />)}
            <text className="nom" x={(L * E) / 2} y={(l * E) / 2 - 4} textAnchor="middle">{p.nom || 'Pièce'}</text>
            <text className="aire" x={(L * E) / 2} y={(l * E) / 2 + 14} textAnchor="middle">{s.sol.toFixed(2).replace('.', ',')} m²{p.hauteur ? `, h. ${m(p.hauteur)}` : ''}</text>
            <Cote x1={0} y1={-24} x2={L * E} y2={-24} texte={m(L)} />
            <Cote x1={-24} y1={0} x2={-24} y2={l * E} texte={m(l)} vertical />
          </g>
        );
      })}
      <g className="cart" transform={`translate(${bord / 2} ${H - cartouche - 12})`}>
        <rect width={W - bord} height={cartouche} rx="6" />
        <text className="g" x="16" y="30">{titre || 'Plan du logement'}</text>
        <text x="16" y="54">{[client, adresse].filter(Boolean).join(', ') || 'Client'}</text>
        <text x="16" y="78">{entreprise}, le {date}</text>
        <text x={W - bord - 16} y="30" textAnchor="end" className="g">{total.toFixed(2).replace('.', ',')} m²</text>
        <text x={W - bord - 16} y="54" textAnchor="end">Surface au sol, {valides.length} pièce{valides.length > 1 ? 's' : ''}</text>
        <text x={W - bord - 16} y="78" textAnchor="end">Cotes intérieures en mètres</text>
      </g>
    </svg>
  );
}
