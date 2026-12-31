import MapFrame from "./MapFrame";
import Mark from "./Mark";
import SocialIcon from "./SocialIcon";

export default function Contact() {
  return (
    <>
      <section className="contact wrap" id="contact">
        <div className="finale">
          <img src="/img/night-bg.webp" width={1344} height={784} alt="" loading="lazy" />
          <canvas className="gl" data-gl="night" aria-hidden="true" />
          <Mark id="a3" />
          <div>
            <h2 className="h">Ready to start, build or scale your business?</h2>
            <p className="lead">Tell us where you are. The first call is free.</p>
          </div>
        </div>
        <div className="card">
          <div className="say">
            <dl>
              <div>
                <dt>Call</dt>
                <dd>
                  <a href="tel:+918660086039">+91 86600 86039</a>
                  <a href="tel:+918050355854">+91 80503 55854</a>
                </dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>
                  <a href="mailto:info@arquettedigital.com">info@arquettedigital.com</a>
                </dd>
              </div>
              <div>
                <dt>Office</dt>
                <dd>
                  <address>Ground Floor, No. 9, 6th Main Rd, SBM Colony, Anandnagar, Hebbal, Bengaluru, Karnataka 560032</address>
                  <a
                    href="https://www.google.com/maps/search/?api=1&query=Arquette%20Digital%20Hebbal%20Bengaluru&query_place_id=ChIJ6ZqV0CUXrjsRkAg1NOoMdMI"
                    target="_blank"
                    rel="noopener"
                  >
                    Open in Google Maps
                  </a>
                </dd>
              </div>
            </dl>
          </div>
          <form data-form>
            <label htmlFor="f-name">Your name</label>
            <input id="f-name" name="name" autoComplete="name" required />
            <label htmlFor="f-biz">Business name and area</label>
            <input id="f-biz" name="business" placeholder="Or your idea, if it’s new" />
            <label htmlFor="f-topic">Where are you starting from?</label>
            <select id="f-topic" name="topic" required>
              <option value="">Choose one</option>
              <option>I have an idea</option>
              <option>I have money to invest</option>
              <option>I have a business</option>
              <option>I want a feasibility report</option>
            </select>
            <label htmlFor="f-more">Tell us a little more</label>
            <textarea id="f-more" name="more" rows={3}></textarea>
            <button className="btn" type="submit">
              <SocialIcon name="WhatsApp" plain />
              <span>Send on WhatsApp</span>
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
            </button>
            <small>This opens WhatsApp with your message ready to send. Nothing is saved on this website.</small>
          </form>
        </div>
        <MapFrame />
      </section>
    </>
  );
}
