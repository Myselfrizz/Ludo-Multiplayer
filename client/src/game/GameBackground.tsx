import cornerUrl from "../assets/ornament/floral-corner.svg";

/** Decorative layer: thin antique-gold frame and four floral corners. Never intercepts input. */
export default function GameBackground() {
  return (
    <div className="gsBg" aria-hidden="true">
      <div className="gsFrame" />
      {["tl", "tr", "bl", "br"].map((c) => <img key={c} className={"corner " + c} src={cornerUrl} alt="" draggable={false} />)}
    </div>
  );
}
