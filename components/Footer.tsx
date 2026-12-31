import SocialIcon from "./SocialIcon";

export default function Footer() {
  return (
    <>
      <footer className="wrap">
        <img src="/img/logo-light.webp" width={540} height={94} alt="Arquette Digital" loading="lazy" />
        <nav aria-label="Footer">
          <a href="https://www.instagram.com/arquette_digital" target="_blank" rel="noopener">
            <SocialIcon name="Instagram" />
            Instagram
          </a>
          <a href="https://www.youtube.com/@Arquette_Digital" target="_blank" rel="noopener">
            <SocialIcon name="YouTube" />
            YouTube
          </a>
          <a href="https://wa.me/918660086039" target="_blank" rel="noopener">
            <SocialIcon name="WhatsApp" />
            WhatsApp
          </a>
          <a href="#top">Back to top</a>
        </nav>
        <p>© 2026 Arquette Digital, a GrowthGenie Global Solutions LLP company.</p>
      </footer>
    </>
  );
}
