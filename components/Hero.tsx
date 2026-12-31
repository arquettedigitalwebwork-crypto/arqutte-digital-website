import Mark from "./Mark";

export default function Hero() {
  return (
    <>
      <section className="hero" id="top">
        <div className="hero-text">
          <h1>Business Consulting &amp; Digital Marketing Agency in Bangalore</h1>
          <p className="display">
            <span>Business</span> <span>Engineering for</span> <span>the Next Generation</span>
          </p>
          <div className="ask" data-ask>
            <fieldset>
              <legend className="sr">Where are you starting from?</legend>
              <label>
                <input type="radio" name="start" value="I have an idea" defaultChecked />I have an idea
              </label>
              <label>
                <input type="radio" name="start" value="I have money to invest" />I have money
              </label>
              <label>
                <input type="radio" name="start" value="I have a business" />I have a business
              </label>
            </fieldset>
            <div className="ask-out" aria-live="polite">
              <p data-say>Test it before you leave your job or sign a lease.</p>
              <a className="btn" href="#contact" data-go data-topic="I have an idea">
                <span>Test my idea</span>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d="M4 12h16M13 5l7 7-7 7"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  ></path>
                </svg>
              </a>
            </div>
          </div>
        </div>
        <div className="hero-art">
          <div className="reel">
            <video
              src="/video/team.mp4"
              poster="/video/team.webp"
              autoPlay
              muted
              loop
              playsInline
              aria-label="Arquette Digital’s team planning, filming and editing at a client’s clinic"
            ></video>
            <button className="pp" type="button" data-pause aria-label="Pause video">
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3 2h3.5v12H3zM9.5 2H13v12H9.5z" fill="#111"></path>
              </svg>
            </button>
          </div>
          <Mark id="a1" />
          <button className="watch" type="button" data-film>
            <i>
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M4 2l10 6-10 6z" fill="#111"></path>
              </svg>
            </i>
            <span>
              <b>Watch our film</b>
              <small>42 seconds, with sound</small>
            </span>
          </button>
        </div>
        <canvas className="gl" data-gl="hero" aria-hidden="true" />
      </section>
    </>
  );
}
