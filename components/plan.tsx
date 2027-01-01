import { surfaces, type Mur, type Ouverture, type Piece } from '@/lib/metre';

/** Plan coté des pièces, vue de dessus. Unités : mètres, converties en pixels par l'échelle E. */
const E = 60, MUR = 0.12, MARGE = 1.1;
const m = (n: number) => `${n.toFixed(2).replace('.', ',')} m`;

type Place = { p: Piece; x: number; y: number };
/** Range les pièces en rangées, comme sur une planche. */
export function ranger(pieces: Piece[], largeurMax: number) {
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
    <svg className="plan" viewBox={`0 0 ${W} ${H}`} xmlns="http://www.w3.org/2000/svg" role="img" aria-label={`Plan : ${titre}`} data-vue="2d" fontFamily="Arial, Helvetica, sans-serif">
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
      <Cartouche W={W} H={H} bord={bord} hauteur={cartouche} titre={titre} client={client} adresse={adresse} entreprise={entreprise} date={date} total={total} n={valides.length} />
    </svg>
  );
}

type Infos = { titre: string; client: string; adresse: string; entreprise: string; date: string };
function Cartouche({ W, H, bord, hauteur, titre, client, adresse, entreprise, date, total, n, vue = 'Cotes intérieures en mètres' }: Infos & { W: number; H: number; bord: number; hauteur: number; total: number; n: number; vue?: string }) {
  return (
    <g className="cart" transform={`translate(${bord / 2} ${H - hauteur - 12})`}>
      <rect width={W - bord} height={hauteur} rx="6" />
      <text className="g" x="16" y="30">{titre || 'Plan du logement'}</text>
      <text x="16" y="54">{[client, adresse].filter(Boolean).join(', ') || 'Client'}</text>
      <text x="16" y="78">{entreprise}, le {date}</text>
      <text x={W - bord - 16} y="30" textAnchor="end" className="g">{total.toFixed(2).replace('.', ',')} m²</text>
      <text x={W - bord - 16} y="54" textAnchor="end">Surface au sol, {n} pièce{n > 1 ? 's' : ''}</text>
      <text x={W - bord - 16} y="78" textAnchor="end">{vue}</text>
    </g>
  );
}

/** Vue 3D isométrique, « maison de poupée » : murs du fond en pleine hauteur, murs de devant coupés bas pour voir l'intérieur. */
const S = 46, CX = Math.cos(Math.PI / 6), BAS = 0.35;
type P3 = [number, number, number];
const iso = ([x, y, z]: P3) => [(x - y) * CX * S, (x + y) * 0.5 * S - z * S] as const;
const poly = (pts: P3[]) => pts.map((p) => iso(p).map((v) => v.toFixed(1)).join(',')).join(' ');

/** Intervalles [début, fin] le long d'un mur, hors des portes. */
function segments(long: number, portes: Ouverture[]) {
  const trous = portes.map((o) => [Math.max(0, o.position), Math.min(long, o.position + o.largeur)]).filter(([a, b]) => b > a).sort((a, b) => a[0] - b[0]);
  const res: [number, number][] = []; let x = 0;
  for (const [a, b] of trous) { if (a > x) res.push([x, a]); x = Math.max(x, b); }
  if (x < long) res.push([x, long]);
  return res;
}

