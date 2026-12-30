import SocialIcon from "./SocialIcon";

export default function About() {
  return (
    <>
      <section className="about wrap" id="about">
        <figure>
          <img src="/img/founder-colour.webp" width={620} height={775} alt="Akash O M, founder of Arquette Digital" loading="lazy" />
          <figcaption>
            <b>Akash O M</b>
            <span>Founder</span>
            <a href="https://www.linkedin.com/in/akashom/" target="_blank" rel="noopener">
              <SocialIcon name="LinkedIn" />
              LinkedIn
            </a>
          </figcaption>
        </figure>
        <div>
          <h2 className="h">You wanted to run a business. Now you manage five vendors.</h2>
          <p className="lead">
            The CA is waiting for documents. The designer is waiting for the name. The developer is waiting for the logo. And you’re chasing
            all of them.
          </p>
          <p className="lead">
            With us, you make one call. The people who study your numbers sit with the people who build your brand, website and marketing.
          </p>
          <ul className="promises">
            <li>Research before spending</li>
            <li>Your website, accounts and data stay in your name</li>
            <li>A monthly report with the cost of each enquiry</li>
            <li>No promises of rankings, returns or funding, because nobody can honestly guarantee them</li>
          </ul>
        </div>
      </section>
    </>
  );
}
