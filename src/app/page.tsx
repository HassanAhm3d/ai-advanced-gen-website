/*
 * Copyright (c) 2026 AI Advanced Gen. All rights reserved.
 * Published for display and portfolio review only — not licensed for
 * copying, reuse, or redistribution in any form.
 */
import Nav from '@/components/Nav';
import HeroSection from '@/components/HeroSection';
import ProofStrip from '@/components/ProofStrip';
import IntegrationsStrip from '@/components/IntegrationsStrip';
import ProblemSection from '@/components/ProblemSection';
import LaptopSection from '@/components/LaptopSection';
import ProcessSection from '@/components/ProcessSection';
import ResultsSection from '@/components/ResultsSection';
import TestimonialsSection from '@/components/TestimonialsSection';
import FAQSection from '@/components/FAQSection';
import ContactSection from '@/components/ContactSection';
import Footer from '@/components/Footer';
import GrainOverlay from '@/components/ui/GrainOverlay';
import Spotlight from '@/components/ui/Spotlight';

export default function Home() {
  return (
    <>
      <GrainOverlay />
      <Spotlight />
      <Nav />
      <main style={{ background: 'var(--bg)' }}>
        <HeroSection />
        <ProblemSection />
        <LaptopSection />
        <IntegrationsStrip />
        <ProcessSection />
        <ResultsSection />
        <TestimonialsSection />
        <FAQSection />
        <ProofStrip />
        <ContactSection />
      </main>
      <Footer />
    </>
  );
}
