import Contact from '@/components/contact/Contact';
import Faq from '@/components/sections/Faq';
import Founders from '@/components/sections/Founders';
import Hero from '@/components/sections/Hero';
import Process from '@/components/sections/Process';
import Services from '@/components/sections/Services';
import SculptureLayer from '@/components/sculpture/SculptureLayer';
import Work from '@/components/work/Work';

/**
 * The home page: the sculpture layer, then the sections in selling order: what we do, proof,
 * services, process, founders, questions, enquiry.
 * Nav, Footer, glow and scrim come from the root layout.
 */
export default function HomePage() {
  return (
    <>
      <SculptureLayer />
      <main id="main">
        <Hero />
        <Work />
        <Services />
        <Process />
        <Founders />
        <Faq />
        <Contact />
      </main>
    </>
  );
}
