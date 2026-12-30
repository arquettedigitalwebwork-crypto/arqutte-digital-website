import BeforeAfter from "./BeforeAfter";
import { scenes } from "./ServiceScenes";

type Service = { name: string; photo: string; /** a separate after photo; without it, the same photo is used twice */ two?: boolean; before: [string, string]; after: [string, string]; items: string[] };

// before and after: the line under the photo, then a description of the photo
const services: Service[] = [
  {
    name: "Business launch and company registration",
    photo: "launch",
    two: true,
    before: ["An empty space, and no idea which paper comes first.", "A bare room full of building materials"],
    after: ["Registered, branded and open for business.", "A finished cafe, ready for customers"],
    items: ["Idea validation", "Private limited, LLP and OPC registration", "GST, PAN and trademark paperwork", "Business model and pricing", "Naming and brand identity", "Website and digital setup"],
  },
  {
    name: "Branding, website development and business systems",
    photo: "brand",
    before: ["A blank screen. Customers cannot find you online.", "A laptop with a blank screen"],
    after: ["A brand and website you are proud to share.", "The same laptop showing a finished website"],
    items: ["Brand identity", "Company, clinic and retail websites", "E-commerce websites", "CRM setup", "Sales funnels and lead tracking"],
  },
  {
    name: "Digital marketing services and growth",
    photo: "market",
    two: true,
    before: ["A good place, but nobody knows about it.", "A quiet, dim restaurant"],
    after: ["Enquiries coming in from more than one place.", "A restaurant glowing with warm lights as enquiries arrive"],
    items: ["SEO, local SEO and AI search", "Google Ads and Meta ads", "Social media marketing and video", "Lead generation", "Conversion fixes", "Quarterly growth plans"],
  },
  {
    name: "Market research and feasibility reports",
    photo: "research",
    before: ["Many areas to choose from, and only a guess.", "Bengaluru rooftops in dull light"],
    after: ["Real research, and a clear choice of location.", "The same rooftops in colour, with one location marked"],
    items: ["Demand and competitor study", "Location research", "Investment and cost planning", "Revenue and break-even", "Three-year financial model", "Risk check"],
  },
  {
    name: "AI automation",
    photo: "auto",
    before: ["A customer writes at night. Nobody replies, so they go elsewhere.", "A lit Closed sign at night. A customer sends three messages and gets no reply"],
    after: ["AI replies at once, books the visit, updates your CRM and gives your team the next steps.", "The same Closed sign. The AI assistant answers at once, books a visit, saves the lead in the CRM and sets tasks for the team"],
    items: ["AI chat assistants", "Instant replies to new leads", "CRM and sales workflows", "SOPs and process automation"],
  },
  {
    name: "Business audits, hiring and investor preparation",
    photo: "audit",
    two: true,
    before: ["Papers everywhere, and no clear picture.", "A desk covered in crumpled paper"],
    after: ["Clear numbers, ready for your team and investors.", "Tidy charts and reports on a desk"],
    items: ["Business and marketing audits", "Hiring for the right roles", "Pitch deck and financial plan", "Investor introductions"],
  },
];

export default function Services() {
  return (
    <section className="services wrap" id="services">
      <div className="head">
        <h2 className="h">Business consulting services, from paperwork to growth</h2>
        <p>Use one service or all six. The same team handles every one, so you explain your business only once.</p>
      </div>
      <div className="serv">
        {services.map((s) => (
          <article key={s.name}>
            <figure>
              <div className="ba">
                {(["before", "after"] as const).map((when) => {
                  const file = `/img/before-after/${s.photo}${s.two ? `-${when}` : ""}`;
                  return (
                    <div className={when} key={when}>
                      <div>
                        <img src={`${file}.webp`} srcSet={`${file}-s.webp 760w, ${file}.webp 1240w`} sizes="(max-width: 940px) 92vw, 46vw" width={1240} height={930} alt={`${when === "before" ? "Before" : "After"}: ${s[when][1]}`} loading="lazy" />
                        {(when === "after" || scenes[`${s.photo}-before`]) && <div className="fx" aria-hidden="true">{scenes[when === "after" ? s.photo : `${s.photo}-before`]}</div>}
                      </div>
                    </div>
                  );
                })}
                <b className="tag" aria-hidden="true">Before</b>
                <b className="tag now" aria-hidden="true">After</b>
                <input type="range" min="0" max="100" defaultValue="100" aria-label={`Compare before and after: ${s.name}`} />
                <i aria-hidden="true">
                  <svg viewBox="0 0 24 24"><path d="M9 6l-6 6 6 6M15 6l6 6-6 6" fill="none" stroke="#111" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </i>
              </div>
              <figcaption>
                <p><b>Before</b>{s.before[0]}</p>
                <p><b>After</b>{s.after[0]}</p>
              </figcaption>
            </figure>
            <details>
              <summary>
                <h3>{s.name}</h3>
                <span className="inc">What’s included</span>
              </summary>
              <ul>{s.items.map((item) => <li key={item}>{item}</li>)}</ul>
            </details>
          </article>
        ))}
      </div>
      <p className="note">The photos and chats are examples. The website on the laptop is one we worked on, for EasyRobotics.</p>
      <BeforeAfter />
    </section>
  );
}
