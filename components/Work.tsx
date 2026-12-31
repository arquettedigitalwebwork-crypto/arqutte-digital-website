export default function Work() {
  return (
    <>
      <section className="work" id="work">
        <div className="head wrap">
          <h2 className="h">From clinics in Bangalore to robotics in Denmark</h2>
          <div className="arrows">
            <button type="button" data-prev aria-label="Previous clients">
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
            <button type="button" data-next aria-label="More clients">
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
          </div>
        </div>
        <ul className="shelf" data-shelf tabIndex={0} aria-label="Client websites">
          <li>
            <a href="https://devitafacialcare.in/" target="_blank" rel="noopener">
              <div className="shot">
                <img
                  src="/img/work/devita.webp"
                  width={1280}
                  height={820}
                  alt="Devita Dental and Maxillo Facial Care website"
                  loading="lazy"
                />
              </div>
              <b>Devita Dental and Maxillo Facial Care</b>
              <span>Dental, Rajajinagar</span>
            </a>
          </li>
          <li>
            <a href="https://easyrobotics.biz/" target="_blank" rel="noopener">
              <div className="shot">
                <img src="/img/work/easyrobotics.webp" width={1280} height={820} alt="EasyRobotics website" loading="lazy" />
              </div>
              <b>EasyRobotics</b>
              <span>Robotics, Denmark. Website work</span>
            </a>
          </li>
          <li>
            <a href="https://pralash.com/" target="_blank" rel="noopener">
              <div className="shot">
                <img src="/img/work/pralash.webp" width={1280} height={820} alt="PRALASH Dermystique & Dentique website" loading="lazy" />
              </div>
              <b>PRALASH Dermystique &amp; Dentique</b>
              <span>Skin, hair and dental, Bangalore</span>
            </a>
          </li>
          <li>
            <a href="https://dentaldestinationblr.com/" target="_blank" rel="noopener">
              <div className="shot">
                <img src="/img/work/dental.webp" width={1280} height={820} alt="Dental Destination website" loading="lazy" />
              </div>
              <b>Dental Destination</b>
              <span>Dental, Frazer Town</span>
            </a>
          </li>
          <li>
            <a href="https://theariah.com/" target="_blank" rel="noopener">
              <div className="shot">
                <img src="/img/work/ariah.webp" width={1280} height={820} alt="Ariah Aesthetics website" loading="lazy" />
              </div>
              <b>Ariah Aesthetics</b>
              <span>Skin, hair and cosmetic surgery, Thanisandra</span>
            </a>
          </li>
          <li>
            <a href="https://umbrellaaesthetics.com/" target="_blank" rel="noopener">
              <div className="shot">
                <img src="/img/work/umbrella.webp" width={1280} height={820} alt="Umbrella Aesthetics website" loading="lazy" />
              </div>
              <b>Umbrella Aesthetics</b>
              <span>Dental, skin and hair, Mysuru</span>
            </a>
          </li>
          <li>
            <a href="https://www.excellenthealthcare.in/" target="_blank" rel="noopener">
              <div className="shot">
                <img src="/img/work/excell.webp" width={1280} height={820} alt="Excell ENT Clinic website" loading="lazy" />
              </div>
              <b>Excell ENT Clinic</b>
              <span>ENT, Bangalore</span>
            </a>
          </li>
          <li>
            <a href="https://www.perfectuclinics.com/" target="_blank" rel="noopener">
              <div className="shot">
                <img src="/img/work/perfectu.webp" width={1280} height={820} alt="Perfect U website" loading="lazy" />
              </div>
              <b>Perfect U</b>
              <span>Skin and hair, Bangalore</span>
            </a>
          </li>
        </ul>
        <div className="wrap">
          <div className="track" aria-hidden="true">
            <i data-track />
          </div>
          <a className="own" href="https://camitra.in/" target="_blank" rel="noopener">
            <div>
              <p>Our own product</p>
              <h3>We don’t only advise. We’re building CA Mitra, for chartered accountants and CA firms.</h3>
              <span className="more">
                Visit CA Mitra{" "}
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
              </span>
            </div>
            <img src="/img/work/camitra.webp" width={960} height={615} alt="CA Mitra’s website" loading="lazy" />
          </a>
        </div>
      </section>
    </>
  );
}
