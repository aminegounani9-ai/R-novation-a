/** Affiché tout de suite pendant le chargement d'une rubrique. */
export default function Chargement() {
  return (
    <div className="squelette" role="status" aria-label="Chargement">
      <span className="s-titre" /><div className="s-tuiles"><span /><span /><span /><span /></div>
      <span className="s-bloc" /><span className="s-bloc" /><span className="s-bloc" />
    </div>
  );
}
