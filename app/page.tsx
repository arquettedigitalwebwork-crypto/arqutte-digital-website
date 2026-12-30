import Blocks from "@/components/Blocks";
import BottomBar from "@/components/BottomBar";
import Calculator from "@/components/Calculator";
import Header from "@/components/Header";
import LeadForm from "@/components/LeadForm";
import Logo3D from "@/components/Logo3D";
import LogoStrip from "@/components/LogoStrip";
import Peek from "@/components/Peek";
import Projects from "@/components/Projects";
import ServicesScene from "@/components/ServicesScene";
import SmoothScroll from "@/components/SmoothScroll";
import { doors, healthcare, howItWorks, industries, nav, promises, questions, services, site, stages } from "@/content/home";
import schema from "@/content/schema.json";

type Faq = { name: string; acceptedAnswer: { text: string } };
// The visible FAQs and the FAQ schema share one source, so they can never drift apart.
const faqs = (schema["@graph"].find((n) => n["@type"] === "FAQPage") as unknown as { mainEntity: Faq[] }).mainEntity;

// Runs while the page is parsed, before React, so nothing jumps: folded parts open on wide screens,
// and a stacked panel that takes keyboard focus scrolls into view instead of staying covered.
const boot = `(()=>{
const w=matchMedia("(min-width:941px)"),folds=document.querySelectorAll(".fold"),fold=()=>folds.forEach(d=>{d.open=w.matches||"first"in d.dataset;d.firstElementChild.tabIndex=w.matches?-1:0});
fold();w.addEventListener("change",fold);if(!w.matches)document.querySelector(".faq details").open=false;
const s=document.querySelector(".doors");s.addEventListener("focusin",e=>{const d=e.target.closest("details"),c=getComputedStyle(d);if(c.position!=="sticky"||!e.target.matches(":focus-visible"))return;
let y=s.getBoundingClientRect().top+scrollY;for(let q=d.previousElementSibling;q;q=q.previousElementSibling)y+=q.offsetHeight+24;scrollTo(0,y-parseFloat(c.top))});
})()`;

const ext = { target: "_blank", rel: "noopener" };