export function Plan3D({ pieces, titre, client, adresse, entreprise, date }: Infos & { pieces: Piece[] }) {
  const valides = pieces.filter((p) => p.longueur > 0 && p.largeur > 0);
  const { places } = ranger(valides, 14);
  const pts = places.flatMap(({ p, x, y }) => { const h = p.hauteur || 2.8; return [[x, y, h], [x + p.longueur, y, h], [x, y + p.largeur, 0], [x + p.longueur, y + p.largeur, 0], [x + p.longueur, y, 0], [x, y + p.largeur, h]] as P3[]; }).map(iso);
  const minX = Math.min(...pts.map((p) => p[0])), maxX = Math.max(...pts.map((p) => p[0])), minY = Math.min(...pts.map((p) => p[1])), maxY = Math.max(...pts.map((p) => p[1]));
  const bord = 60, cartouche = 96;
  const W = Math.max(maxX - minX + bord * 2, 620), H = maxY - minY + bord * 2 + cartouche + 20;
  const dx = (W - (maxX - minX)) / 2 - minX, dy = bord - minY;
  const total = valides.reduce((s, p) => s + surfaces(p).sol, 0);
  const ordre = [...places].sort((a, b) => a.y - b.y || a.x - b.x);
  return (
    <svg className="plan" viewBox={`0 0 ${W.toFixed(0)} ${H.toFixed(0)}`} xmlns="http://www.w3.org/2000/svg" role="img" aria-label={`Vue 3D : ${titre}`} data-vue="3d" fontFamily="Arial, Helvetica, sans-serif">
      <style>{`.plan-fond{fill:#fff}.s3{fill:#eef1f8;stroke:#0f1b3d;stroke-width:1}.mA{fill:#e3e8f4;stroke:#0f1b3d;stroke-width:1.2}.mB{fill:#cfd8ec;stroke:#0f1b3d;stroke-width:1.2}.bas{fill:#9aa6c6;stroke:#0f1b3d;stroke-width:1}.dessus{fill:#5d6782;stroke:#0f1b3d;stroke-width:1}.f3{fill:#bcd0ff;stroke:#2340e8;stroke-width:1.2}.p3{fill:#c9a27a;stroke:#6b4a2b;stroke-width:1}.nom{fill:#0f1b3d;font-size:15px;font-weight:700}.aire{fill:#5d6782;font-size:12px}.c3{fill:#5d6782;font-size:12px}.cart rect{fill:none;stroke:#0f1b3d}.cart text{fill:#0f1b3d;font-size:13px}.cart .g{font-size:17px;font-weight:700}`}</style>
      <rect className="plan-fond" width={W} height={H} />
      <g transform={`translate(${dx.toFixed(1)} ${dy.toFixed(1)})`}>
        {ordre.map(({ p, x, y }) => {
          const L = p.longueur, l = p.largeur, h = p.hauteur || 2.8, s = surfaces(p);
          const P = (a: number, b: number, z: number): P3 => [x + a, y + b, z];
          const face = (mur: Mur, a: number, b: number, z1: number, z2: number): P3[] =>
            mur === 0 ? [P(a, 0, z1), P(b, 0, z1), P(b, 0, z2), P(a, 0, z2)]
            : mur === 3 ? [P(0, a, z1), P(0, b, z1), P(0, b, z2), P(0, a, z2)]
            : mur === 2 ? [P(a, l, z1), P(b, l, z1), P(b, l, z2), P(a, l, z2)]
            : [P(L, a, z1), P(L, b, z1), P(L, b, z2), P(L, a, z2)];
          const ouv = (mur: Mur) => p.ouvertures.filter((o) => o.mur === mur);
          const trous = (mur: Mur, long: number) => ouv(mur).map((o, i) => {
            const a = Math.max(0, Math.min(o.position, long - 0.1)), b = Math.min(long, a + o.largeur);
            const haut = Math.min(o.hauteur, h - 0.05), z1 = o.type === 'porte' ? 0 : Math.max(0.3, Math.min(1, h - haut - 0.2));
            return <polygon key={i} className={o.type === 'porte' ? 'p3' : 'f3'} points={poly(face(mur, a, b, z1, Math.min(h - 0.05, z1 + haut)))} />;
          });
          const bas = (mur: Mur, long: number) => segments(long, ouv(mur).filter((o) => o.type === 'porte')).map(([a, b], i) => (
            <g key={i}><polygon className="bas" points={poly(face(mur, a, b, 0, BAS))} /><polygon className="dessus" points={poly(mur === 2 ? [P(a, l - 0.12, BAS), P(b, l - 0.12, BAS), P(b, l, BAS), P(a, l, BAS)] : [P(L - 0.12, a, BAS), P(L - 0.12, b, BAS), P(L, b, BAS), P(L, a, BAS)])} /></g>
          ));
          const [cx, cy] = iso(P(L / 2, l / 2, 0));
          const [ax, ay] = iso(P(L / 2, l, 0)), [bx, by] = iso(P(L, l / 2, 0));
          return (
            <g key={p.id}>
              <polygon className="s3" points={poly([P(0, 0, 0), P(L, 0, 0), P(L, l, 0), P(0, l, 0)])} />
              <polygon className="mB" points={poly(face(3, 0, l, 0, h))} />{trous(3, l)}
              <polygon className="mA" points={poly(face(0, 0, L, 0, h))} />{trous(0, L)}
              <text className="nom" x={cx} y={cy - 2} textAnchor="middle">{p.nom || 'Pièce'}</text>
              <text className="aire" x={cx} y={cy + 14} textAnchor="middle">{s.sol.toFixed(2).replace('.', ',')} m²</text>
              {bas(2, L)}{bas(1, l)}
              <text className="c3" x={ax - 14} y={ay + 24} textAnchor="end">{m(L)}</text>
              <text className="c3" x={bx + 14} y={by + 24}>{m(l)}</text>
            </g>
          );
        })}
      </g>
      <Cartouche W={W} H={H} bord={bord} hauteur={cartouche} titre={titre} client={client} adresse={adresse} entreprise={entreprise} date={date} total={total} n={valides.length} vue="Vue 3D, murs de devant coupés" />
    </svg>
  );
}
