import HeroSection from "@/components/HeroSection";
import GameZones from "@/components/GameZones";
import BentoShowcase from "@/components/BentoShowcase";
import Newsletter from "@/components/Newsletter";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <main>
      <HeroSection />
      <BentoShowcase />
      <GameZones />
      <Newsletter />
      <Footer />
    </main>
  );
};

export default Index;
