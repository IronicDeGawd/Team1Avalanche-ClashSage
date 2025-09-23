import { Button } from "@/components/ui/button";
import { Play, Zap, Coins } from "lucide-react";

const HeroSection = () => {
  return (
    <section
      className="relative w-full pt-28"
      style={{
        background: "linear-gradient(180deg, #dc143c 0%, #ff6a00 70%)",
      }}
    >
      {/* Floating tool icons */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Top row icons */}
        <img
          src="/tool4-removebg-preview.png"
          alt="tool confetti"
          className="absolute w-5 h-5 opacity-30 animate-float"
          style={{ left: "8%", top: "12%" }}
        />
        <img
          src="/tool5-removebg-preview.png"
          alt="tool confetti"
          className="absolute w-6 h-6 opacity-40 animate-float"
          style={{ left: "22%", top: "30%", animationDelay: "0.5s" }}
        />
        <img
          src="/toot3-removebg-preview.png"
          alt="tool confetti"
          className="absolute w-4 h-4 opacity-25 animate-float"
          style={{ left: "42%", top: "18%", animationDelay: "1s" }}
        />
        <img
          src="/tool4-removebg-preview.png"
          alt="tool confetti"
          className="absolute w-7 h-7 opacity-35 animate-float"
          style={{ left: "70%", top: "26%", animationDelay: "1.5s" }}
        />
        <img
          src="/tool5-removebg-preview.png"
          alt="tool confetti"
          className="absolute w-4 h-4 opacity-25 animate-float"
          style={{ left: "84%", top: "10%", animationDelay: "2s" }}
        />

        {/* Middle row icons */}
        <img
          src="/toot3-removebg-preview.png"
          alt="tool confetti"
          className="absolute w-5 h-5 opacity-30 animate-float"
          style={{ left: "5%", top: "45%", animationDelay: "0.3s" }}
        />
        <img
          src="/tool4-removebg-preview.png"
          alt="tool confetti"
          className="absolute w-6 h-6 opacity-25 animate-float"
          style={{ left: "18%", top: "55%", animationDelay: "0.8s" }}
        />
        <img
          src="/tool5-removebg-preview.png"
          alt="tool confetti"
          className="absolute w-4 h-4 opacity-35 animate-float"
          style={{ left: "35%", top: "48%", animationDelay: "1.3s" }}
        />
        <img
          src="/toot3-removebg-preview.png"
          alt="tool confetti"
          className="absolute w-7 h-7 opacity-20 animate-float"
          style={{ left: "65%", top: "52%", animationDelay: "1.8s" }}
        />
        <img
          src="/tool4-removebg-preview.png"
          alt="tool confetti"
          className="absolute w-5 h-5 opacity-30 animate-float"
          style={{ left: "82%", top: "45%", animationDelay: "2.3s" }}
        />
        <img
          src="/tool5-removebg-preview.png"
          alt="tool confetti"
          className="absolute w-6 h-6 opacity-25 animate-float"
          style={{ left: "92%", top: "58%", animationDelay: "0.7s" }}
        />

        {/* Bottom row icons */}
        <img
          src="/toot3-removebg-preview.png"
          alt="tool confetti"
          className="absolute w-6 h-6 opacity-30 animate-float"
          style={{ left: "10%", bottom: "18%", animationDelay: "1.2s" }}
        />
        <img
          src="/tool4-removebg-preview.png"
          alt="tool confetti"
          className="absolute w-5 h-5 opacity-25 animate-float"
          style={{ left: "55%", bottom: "10%", animationDelay: "1.7s" }}
        />
        <img
          src="/tool5-removebg-preview.png"
          alt="tool confetti"
          className="absolute w-4 h-4 opacity-35 animate-float"
          style={{ left: "25%", bottom: "15%", animationDelay: "0.4s" }}
        />
        <img
          src="/toot3-removebg-preview.png"
          alt="tool confetti"
          className="absolute w-7 h-7 opacity-20 animate-float"
          style={{ left: "75%", bottom: "20%", animationDelay: "0.9s" }}
        />
        <img
          src="/tool4-removebg-preview.png"
          alt="tool confetti"
          className="absolute w-5 h-5 opacity-30 animate-float"
          style={{ left: "88%", bottom: "12%", animationDelay: "1.4s" }}
        />
        <img
          src="/tool5-removebg-preview.png"
          alt="tool confetti"
          className="absolute w-6 h-6 opacity-25 animate-float"
          style={{ left: "3%", bottom: "35%", animationDelay: "1.9s" }}
        />
      </div>

      {/* Content */}
      <div className="mx-auto max-w-6xl px-4 py-16 sm:py-24 text-center">
        <p className="text-white/90 uppercase tracking-[0.25em] text-sm font-semibold">
          Powered by Avalanche
        </p>
        <h1 className="mt-3 text-white text-6xl sm:text-8xl lg:text-9xl font-black leading-[0.95] drop-shadow-md font-brand-pixel">
          Clash SAGE
        </h1>
        <p className="mt-4 text-white/90 max-w-2xl mx-auto text-base sm:text-lg">
          The world&apos;s first 2D cross-chain adventure game built on
          Avalanche Clashs. Mine, craft, battle, and conquer across multiple
          blockchain worlds.
        </p>
        <div className="mt-8 flex items-center justify-center gap-3">
          <Button size="lg" className="bg-white text-black hover:bg-white/90">
            <Play className="w-4 h-4 mr-2" />
            PLAY DEMO
          </Button>
          <Button
            size="lg"
            variant="secondary"
            className="bg-black/20 text-white hover:bg-black/30 border border-white/20"
          >
            <Zap className="w-4 h-4 mr-2" />
            LEARN MORE
          </Button>
        </div>
      </div>

      {/* Seam to white */}
      <div
        className="h-6 w-full"
        style={{
          background:
            "linear-gradient(180deg, rgba(255,106,0,1) 0%, rgba(255,255,255,1) 100%)",
        }}
      />
    </section>
  );
};

export default HeroSection;
