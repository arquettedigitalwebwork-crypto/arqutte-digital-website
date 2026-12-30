import SocialIcon from "./SocialIcon";

// The small animation on each "after" photo. Every scene is decoration: the same message is written under the photo.
const Tick = () => (
  <svg className="tick" viewBox="0 0 26 26"><rect width={26} height={26} rx="8" fill="#FF5B1E" /><path d="M7 13.5l4 4 8-9" fill="none" stroke="#111" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const pin = "M0 0C-5 -13 -17 -20 -17 -34a17 17 0 0 1 34 0C17 -20 5 -13 0 0Z";

const Cross = () => (
  <svg className="tick" viewBox="0 0 26 26"><rect width={26} height={26} rx="8" fill="#57544f" /><path d="M8 8l10 10M18 8L8 18" fill="none" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" /></svg>
);
const Phone = ({ status, children }: { status: string; children: React.ReactNode }) => (
  <div className="phone"><div><p className="who"><b>Your business</b>{status}</p>{children}</div></div>
);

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
      {(["Google", "Instagram", "WhatsApp"] as const).map((from) => <p key={from}><SocialIcon name={from} /><span><b>New enquiry</b>from {from}</span></p>)}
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
  // the shop is closed and a customer writes: without AI nobody answers. With AI, all four things in the list happen:
  // the chat assistant talks, the reply is instant, the CRM is updated and the team gets its tasks
  "auto-before": (
    <div className="chat no">
      <Phone status="Closed for the night">
        <p>Can I visit tomorrow?<small>9:40 pm</small></p>
        <p>Hello, anyone there?<small>9:55 pm</small></p>
        <p>OK, I’ll try another place<small>10:20 pm</small></p>
      </Phone>
      <div className="ends">{["No reply", "Nothing saved", "Customer lost"].map((end) => <p key={end}><Cross />{end}</p>)}</div>
    </div>
  ),
  auto: (
    <div className="chat">
      <Phone status="AI chat assistant is on">
        <p>Can I visit tomorrow?<small>9:40 pm</small></p>
        <p className="me"><b>AI</b>Yes! 11 am or 4 pm?</p>
        <p>11 am, please</p>
        <p className="me">Booked. See you at 11 am</p>
      </Phone>
      <div className="ends">
        <p><Tick /><span>Instant reply<small>Sent at 9:40 pm</small></span></p>
        <p><Tick /><span>Saved in CRM<small>New lead, 11 am visit</small></span></p>
        <p><Tick /><span>Team tasks set<small>Confirm, prepare, follow up</small></span></p>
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
