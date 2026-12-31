export default function Numbers() {
  return (
    <>
      <section className="numbers wrap" id="numbers">
        <div className="head">
          <h2 className="h">Know your numbers before you sign a lease</h2>
          <p>How many sales do you need each month just to cover your costs? Move the sliders and see.</p>
        </div>
        <div className="planner" data-planner>
          <div className="controls">
            <label htmlFor="cost">
              Monthly costs: rent, salaries, bills<output data-o="cost">₹2,50,000</output>
            </label>
            <input id="cost" type="range" min="50000" max="1000000" step="10000" defaultValue="250000" />
            <label htmlFor="price">
              Price of one sale<output data-o="price">₹800</output>
            </label>
            <input id="price" type="range" min="100" max="5000" step="50" defaultValue="800" />
            <label htmlFor="unit">
              Your cost for that sale<output data-o="unit">₹300</output>
            </label>
            <input id="unit" type="range" min="0" max="4000" step="50" defaultValue="300" />
          </div>
          <div className="next">
            <a className="btn" href="#contact" data-topic="I want a feasibility report">
              <span>Get my feasibility report</span>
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
            <small>
              This is a simple estimate before tax and loan payments. The full report also checks demand, competitors, location and risk.
            </small>
          </div>
          <div className="answer">
            <p className="count">
              <span className="sr" data-count aria-live="polite">
                500
              </span>
              <b data-roll aria-hidden="true" dangerouslySetInnerHTML={{ __html: "500" }} />
            </p>
            <p data-note>sales a month to break even. That is about 20 a day over 26 days.</p>
          </div>
          <svg data-chart role="img" aria-label="Costs and income lines crossing at break-even" />
        </div>
      </section>
    </>
  );
}
