export default function Logos() {
  return (
    <>
      <section className="logos" aria-labelledby="logos-h">
        <h2 id="logos-h">Businesses we work with</h2>
        <div className="belt" data-belt>
          <ul>
            <li>
              <img src="/img/clients/excell.webp" alt="Excell ENT Clinic" width={218} height={56} />
            </li>
            <li>
              <img src="/img/clients/umbrella.webp" alt="Umbrella Aesthetics" width={108} height={100} />
            </li>
            <li>
              <img src="/img/clients/devita.webp" alt="Devita Dental and Maxillo Facial Care" width={249} height={56} />
            </li>
            <li>
              <img src="/img/clients/pralash.webp" alt="PRALASH Dermystique & Dentique" width={170} height={56} />
            </li>
            <li>
              <img src="/img/clients/ariah.webp" alt="Ariah Aesthetics" width={146} height={85} />
            </li>
            <li>
              <img src="/img/clients/dentaldestination.webp" alt="Dental Destination" width={100} height={100} />
            </li>
            <li>
              <img src="/img/clients/perfectu.webp" alt="Perfect U" width={100} height={100} />
            </li>
            <li>
              <img src="/img/clients/easyrobotics.webp" alt="EasyRobotics" width={294} height={56} />
            </li>
          </ul>
          <ul aria-hidden="true">
            <li>
              <img src="/img/clients/excell.webp" alt="" width={218} height={56} />
            </li>
            <li>
              <img src="/img/clients/umbrella.webp" alt="" width={108} height={100} />
            </li>
            <li>
              <img src="/img/clients/devita.webp" alt="" width={249} height={56} />
            </li>
            <li>
              <img src="/img/clients/pralash.webp" alt="" width={170} height={56} />
            </li>
            <li>
              <img src="/img/clients/ariah.webp" alt="" width={146} height={85} />
            </li>
            <li>
              <img src="/img/clients/dentaldestination.webp" alt="" width={100} height={100} />
            </li>
            <li>
              <img src="/img/clients/perfectu.webp" alt="" width={100} height={100} />
            </li>
            <li>
              <img src="/img/clients/easyrobotics.webp" alt="" width={294} height={56} />
            </li>
          </ul>
        </div>
        <button className="pp" type="button" data-pause-belt aria-label="Pause logos">
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M3 2h3.5v12H3zM9.5 2H13v12H9.5z" fill="#111"></path>
          </svg>
        </button>
      </section>
    </>
  );
}
