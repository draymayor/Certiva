import { Hero } from "@/components/home/Hero";
import { TrustedByCarousel } from "@/components/home/TrustedByCarousel";
import { ProblemSection } from "@/components/home/ProblemSection";
import { StatsBanner } from "@/components/home/StatsBanner";
import { AboutSection } from "@/components/home/AboutSection";
import { DramaticBanner } from "@/components/home/DramaticBanner";
import { ProductCards } from "@/components/home/ProductCards";
import { VerificationTimeline } from "@/components/home/VerificationTimeline";
import { WhyCertiva } from "@/components/home/WhyCertiva";
import { UseCases } from "@/components/home/UseCases";
import { LandscapeSplit } from "@/components/home/LandscapeSplit";
import { CertificatePreview } from "@/components/home/CertificatePreview";
import { FAQSection } from "@/components/home/FAQSection";
import { BlogSection } from "@/components/home/BlogSection";
// TESTIMONIALS - Hidden until real user reviews
// are collected. Uncomment to restore.
// import Testimonials from "@/components/sections/Testimonials";
import { FinalCTA } from "@/components/home/FinalCTA";

export default function HomePage() {
  return (
    <>
      <Hero />
      <TrustedByCarousel />
      <StatsBanner />
      <ProblemSection />
      <AboutSection />
      <DramaticBanner />
      <ProductCards />
      <VerificationTimeline />
      <WhyCertiva />
      <UseCases />
      <LandscapeSplit />
      <CertificatePreview />
      <FAQSection />
      <BlogSection />
      {/* TESTIMONIALS - Hidden until real user reviews
          are collected. Uncomment to restore.
      <Testimonials />
      */}
      <FinalCTA />
    </>
  );
}
