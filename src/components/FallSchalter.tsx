import { FAELLE, useFall } from "../data/faelle";

// Umschalter zwischen den Musterfaellen. Steht in jeder Ansicht, die einen
// Bescheid rendert, damit der Wechsel dort moeglich ist, wo er wirkt.

export function FallSchalter() {
  const { fall, setzeFall } = useFall();

  return (
    <div className="fallschalter">
      <p className="feld-marke" id="marke-musterfall">
        Musterfall
      </p>
      <div
        className="fallschalter-gruppe"
        role="group"
        aria-labelledby="marke-musterfall"
      >
        {FAELLE.map((f) => (
          <button
            key={f.id}
            type="button"
            className={`kern-btn ${
              fall.id === f.id ? "kern-btn--primary" : "kern-btn--secondary"
            } kern-btn--x-small`}
            aria-pressed={fall.id === f.id}
            onClick={() => setzeFall(f.id)}
          >
            <span className="kern-label">{f.label}</span>
          </button>
        ))}
      </div>
      <p className="fallschalter-hinweis">{fall.einzeiler}</p>
    </div>
  );
}
