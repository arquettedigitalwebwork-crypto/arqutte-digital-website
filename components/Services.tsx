export default function Services() {
  return (
    <>
      <section className="services wrap" id="services">
        <div className="head">
          <h2 className="h">Business consulting services, from paperwork to growth</h2>
          <p>Use one service or all six. The same team handles every one, so you explain your business only once.</p>
        </div>
        <div className="bento">
          <article className="tile s5">
            <img className="vis" src="/img/services/launch.webp" width={1100} height={800} alt="" loading="lazy" />
            <h3>Business launch and company registration</h3>
            <details className="inc">
              <summary>
                What’s included<span className="sr"> in Business launch and company registration</span>
              </summary>
              <ul>
                <li>Idea validation</li>
                <li>Private limited, LLP and OPC registration</li>
                <li>GST, PAN and trademark paperwork</li>
                <li>Business model and pricing</li>
                <li>Naming and brand identity</li>
                <li>Website and digital setup</li>
              </ul>
            </details>
          </article>
          <article className="tile film s7">
            <video
              src="/video/site.mp4"
              poster="/video/site.webp"
              autoPlay
              muted
              loop
              playsInline
              aria-label="A client website on a laptop"
            ></video>
            <button className="pp" type="button" data-pause aria-label="Pause video">
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3 2h3.5v12H3zM9.5 2H13v12H9.5z" fill="#111"></path>
              </svg>
            </button>
            <h3>Branding, website development and business systems</h3>
            <details className="inc">
              <summary>
                What’s included<span className="sr"> in Branding, website development and business systems</span>
              </summary>
              <ul>
                <li>Brand identity</li>
                <li>Company, clinic and retail websites</li>
                <li>E-commerce websites</li>
                <li>CRM setup</li>
                <li>Sales funnels and lead tracking</li>
              </ul>
            </details>
          </article>
          <article className="tile film s7">
            <video
              src="/video/crew.mp4"
              poster="/video/crew.webp"
              autoPlay
              muted
              loop
              playsInline
              aria-label="Arquette Digital’s camera crew at work"
            ></video>
            <button className="pp" type="button" data-pause aria-label="Pause video">
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3 2h3.5v12H3zM9.5 2H13v12H9.5z" fill="#111"></path>
              </svg>
            </button>
            <h3>Digital marketing services and growth</h3>
            <details className="inc">
              <summary>
                What’s included<span className="sr"> in Digital marketing services and growth</span>
              </summary>
              <ul>
                <li>SEO, local SEO and AI search</li>
                <li>Google Ads and Meta ads</li>
                <li>Social media marketing and video</li>
                <li>Lead generation</li>
                <li>Conversion fixes</li>
                <li>Quarterly growth plans</li>
              </ul>
            </details>
          </article>
          <article className="tile s5 warm">
            <img className="vis" src="/img/services/market.webp" width={1100} height={800} alt="" loading="lazy" />
            <h3>Market research and feasibility reports</h3>
            <details className="inc">
              <summary>
                What’s included<span className="sr"> in Market research and feasibility reports</span>
              </summary>
              <ul>
                <li>Demand and competitor study</li>
                <li>Location research</li>
                <li>Investment and cost planning</li>
                <li>Revenue and break-even</li>
                <li>Three-year financial model</li>
                <li>Risk check</li>
              </ul>
            </details>
          </article>
          <article className="tile s6">
            <img className="vis" src="/img/services/auto.webp" width={1100} height={800} alt="" loading="lazy" />
            <h3>AI automation</h3>
            <details className="inc">
              <summary>
                What’s included<span className="sr"> in AI automation</span>
              </summary>
              <ul>
                <li>AI chat assistants</li>
                <li>Instant replies to new leads</li>
                <li>CRM and sales workflows</li>
                <li>SOPs and process automation</li>
              </ul>
            </details>
          </article>
          <article className="tile s6">
            <img className="vis" src="/img/services/audit.webp" width={1100} height={800} alt="" loading="lazy" />
            <h3>Business audits, hiring and investor preparation</h3>
            <details className="inc">
              <summary>
                What’s included<span className="sr"> in Business audits, hiring and investor preparation</span>
              </summary>
              <ul>
                <li>Business and marketing audits</li>
                <li>Hiring for the right roles</li>
                <li>Pitch deck and financial plan</li>
                <li>Investor introductions</li>
              </ul>
            </details>
          </article>
        </div>
      </section>
    </>
  );
}
