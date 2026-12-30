import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Logos from "@/components/Logos";
import Steps from "@/components/Steps";
import Numbers from "@/components/Numbers";
import Services from "@/components/Services";
import Work from "@/components/Work";
import About from "@/components/About";
import Start from "@/components/Start";
import Industries from "@/components/Industries";
import Questions from "@/components/Questions";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import Film from "@/components/Film";
import Interactions from "@/components/Interactions";
import Assistant from "@/components/Assistant";
import schema from "@/lib/schema.json";

// The chatbot is hidden for now. Change to true to show her.
const SHOW_MAYA: boolean = false;

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header />
      <main id="main">
        <Hero />
        <Logos />
        <Steps />
        <Numbers />
        <Services />
        <Work />
        <About />
        <Start />
        <Industries />
        <Questions />
        <Contact />
      </main>
      <Footer />
      <Film />
      <Interactions />
      {SHOW_MAYA && <Assistant />}
    </>
  );
}
