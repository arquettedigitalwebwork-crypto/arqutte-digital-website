"use client";
import { useEffect, useRef, useState } from "react";

const toNumber = (s: string) => Number(s.replace(/[^0-9.]/g, ""));
const inr = (n: number) => n.toLocaleString("en-IN");

function breakEven(fixed: number, price: number, cost: number) {
  if (!fixed || !price) return { state: "empty", sales: 0, big: "Add your numbers", small: "Fill in the monthly costs and the average sale." };
  if (price <= cost)
    return { state: "bad", sales: 0, big: "No break-even", small: "Each sale costs as much as you charge, or more. Raise the price or cut the cost first." };
  const sales = Math.ceil(fixed / (price - cost));
  return {
    state: "ok",
    sales,
    big: `${inr(sales)} ${sales === 1 ? "sale" : "sales"} a month`,
    small: `About ${inr(Math.ceil(sales / 26))} a day, if you open 26 days a month. After that, you start making a profit.`,
  };
}

// Sliders move in even-feeling steps from small shops to large ones: the scale is logarithmic, rounded to two digits.
const ranges = { fixed: [20_000, 50_00_000], price: [50, 1_00_000], cost: [10, 1_00_000] } as const;
const toSlider = (n: number, [min, max]: readonly [number, number]) => Math.round((1000 * Math.log(Math.min(max, Math.max(min, n || min)) / min)) / Math.log(max / min));
const fromSlider = (t: number, [min, max]: readonly [number, number]) => Number((min * Math.pow(max / min, t / 1000)).toPrecision(2));

const X = 560, Y = 220; // drawing size of the chart
/** Money in against money out. The field labels carry the key, so the chart needs no words of its own. */
function Chart({ fixed, price, cost, sales }: { fixed: number; price: number; cost: number; sales: number }) {
  const svg = useRef<SVGSVGElement>(null);
  const shown = useRef<number[]>([]);

  // Everything is a share of the drawing: where costs start, where they end, and where the lines meet.
  let to = [0.5, 0.9, 0.7, 0]; // nothing to compare yet: costs stay above sales
  if (sales) {
    const pow = Math.pow(10, Math.floor(Math.log10(sales)));
    const across = [1.5, 2, 3, 5, 7.5, 10, 15].map((k) => k * pow).find((k) => k >= sales * 1.3)!;
    const tall = Math.max(across * price, fixed + across * cost);
    const meet = fixed / (price - cost);
    to = [fixed / tall, (fixed + across * cost) / tall, (across * price) / tall, meet / across];
  }
  const key = to.join();

  useEffect(() => {
    const el = svg.current!;
    const goal = key.split(",").map(Number);
    const from = shown.current.length ? [...shown.current] : goal;
    const began = performance.now();
    const quick = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    const draw = (time: number) => {
      const t = quick ? 1 : Math.min(1, Math.max(0, (time - began) / 260));
      const e = 1 - Math.pow(1 - t, 3);
      const [start, end, top, meet] = (shown.current = goal.map((g, i) => from[i] + (g - from[i]) * e));
      const px = (x: number, y: number) => `${(x * X).toFixed(1)} ${(Y - y * (Y - 12)).toFixed(1)}`;
      const part = (name: string, d: string) => el.querySelector(name)!.setAttribute("d", d);
      part(".costs", `M${px(0, start)}L${px(1, end)}`);
      part(".sales", `M${px(0, 0)}L${px(1, top)}`);
      part(".profit", meet ? `M${px(meet, meet * top)}L${px(1, top)}L${px(1, end)}Z` : "");
      part(".drop", meet ? `M${px(meet, meet * top)}L${px(meet, 0)}` : "");
      const dot = el.querySelector("circle")!;
      const [cx, cy] = px(meet, meet * top).split(" ");
      dot.setAttribute("cx", cx);
      dot.setAttribute("cy", cy);
      dot.setAttribute("r", meet ? "9" : "0");
      if (t < 1) frame = requestAnimationFrame(draw);
    };
    draw(quick || !shown.current.length ? Infinity : began);
    return () => cancelAnimationFrame(frame);
  }, [key]);

  return (
    <svg className="chart" ref={svg} viewBox={`0 0 ${X} ${Y + 2}`} aria-hidden="true">
      <path className="grid" d={[0.25, 0.5, 0.75].map((k) => `M0 ${Y * k}H${X}`).join("")} />
      <path className="profit" /><path className="base" d={`M0 ${Y}H${X}`} /><path className="drop" />
      <path className="costs" /><path className="sales" /><circle r="0" />
    </svg>
  );
}

export default function Calculator() {
  const [v, setV] = useState({ fixed: "2,50,000", price: "800", cost: "300" });
  const used = useRef(false);
  const result = breakEven(toNumber(v.fixed), toNumber(v.price), toNumber(v.cost));

  const field = (id: keyof typeof v, label: string) => (
    <div className="dial">
      <label htmlFor={`c-${id}`} id={`l-${id}`} data-line={id}>{label}</label>
      <input
        id={`c-${id}`}
        inputMode="numeric"
        autoComplete="off"
        value={v[id]}
        aria-invalid={result.state === "bad" && id !== "fixed" ? true : undefined}
        aria-describedby="c-out"
        onChange={(e) => {
          used.current = true;
          setV({ ...v, [id]: e.target.value });
        }}
        onBlur={() => {
          const n = toNumber(v[id]);
          if (n) setV({ ...v, [id]: inr(n) });
        }}
      />
      <input
        type="range"
        min={0}
        max={1000}
        step={5}
        aria-labelledby={`l-${id}`}
        aria-valuetext={`₹${v[id] || 0}`}
        value={toSlider(toNumber(v[id]), ranges[id])}
        style={{ "--at": toSlider(toNumber(v[id]), ranges[id]) / 1000 } as React.CSSProperties}
        onChange={(e) => {
          used.current = true;
          setV({ ...v, [id]: inr(fromSlider(Number(e.target.value), ranges[id])) });
        }}
      />
    </div>
  );

  const carryNumbers = () => {
    const need = document.getElementById("f-need") as HTMLTextAreaElement | null;
    if (used.current && need && !need.value)
      need.value = `My numbers: ₹${v.fixed} monthly costs, ₹${v.price} average sale, ₹${v.cost} cost per sale.`;
  };

  return (
    <form className="calc" aria-labelledby="calc-t" onSubmit={(e) => e.preventDefault()}>
      <h3 id="calc-t">Break-even calculator</h3>
      <output id="c-out" htmlFor="c-fixed c-price c-cost" data-state={result.state}>
        <b key={result.state}>{result.big}</b>
        <span>{result.small}</span>
      </output>
      <Chart fixed={toNumber(v.fixed)} price={toNumber(v.price)} cost={toNumber(v.cost)} sales={result.sales} />
      <div className="dials">
        {field("fixed", "Monthly costs: rent, salaries, bills (₹)")}
        {field("price", "Average sale (₹)")}
        {field("cost", "Cost of each sale (₹)")}
      </div>
      <p className="note">Example numbers are filled in. This is a simple estimate before tax and loan payments.</p>
      <a className="btn" href="#contact" data-path="report" onClick={carryNumbers}>Get my feasibility report</a>
    </form>
  );
}