export default function Home() {
  return (
    <>
      <link rel="canonical" href={site.url} />
      <meta property="og:url" content={site.url} />
      <meta name="robots" content="index, follow, max-image-preview:large" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

      <a className="skip" href="#main">Skip to content</a>
      <Header />

      <main id="main">
        <div className="scene dark">
          <section className="hero">
            <Logo3D />
            <div className="in">
              <h1>Business Consulting &amp; Digital Marketing Agency in Bangalore</h1>
              <p className="big">Business Engineering for the Next Generation</p>
              <div className="foot">
                <p className="lead">
                  Arquette Digital is a business consulting firm and digital marketing agency in Hebbal, Bangalore. We take a business from idea to investment:
                  research, company registration, branding, website, AI systems, hiring, launch and marketing. Founders, investors, clinics and growing companies
                  work with one team at every step.
                </p>
                <div>
                  <div className="acts">
                    <a className="btn" href="#contact" data-path="idea">Start your business</a>
                    <a className="btn ghost" href="#contact" data-path="report">Get a feasibility report</a>
                  </div>
                  <small>The first 30-minute call is free.</small>
                </div>
              </div>
              <div className="mark">
                <img src="/img/a.webp" alt="" width={1100} height={821} fetchPriority="high" />
              </div>
            </div>
          </section>

          <section className="start" id="start">
            <h2>Where are you starting from?</h2>
            <div className="doors in">
              {doors.map((d, i) => (
                <details className="fold" key={d.path} data-first={i === 0 ? "" : undefined} open={i === 0} suppressHydrationWarning>
                  <summary suppressHydrationWarning><h3>{d.title}</h3></summary>
                  <div className="door">
                    <p>{d.text}</p>
                    <ul>{d.points.map((p) => <li key={p}>{p}</li>)}</ul>
                    <a className="btn ink" href="#contact" data-path={d.path}>{d.action}</a>
                    <Blocks scene={d.path} />
                  </div>
                </details>
              ))}
            </div>
          </section>
        </div>

        <section className="band stone" id="framework">
          <div className="in">
            <div className="head">
              <h2>From idea to investment in 12 steps</h2>
              <p>Most firms do one of these and send you elsewhere for the rest. We stay for all 12. Pick the step you’re stuck on, and we’ll start the call there.</p>
            </div>
            <div className="stair">
              {stages.map((s, i) => (
                <div className="stage" key={s.name}>
                  <h3>{s.name}</h3>
                  <ol start={i * 3 + 1}>
                    {s.steps.map((step, j) => {
                      const n = i * 3 + j + 1;
                      return (
                        <li key={step} style={{ "--n": n, "--j": j } as React.CSSProperties}>
                          <a href="#contact" data-step={`Step ${n}: ${step}`}><b>{n}</b>{step}</a>
                        </li>
                      );
                    })}
                  </ol>
                  <p>{s.result}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="band dark" id="feasibility">
          <div className="in feas">
            <div className="ask">
              <h2>Know your numbers before you sign a lease</h2>
              <p className="sub">How many sales a month does your business need just to cover its costs? Try it here with your own numbers.</p>
              <details className="fold harder" suppressHydrationWarning>
                <summary suppressHydrationWarning>The full feasibility report then answers the harder questions:</summary>
                <ul>{questions.map((q) => <li key={q}>{q}</li>)}</ul>
              </details>
            </div>
            <Calculator />
          </div>
        </section>

        <section className="band" id="services">
          <div className="in">
            <div className="head">
              <h2>Business consulting services, from paperwork to growth</h2>
              <p>Use one service or all six. The same team handles every one, so you explain your business only once.</p>
            </div>
            <div className="services">
              <ServicesScene />
              <div className="serv" suppressHydrationWarning>
                {services.map((s) => (
                  <details className="fold" key={s.name} suppressHydrationWarning>
                    <summary suppressHydrationWarning><h3>{s.name}</h3></summary>
                    <ul>{s.items.map((i) => <li key={i}>{i}</li>)}</ul>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="work" id="work">
          <div className="in">
            <h2>From clinics in Bangalore to robotics in Denmark</h2>
            <p className="sub">These are real businesses you can check. Open their websites and see for yourself.</p>
          </div>
          <Projects />
          <LogoStrip />
          <div className="in index">
            <details className="fold group" suppressHydrationWarning>
              <summary suppressHydrationWarning><h3>Healthcare</h3></summary>
              <ul>
                {healthcare.map(([name, detail, href]) => (
                  <li key={name}><a href={href} {...ext}>{name}</a><span>{detail}</span></li>
                ))}
              </ul>
            </details>
            <div className="group">
              <h3>Technology</h3>
              <ul><li><a href="https://easyrobotics.biz/" {...ext}>EasyRobotics</a><span>Robotics, Denmark. Website work.</span></li></ul>
            </div>
            <div className="group">
              <h3>Our own product</h3>
              <div className="own">
                <a href="https://camitra.in/" {...ext}><img src="/img/clients/camitra.webp" alt="CA Mitra" width={170} height={75} loading="lazy" /></a>
                <p>We don’t only advise. CA Mitra is our platform for chartered accountants and CA firms.</p>
              </div>
            </div>
            <Peek />
          </div>
        </section>

        <section id="why">
          <div className="band stone">
            <div className="in why">
              <div className="others">
                <h2>You wanted to run a business. Now you manage five vendors.</h2>
                <p><span className="fill">The CA is waiting for documents. The designer is waiting for the name. The developer is waiting for the logo. And you’re chasing all of them.</span></p>
              </div>
              <div className="compare">
                <details className="fold" suppressHydrationWarning>
                  <summary suppressHydrationWarning><h3>A digital marketing agency</h3></summary>
                  <p>Usually joins after you open. It can bring people in, but it can’t fix a wrong location or a wrong price.</p>
                </details>
                <details className="fold" suppressHydrationWarning>
                  <summary suppressHydrationWarning><h3>A business consultant</h3></summary>
                  <p>Usually writes the plan. Then you go looking for people to carry it out.</p>
                </details>
                <div className="us">
                  <h3>Arquette Digital</h3>
                  <p>We help you decide what to build, then build it with you. The people who study your numbers sit with the people who create your brand, website and marketing.</p>
                  <p>If something isn’t working, you make one call.</p>
                </div>
              </div>
            </div>
          </div>
          <div className="band dark slab">
            <div className="in founder">
              <img src="/img/akash-o-m.webp" alt="Akash O M, founder of Arquette Digital" width={720} height={720} loading="lazy" />
              <div>
                <h3>Started by a business owner, for business owners</h3>
                <p>Akash O M runs multiple businesses and founded Arquette Digital so that other owners need only one team, from registering the company to growing it.</p>
                <p>The company’s mission is to help <strong>1,00,000 businesses across India by 2030</strong>.</p>
                <p className="sign">
                  <strong>Akash O M</strong><br />Founder, Arquette Digital<br />
                  <a href="https://www.linkedin.com/in/akashom/" target="_blank" rel="me noopener">Akash on LinkedIn</a>
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="how" id="how">
          <div className="pinned">
            <h2>See the plan before you commit to the work</h2>
            <ol>
              {howItWorks.map(([when, title, text]) => (
                <li key={title}>
                  <details className="fold" suppressHydrationWarning>
                    <summary suppressHydrationWarning><span><b>{when}</b><h3>{title}</h3></span></summary>
                    <p>{text}</p>
                  </details>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="band dark prom">
          <div className="in">
            <h2>What we put in writing</h2>
            <ul>{promises.map((p) => <li key={p}>{p}</li>)}</ul>
          </div>
          <img src="/img/a.webp" alt="" width={1100} height={821} loading="lazy" />
        </section>

        <section className="band stone" id="bangalore">
          <div className="in local">
            <details className="fold" suppressHydrationWarning>
              <summary suppressHydrationWarning><h2>Business consultants in Bangalore for 11 industries</h2></summary>
              <ul>{industries.map((i) => <li key={i}>{i}</li>)}</ul>
            </details>
            <p>
              Our office is in Hebbal. We work with owners across Bangalore, including Koramangala, HSR Layout, Indiranagar, MG Road, Whitefield and Electronic
              City. A clinic in Indiranagar and a cafe in HSR Layout don’t win customers the same way, so we study your area first.
            </p>
          </div>
        </section>

        <section className="band" id="faq">
          <div className="in faq">
            <h2>Questions owners ask us</h2>
            <div>
              {faqs.map((f, i) => (
                <details key={f.name} open={i === 0} suppressHydrationWarning>
                  <summary><h3>{f.name}</h3></summary>
                  <p>{f.acceptedAnswer.text}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="band dark" id="contact">
          <div className="in contact">
            <div className="ready">
              <h2>Ready to start, build or scale your business?</h2>
              <p className="sub">Tell us where you are. The first call is free.</p>
            </div>
            <LeadForm />
            <div className="reach">
              <address>
                <div className="call"><b>Call</b><a href="tel:+918660086039">+91 86600 86039</a><a href="tel:+918050355854">+91 80503 55854</a></div>
                <div><b>Email</b><a href="mailto:info@arquettedigital.com">info@arquettedigital.com</a></div>
                <div>
                  <b>Office</b>
                  <span>Arquette Digital<br />Ground Floor, No. 9, 6th Main Rd, SBM Colony, Anandnagar, Hebbal, Bengaluru, Karnataka 560032</span>
                  <a href={site.maps} {...ext}>Directions and reviews on Google Maps</a>
                </div>
              </address>
              <iframe className="map" src={site.mapEmbed} title="Map to the Arquette Digital office in Hebbal" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
            </div>
          </div>
        </section>
        <script dangerouslySetInnerHTML={{ __html: boot }} />
      </main>

      <footer className="dark">
        <p className="motto">Build. Operate. Grow.</p>
        <div className="in">
          <div>
            <img src="/img/logo.webp" alt="Arquette Digital" width={540} height={94} loading="lazy" />
            <p>© 2026 Arquette Digital, a GrowthGenie Global Solutions LLP company.</p>
          </div>
          <ul>{nav.map(([label, href]) => <li key={href}><a href={href}>{label}</a></li>)}</ul>
          <ul>
            <li><a href="https://www.instagram.com/arquette_digital" {...ext}>Instagram</a></li>
            <li><a href="https://www.youtube.com/@Arquette_Digital" {...ext}>YouTube</a></li>
            <li><a href={`https://wa.me/${site.whatsapp}`} {...ext}>WhatsApp</a></li>
          </ul>
        </div>
      </footer>
      <BottomBar />
      <SmoothScroll />
    </>
  );
}
