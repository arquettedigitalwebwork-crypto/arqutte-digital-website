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
            <p className="count" data-count aria-live="polite">
              500
            </p>
            <p data-note>sales a month to break even. That is about 20 a day over 26 days.</p>
            <svg viewBox="0 0 560 250" aria-hidden="true">
              <path data-s="area"></path>
              <line className="base" x1="0" y1="222" x2="560" y2="222"></line>
              <path data-s="costs"></path>
              <path data-s="income"></path>
              <line data-s="drop"></line>
              <circle data-s="dot" r="9"></circle>
              <text data-s="tc">Costs</text>
              <text data-s="ti" textAnchor="end">
                Income
              </text>
              <text data-s="tb" textAnchor="middle" y="244">
                Break-even
              </text>
            </svg>
          </div>
        </div>
      </section>
    </>
  );
}
