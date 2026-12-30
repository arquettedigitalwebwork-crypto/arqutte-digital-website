export default function Steps() {
  return (
    <>
      <section className="journey" id="steps" data-journey>
        <div className="pin">
          <div className="build" aria-hidden="true">
            <img src="/img/build/01.webp" width={960} height={860} alt="" className="on" loading="lazy" />
            <img src="/img/build/02.webp" width={960} height={860} alt="" loading="lazy" />
            <img src="/img/build/03.webp" width={960} height={860} alt="" loading="lazy" />
            <img src="/img/build/04.webp" width={960} height={860} alt="" loading="lazy" />
            <img src="/img/build/05.webp" width={960} height={860} alt="" loading="lazy" />
            <img src="/img/build/06.webp" width={960} height={860} alt="" loading="lazy" />
            <img src="/img/build/07.webp" width={960} height={860} alt="" loading="lazy" />
            <img src="/img/build/08.webp" width={960} height={860} alt="" loading="lazy" />
            <img src="/img/build/09.webp" width={960} height={860} alt="" loading="lazy" />
            <img src="/img/build/10.webp" width={960} height={860} alt="" loading="lazy" />
            <img src="/img/build/11.webp" width={960} height={860} alt="" loading="lazy" />
            <img src="/img/build/12.webp" width={960} height={860} alt="" loading="lazy" />
          </div>
          <div className="tell">
            <h2>One team, from idea to investment</h2>
            <ol>
              <li className="on">
                <b>1</b>
                <span>of 12</span>
                <h3>Idea</h3>
                <p>We put it on one page: who buys, and why.</p>
                <a href="#contact" data-step="Step 1, Idea">
                  I need help here
                </a>
              </li>
              <li>
                <b>2</b>
                <span>of 12</span>
                <h3>Feasibility</h3>
                <p>We check demand, rivals, cost and break-even before you spend.</p>
                <a href="#contact" data-step="Step 2, Feasibility">
                  I need help here
                </a>
              </li>
              <li>
                <b>3</b>
                <span>of 12</span>
                <h3>Registration</h3>
                <p>We help you pick the company type. Our CA partners file the papers.</p>
                <a href="#contact" data-step="Step 3, Registration">
                  I need help here
                </a>
              </li>
              <li>
                <b>4</b>
                <span>of 12</span>
                <h3>Branding</h3>
                <p>A name and a look that customers remember.</p>
                <a href="#contact" data-step="Step 4, Branding">
                  I need help here
                </a>
              </li>
              <li>
                <b>5</b>
                <span>of 12</span>
                <h3>Website</h3>
                <p>A fast site that answers questions and brings enquiries.</p>
                <a href="#contact" data-step="Step 5, Website">
                  I need help here
                </a>
              </li>
              <li>
                <b>6</b>
                <span>of 12</span>
                <h3>AI systems</h3>
                <p>Every lead gets a quick reply and lands in one list.</p>
                <a href="#contact" data-step="Step 6, AI systems">
                  I need help here
                </a>
              </li>
              <li>
                <b>7</b>
                <span>of 12</span>
                <h3>SOPs</h3>
                <p>Simple written steps, so work runs the same way every day.</p>
                <a href="#contact" data-step="Step 7, SOPs">
                  I need help here
                </a>
              </li>
              <li>
                <b>8</b>
                <span>of 12</span>
                <h3>Hiring</h3>
                <p>We help you write the roles, meet people and choose.</p>
                <a href="#contact" data-step="Step 8, Hiring">
                  I need help here
                </a>
              </li>
              <li>
                <b>9</b>
                <span>of 12</span>
                <h3>Launch</h3>
                <p>One checklist for opening day, from signboard to Google profile.</p>
                <a href="#contact" data-step="Step 9, Launch">
                  I need help here
                </a>
              </li>
              <li>
                <b>10</b>
                <span>of 12</span>
                <h3>Marketing</h3>
                <p>SEO, Google Ads and social media, planned as one.</p>
                <a href="#contact" data-step="Step 10, Marketing">
                  I need help here
                </a>
              </li>
              <li>
                <b>11</b>
                <span>of 12</span>
                <h3>Growth</h3>
                <p>A monthly look at the cost of each enquiry, and what to fix next.</p>
                <a href="#contact" data-step="Step 11, Growth">
                  I need help here
                </a>
              </li>
              <li>
                <b>12</b>
                <span>of 12</span>
                <h3>Investment</h3>
                <p>A pitch deck and numbers investors can read. We never promise funding.</p>
                <a href="#contact" data-step="Step 12, Investment">
                  I need help here
                </a>
              </li>
            </ol>
          </div>
          <div className="rail" role="group" aria-label="Choose a step">
            <button type="button" data-n="1" aria-label="Step 1, Idea">
              <span>Idea</span>
            </button>
            <button type="button" data-n="2" aria-label="Step 2, Feasibility">
              <span>Feasibility</span>
            </button>
            <button type="button" data-n="3" aria-label="Step 3, Registration">
              <span>Registration</span>
            </button>
            <button type="button" data-n="4" aria-label="Step 4, Branding">
              <span>Branding</span>
            </button>
            <button type="button" data-n="5" aria-label="Step 5, Website">
              <span>Website</span>
            </button>
            <button type="button" data-n="6" aria-label="Step 6, AI systems">
              <span>AI systems</span>
            </button>
            <button type="button" data-n="7" aria-label="Step 7, SOPs">
              <span>SOPs</span>
            </button>
            <button type="button" data-n="8" aria-label="Step 8, Hiring">
              <span>Hiring</span>
            </button>
            <button type="button" data-n="9" aria-label="Step 9, Launch">
              <span>Launch</span>
            </button>
            <button type="button" data-n="10" aria-label="Step 10, Marketing">
              <span>Marketing</span>
            </button>
            <button type="button" data-n="11" aria-label="Step 11, Growth">
              <span>Growth</span>
            </button>
            <button type="button" data-n="12" aria-label="Step 12, Investment">
              <span>Investment</span>
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
