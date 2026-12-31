import Mark from "./Mark";

const steps = [
  ["Idea", "We put it on one page: who buys, and why."],
  ["Feasibility", "We check demand, rivals, cost and break-even before you spend."],
  ["Registration", "We help you pick the company type. Our CA partners file the papers."],
  ["Branding", "A name and a look that customers remember."],
  ["Website", "A fast site that answers questions and brings enquiries."],
  ["AI systems", "Every lead gets a quick reply and lands in one list."],
  ["SOPs", "Simple written steps, so work runs the same way every day."],
  ["Hiring", "We help you write the roles, meet people and choose."],
  ["Launch", "One checklist for opening day, from signboard to Google profile."],
  ["Marketing", "SEO, Google Ads and social media, planned as one."],
  ["Growth", "A monthly look at the cost of each enquiry, and what to fix next."],
  ["Investment", "A pitch deck and numbers investors can read. We never promise funding."],
];

/** The 3D A gains one block for each step while the visitor scrolls (lib/motion.js). */
export default function Steps() {
  return (
    <section className="journey" id="steps" data-journey>
      <div className="pin">
        <canvas className="gl" data-gl="steps" aria-hidden="true" />
        <Mark id="a2" />
        <div className="tell">
          <h2>One team, from idea to investment</h2>
          <p className="step-n" aria-hidden="true">
            <b data-num dangerouslySetInnerHTML={{ __html: "1" }} />
            <span>of 12</span>
          </p>
          <ol>
            {steps.map(([name, text], i) => (
              <li key={name} className={i ? undefined : "on"}>
                <span className="sr">{i + 1} of 12</span>
                <h3>{name}</h3>
                <p>{text}</p>
                <a href="#contact" data-step={`Step ${i + 1}, ${name}`}>
                  I need help here
                </a>
              </li>
            ))}
          </ol>
        </div>
        <div className="rail" role="group" aria-label="Choose a step">
          <i aria-hidden="true" />
          {steps.map(([name], i) => (
            <button key={name} type="button" aria-label={`Step ${i + 1}, ${name}`}>
              {name}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
