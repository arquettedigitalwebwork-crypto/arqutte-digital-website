// The small animation on each "after" photo. Every scene is decoration: the same message is written under the photo.
const Tick = () => (
  <svg className="tick" viewBox="0 0 26 26"><rect width={26} height={26} rx="8" fill="#FF5B1E" /><path d="M7 13.5l4 4 8-9" fill="none" stroke="#111" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const pin = "M0 0C-5 -13 -17 -20 -17 -34a17 17 0 0 1 34 0C17 -20 5 -13 0 0Z";

// light runs along these: the first goes from the question into the AI, the others lead out of it
const wires = [
  "M150 66V104Q150 120 166 120H292Q308 120 308 136V177",
  "M308 277V372",
  "M258 205H196Q184 205 184 193V172Q184 160 172 160H-10", "M258 250H200Q188 250 188 262V290Q188 302 176 302H-10",
  "M358 205H424Q436 205 436 193V152Q436 140 448 140H626", "M358 227H626", "M358 250H420Q432 250 432 262V290Q432 302 444 302H626",
];

export const scenes: Record<string, React.ReactNode> = {
  // the registration papers arrive and are ticked
  launch: (
    <div className="papers">
      {["Private Limited", "GST", "Trademark"].map((name) => <p key={name}>{name}<Tick /></p>)}
    </div>
  ),
  // a real website we worked on loads on the laptop
  brand: <img className="site" src="/img/work/easyrobotics.webp" alt="" width={1280} height={820} loading="lazy" />,
  // enquiries arrive from three places
  market: (
    <div className="pings">
      {["Google", "Instagram", "WhatsApp"].map((from) => <p key={from}><i /><span><b>New enquiry</b>from {from}</span></p>)}
    </div>
  ),
  // two places are checked and dropped, the third is the right one
  research: (
    <>
      <svg className="map" viewBox="0 0 616 462">
        <path className="route" d="M92 300C170 210 250 330 330 262S420 200 452 236" />
        <g transform="translate(92 300)"><path className="loc no" d={pin} /><path className="glyph" d="M-6 -40l12 12M6 -40l-12 12" /></g>
        <g transform="translate(276 286)"><path className="loc no two" d={pin} /><path className="glyph" d="M-6 -40l12 12M6 -40l-12 12" /></g>
        <g transform="translate(452 236) scale(1.5)">
          <ellipse className="ring" rx="46" ry="17" /><ellipse className="ring b" rx="28" ry="10" />
          <path className="loc yes" d={pin} /><path className="glyph dark yes" d="M-7 -34l5 5 9 -10" />
        </g>
      </svg>
      <p className="spot">The right location</p>
    </>
  ),
  // a question goes into the AI; the answer, the saved lead and the booking come out
  auto: (
    <div className="ai">
      <svg className="map" viewBox="0 0 616 462" preserveAspectRatio="xMidYMid slice">
        <defs><radialGradient id="ai-glow"><stop stopColor="#FF5B1E" stopOpacity=".75" /><stop offset=".45" stopColor="#FF5B1E" stopOpacity=".28" /><stop offset="1" stopColor="#FF5B1E" stopOpacity="0" /></radialGradient></defs>
        <circle className="glow" cx="308" cy="227" r="215" fill="url(#ai-glow)" />
        {wires.map((d) => <g key={d}><path className="wire" d={d} /><path className="pulse" d={d} pathLength={100} /></g>)}
        <g className="chip">
          <rect x="258" y="177" width="100" height="100" rx="24" />
          <text x="307" y="246" textAnchor="middle">AI</text>
        </g>
      </svg>
      <p className="asks">Hi, are you open on Sunday?</p>
      <div className="out">
        <p>Yes, 10 am to 2 pm. Shall I book a visit?</p>
        <p><Tick />Lead saved in CRM</p>
        <p><Tick />Visit booked</p>
      </div>
    </div>
  ),
  // the review is ticked off
  audit: (
    <div className="review">
      {["Where money leaks", "Which roles to hire first", "Numbers investors can read"].map((line) => <p key={line}><Tick />{line}</p>)}
    </div>
  ),
};
