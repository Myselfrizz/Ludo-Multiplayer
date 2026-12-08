import { useLayoutEffect, useRef, useState } from "react";

// Rotation that turns face N square-on to the viewer: a flat, top-down view of the result.
const FLAT = ["rotateY(0deg)", "rotateX(-90deg)", "rotateY(90deg)", "rotateY(-90deg)", "rotateX(90deg)", "rotateX(180deg)"];
const PIPS = [[4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
const FACES = ["front", "up", "left", "right", "bottom", "back"];

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const sgn = () => (Math.random() < 0.5 ? -1 : 1);

type State = "idle" | "tumble" | "throw";
type Props = {
  /** The server's result, or null before a roll. */
  value: number | null;
  /** True between the tap and the server's answer: the die tumbles until the real result arrives. */
  rolling: boolean;
};

/**
 * Presentational 3D die. It only animates what the game state says:
 *  idle   – resting flat on the last result
 *  tumble – spinning in the air while we wait for the server
 *  throw  – a random tumble that slows down, bounces twice and lands flat on the real result
 * The visual randomness never depends on the number, and the number always comes from the server.
 */
export default function Dice({ value, rolling }: Props) {
  const state: State = value ? "throw" : rolling ? "tumble" : "idle";
  const roller = useRef<HTMLSpanElement>(null);
  const die = useRef<HTMLSpanElement>(null);
  const shadow = useRef<HTMLSpanElement>(null);
  // The die always rests flat, showing the last result (a 5 before the first roll).
  const [last, setLast] = useState(5);
  if (value !== null && value !== last) setLast(value);
  const rest = FLAT[(value ?? last) - 1];

  // Layout effect: the animation must start before the first paint, or the final pose would flash for a frame.
  useLayoutEffect(() => {
    const r = roller.current, d = die.current, s = shadow.current;
    if (state === "idle" || !r || !d || !s || !d.animate) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const anims: Animation[] = [];

    if (state === "tumble") {
      const spin = (x: number, y: number, z: number) => `rotateX(${x}deg) rotateY(${y}deg) rotateZ(${z}deg) ${rest}`;
      anims.push(d.animate([{ transform: spin(0, 0, 0) }, { transform: spin(sgn() * 720, sgn() * 1080, sgn() * 360) }], { duration: 850, iterations: Infinity }));
      anims.push(r.animate([{ transform: "translateY(0)" }, { transform: "translateY(-7px)" }, { transform: "translateY(0)" }],
        { duration: 425, iterations: Infinity, easing: "ease-in-out" }));
    } else {
      const T = rest;
      const dur = rnd(1050, 1300);
      // Angles shrink as the die loses energy; the last keyframe is exactly the flat pose.
      const A = [sgn() * rnd(540, 900), sgn() * rnd(540, 900), sgn() * rnd(180, 540)];
      const pose = (k: number) => `rotateX(${A[0] * k}deg) rotateY(${A[1] * k}deg) rotateZ(${A[2] * k}deg) ${T}`;
      anims.push(d.animate([
        { offset: 0, transform: pose(1) },
        { offset: 0.72, transform: pose(0.05) },
        { offset: 0.87, transform: `rotateX(${sgn() * 7}deg) rotateY(${sgn() * 7}deg) rotateZ(${sgn() * 3}deg) ${T}` },
        { offset: 1, transform: pose(0) },
      ], { duration: dur, easing: "cubic-bezier(.22,.6,.3,1)" }));
      // Thrown in from the side, two bounces that get smaller, then still. ease-in falling, ease-out rising.
      const x0 = sgn() * rnd(12, 22);
      anims.push(r.animate([
        { offset: 0, transform: `translate(${x0}px,-26px) scale(1.2)`, easing: "ease-in" },
        { offset: 0.3, transform: `translate(${x0 * 0.35}px,0) scale(1)`, easing: "ease-out" },
        { offset: 0.48, transform: `translate(${x0 * 0.15}px,-12px) scale(1.1)`, easing: "ease-in" },
        { offset: 0.64, transform: "translate(0,0) scale(1)", easing: "ease-out" },
        { offset: 0.78, transform: "translate(0,-5px) scale(1.04)", easing: "ease-in" },
        { offset: 0.9, transform: "translate(0,0) scale(1)" },
        { offset: 1, transform: "translate(0,0) scale(1)" },
      ], { duration: dur }));
      anims.push(s.animate([
        { offset: 0, transform: "scale(.4)", opacity: 0.06 }, { offset: 0.3, transform: "scale(1)", opacity: 0.3 },
        { offset: 0.48, transform: "scale(.65)", opacity: 0.16 }, { offset: 0.64, transform: "scale(1)", opacity: 0.3 },
        { offset: 0.78, transform: "scale(.85)", opacity: 0.22 }, { offset: 1, transform: "scale(1)", opacity: 0.28 },
      ], { duration: dur }));
    }
    return () => anims.forEach((a) => a.cancel());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, value]);

  return (
    <span className="dice" aria-hidden="true">
      <span ref={roller} className="roller">
        <span ref={shadow} className="shadow" />
        <span ref={die} className="die" style={{ transform: rest }}>
          {PIPS.map((pips, f) => (
            <span key={f} className={"face " + FACES[f]}>
              {Array.from({ length: 9 }, (_, c) => <i key={c} className={pips.includes(c) ? "pip" : ""} />)}
            </span>
          ))}
        </span>
      </span>
    </span>
  );
}
