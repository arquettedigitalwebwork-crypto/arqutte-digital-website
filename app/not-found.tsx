export default function NotFound() {
  return (
    <main className="wrap" style={{ minHeight: "100svh", display: "grid", placeContent: "center start", gap: 32 }}>
      <img src="/img/logo-dark.webp" width={540} height={94} alt="Arquette Digital" style={{ width: 184, height: "auto" }} />
      <h1 className="h">Page not found</h1>
      <a className="btn" href="/" style={{ justifySelf: "start" }}>
        Go to the home page
      </a>
    </main>
  );
}
