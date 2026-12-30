import ServicesScene from "./ServicesScene";

export default function Services() {
  return (
    <section className="services wrap" id="services">
      <div className="head">
        <h2 className="h">Business consulting services, from paperwork to growth</h2>
        <p>Use one service or all six. The same team handles every one, so you explain your business only once.</p>
      </div>
      <div className="shapes">
        <ServicesScene />
        <div className="serv">
          <details>
            <summary>
              <h3>Business launch and company registration</h3>
              <span className="inc">What’s included</span>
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
          <details>
            <summary>
              <h3>Branding, website development and business systems</h3>
              <span className="inc">What’s included</span>
            </summary>
            <ul>
              <li>Brand identity</li>
              <li>Company, clinic and retail websites</li>
              <li>E-commerce websites</li>
              <li>CRM setup</li>
              <li>Sales funnels and lead tracking</li>
            </ul>
          </details>
          <details>
            <summary>
              <h3>Digital marketing services and growth</h3>
              <span className="inc">What’s included</span>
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
          <details>
            <summary>
              <h3>Market research and feasibility reports</h3>
              <span className="inc">What’s included</span>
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
          <details>
            <summary>
              <h3>AI automation</h3>
              <span className="inc">What’s included</span>
            </summary>
            <ul>
              <li>AI chat assistants</li>
              <li>Instant replies to new leads</li>
              <li>CRM and sales workflows</li>
              <li>SOPs and process automation</li>
            </ul>
          </details>
          <details>
            <summary>
              <h3>Business audits, hiring and investor preparation</h3>
              <span className="inc">What’s included</span>
            </summary>
            <ul>
              <li>Business and marketing audits</li>
              <li>Hiring for the right roles</li>
              <li>Pitch deck and financial plan</li>
              <li>Investor introductions</li>
            </ul>
          </details>
        </div>
      </div>
    </section>
  );
}
