import { useRef, useCallback, useEffect } from "react";
import "./HoloCard.css";

interface CardData {
  name: string;
  hp: number;
  type: string;
  typeColor: string;
  stage: string;
  image: string;
  dexNumber: string;
  category: string;
  height: string;
  weight: string;
  flavor: string;
  attacks: { cost: string; name: string; damage: string; description?: string }[];
  weakness: string;
  resistance: string;
  retreat: string;
  setInfo: string;
  illustrator: string;
}

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);
const round = (v: number, p = 3) => parseFloat(v.toFixed(p));
const adjust = (v: number, fMin: number, fMax: number, tMin: number, tMax: number) =>
  round(tMin + ((tMax - tMin) * (v - fMin)) / (fMax - fMin));

export default function HoloCard({ card }: { card: CardData }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const rafId = useRef<number | null>(null);
  const target = useRef({ rx: 0, ry: 0, px: 50, py: 50, bx: 50, by: 50 });
  const current = useRef({ rx: 0, ry: 0, px: 50, py: 50, bx: 50, by: 50 });
  const hovering = useRef(false);
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

  const applyTransform = useCallback(() => {
    const el = cardRef.current;
    if (!el) return;
    const ease = hovering.current ? 0.1 : 0.05;
    const c = current.current;
    const t = target.current;
    c.rx = lerp(c.rx, t.rx, ease);
    c.ry = lerp(c.ry, t.ry, ease);
    c.px = lerp(c.px, t.px, ease * 1.5);
    c.py = lerp(c.py, t.py, ease * 1.5);
    c.bx = lerp(c.bx, t.bx, ease);
    c.by = lerp(c.by, t.by, ease);

    el.style.transform = `perspective(800px) rotateY(${round(c.rx)}deg) rotateX(${round(c.ry)}deg)`;
    el.style.setProperty("--pointer-x", `${round(c.px)}%`);
    el.style.setProperty("--pointer-y", `${round(c.py)}%`);
    el.style.setProperty("--bg-x", `${round(c.bx)}%`);
    el.style.setProperty("--bg-y", `${round(c.by)}%`);
    el.style.setProperty("--card-opacity", hovering.current ? "1" : "0");

    const stillMoving =
      Math.abs(c.rx - t.rx) > 0.01 ||
      Math.abs(c.ry - t.ry) > 0.01 ||
      Math.abs(c.px - t.px) > 0.05 ||
      Math.abs(c.py - t.py) > 0.05;

    if (stillMoving) {
      rafId.current = requestAnimationFrame(applyTransform);
    } else {
      rafId.current = null;
    }
  }, []);

  const scheduleRaf = useCallback(() => {
    if (rafId.current === null) {
      rafId.current = requestAnimationFrame(applyTransform);
    }
  }, [applyTransform]);

  const onMouseMove = useCallback(
    (e: MouseEvent) => {
      const el = cardRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const pxNorm = clamp((e.clientX - rect.left) / rect.width, 0, 1);
      const pyNorm = clamp((e.clientY - rect.top) / rect.height, 0, 1);
      const cx = pxNorm - 0.5;
      const cy = pyNorm - 0.5;
      const px = pxNorm * 100;
      const py = pyNorm * 100;
      target.current.rx = cx * 30;
      target.current.ry = -cy * 30;
      target.current.px = px;
      target.current.py = py;
      target.current.bx = adjust(px, 0, 100, 37, 63);
      target.current.by = adjust(py, 0, 100, 33, 67);
      scheduleRaf();
    },
    [scheduleRaf]
  );

  const onMouseEnter = useCallback(() => {
    hovering.current = true;
    cardRef.current?.classList.add("active");
    scheduleRaf();
  }, [scheduleRaf]);

  const onMouseLeave = useCallback(() => {
    hovering.current = false;
    cardRef.current?.classList.remove("active");
    target.current = { rx: 0, ry: 0, px: 50, py: 50, bx: 50, by: 50 };
    scheduleRaf();
  }, [scheduleRaf]);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty("--card-opacity", "0");
    el.addEventListener("mousemove", onMouseMove);
    el.addEventListener("mouseenter", onMouseEnter);
    el.addEventListener("mouseleave", onMouseLeave);
    return () => {
      el.removeEventListener("mousemove", onMouseMove);
      el.removeEventListener("mouseenter", onMouseEnter);
      el.removeEventListener("mouseleave", onMouseLeave);
      if (rafId.current !== null) cancelAnimationFrame(rafId.current);
    };
  }, [onMouseMove, onMouseEnter, onMouseLeave]);

  return (
    <div className="card-wrapper">
      <div
        ref={cardRef}
        className="pokemon-card"
        style={{ "--type-color": card.typeColor } as React.CSSProperties}
      >
        <div className="card-face">
          <div className="card-header">
            <span className="card-stage">{card.stage}</span>
            <span className="card-name">{card.name}</span>
            <span className="card-hp">
              <span className="hp-label">HP</span>
              <span className="hp-value">{card.hp}</span>
            </span>
            <span className="card-type-badge">{card.type}</span>
          </div>

          <div className="card-artwork">
            <img src={card.image} alt={card.name} draggable={false} />
          </div>

          <div className="card-info-bar">
            <span>{card.dexNumber}</span>
            <span>{card.category}</span>
            <span>HT: {card.height} WT: {card.weight}</span>
          </div>

          <div className="card-attacks">
            {card.attacks.map((atk, i) => (
              <div className="attack-row" key={i}>
                <span className="attack-cost">{atk.cost}</span>
                <div className="attack-info">
                  <span className="attack-name">{atk.name}</span>
                  {atk.description && (
                    <span className="attack-desc">{atk.description}</span>
                  )}
                </div>
                <span className="attack-dmg">{atk.damage}</span>
              </div>
            ))}
          </div>

          <p className="card-flavor">{card.flavor}</p>

          <div className="card-footer">
            <div className="card-meta">
              <div className="meta-item">
                <span className="meta-label">weakness</span>
                <span className="meta-value">{card.weakness}</span>
              </div>
              <div className="meta-item">
                <span className="meta-label">resistance</span>
                <span className="meta-value">{card.resistance}</span>
              </div>
              <div className="meta-item">
                <span className="meta-label">retreat cost</span>
                <span className="meta-value">{card.retreat}</span>
              </div>
            </div>
            <div className="card-set-info">
              <span>Illus. {card.illustrator}</span>
              <span>{card.setInfo}</span>
            </div>
          </div>
        </div>

        <div className="holo-shine" />
        <img
          className="holo-sparkles"
          src="/images/sparkles.gif"
          alt=""
          draggable={false}
        />
        <div className="holo-gradient" />
        <div className="holo-glare" />
      </div>
    </div>
  );
}
