import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";
import Hero from "@/components/home/Hero";
import LatestHarvests from "@/components/home/LatestHarvests";
import HowItWorks from "@/components/home/HowItWorks";
import HarvestRegions from "@/components/home/HarvestRegions";

export default function Home() {
  return (
    <>
      <Navbar />

      <main>
        <Hero />
        <LatestHarvests />
        <HowItWorks />
        <HarvestRegions />
      </main>

      <Footer />
    </>
  );
}