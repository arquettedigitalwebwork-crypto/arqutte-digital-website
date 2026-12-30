export default function Header() {
  return (
    <>
      <header className="nav">
        <a className="brand" href="#top">
          <img src="/img/logo-dark.webp" width={540} height={94} alt="Arquette Digital, home" />
        </a>
        <nav aria-label="Main">
          <a href="#services">Services</a>
          <a href="#steps">12 steps</a>
          <a href="#numbers">Feasibility</a>
          <a href="#work">Work</a>
          <a href="#questions">Questions</a>
        </nav>
        <a className="btn ink" href="#contact">
          Book a free call
        </a>
        <details className="menu">
          <summary aria-label="Menu">
            <span></span>
            <span></span>
          </summary>
          <div>
            <a href="#services">Services</a>
            <a href="#steps">12 steps</a>
            <a href="#numbers">Feasibility</a>
            <a href="#work">Work</a>
            <a href="#questions">Questions</a>
            <a href="#contact">Contact</a>
          </div>
        </details>
      </header>
    </>
  );
}
