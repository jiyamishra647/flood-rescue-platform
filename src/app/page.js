import LandingNavbar from "@/components/landing/LandingNavbar";
import HeroSection from "@/components/landing/HeroSection";
import FeaturesSection from "@/components/landing/FeaturesSection";
import HowItWorksSection from "@/components/landing/HowItWorksSection";
import ImpactSection from "@/components/landing/ImpactSection";
import MapPreviewSection from "@/components/landing/MapPreviewSection";
import AboutSection from "@/components/landing/AboutSection";
import LandingFooter from "@/components/landing/LandingFooter";

export const metadata = {
  title: "ResQFlow — Flood Emergency Rescue & Supply Coordination",
  description:
    "When floods strike, getting help should be simple. ResQFlow connects people affected by floods with rescue operators who coordinate emergency requests, rescue resources and essential supplies.",
};

export default function Home() {
  return (
    <div id="top" className="min-h-screen bg-[#0F1F17] text-[#C7CBB8] selection:bg-[#3E5A3F]/50 selection:text-[#F4F5EE]">
      {/* Transparent Forest-Green Navigation Bar */}
      <LandingNavbar />

      <main>
        {/* 1. HERO SECTION: "When floods strike, getting help should be simple." */}
        <HeroSection />

        {/* 2. WHAT RESQFLOW DOES: 4 Core Activities Explained Simply */}
        <FeaturesSection />

        {/* 3. HOW IT WORKS: Simple Visual 3-Step Workflow */}
        <HowItWorksSection />

        {/* 4. TWO SIDES OF RESQFLOW: For Citizens & For Rescue Operators */}
        <ImpactSection />

        {/* 5. MAP PREVIEW: Illustrative Demo Map with Simple Explanations */}
        <MapPreviewSection />

        {/* 6. ABOUT RESQFLOW: Short, Understandable Academic Purpose */}
        <AboutSection />
      </main>

      {/* 7. FOOTER: Emergency Helplines, Portals & Disclaimer */}
      <LandingFooter />
    </div>
  );
}
