import { Button } from "@/components/ui/button";
import { Menu, X, Wallet } from "lucide-react";
import { useState } from "react";
import ThemeToggle from "./ThemeToggle";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 border-b border-border/20"
      style={{
        backgroundColor: "#dc143c",
        boxShadow: "0 2px 4px rgba(0,0,0,0.15)",
      }}
    >
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-primary-foreground font-bold text-xl">
            S
          </div>
          <span className="text-2xl font-bold text-white font-brand-pixel">
            Clash SAGE
          </span>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-8">
          <a
            href="#game"
            className="text-white/90 hover:text-white transition-colors font-medium"
          >
            GAME
          </a>
          <a
            href="#zones"
            className="text-white/90 hover:text-white transition-colors font-medium"
          >
            ZONES
          </a>
          <a
            href="#features"
            className="text-white/90 hover:text-white transition-colors font-medium"
          >
            FEATURES
          </a>
        </nav>

        {/* Theme Toggle & Connect Wallet */}
        <div className="hidden md:flex items-center gap-3">
          <ThemeToggle />
          <Button className="bg-white text-[hsl(var(--red-crayola))] hover:bg-white/90 font-bold">
            <Wallet className="w-4 h-4 mr-2" />
            CONNECT WALLET
          </Button>
        </div>

        {/* Mobile Menu Button */}
        <button
          className="md:hidden text-white"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          {isMenuOpen ? (
            <X className="w-6 h-6" />
          ) : (
            <Menu className="w-6 h-6" />
          )}
        </button>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div
          className="md:hidden border-t border-border/20"
          style={{ backgroundColor: "#dc143c" }}
        >
          <nav className="container mx-auto px-4 py-4 space-y-4">
            <a
              href="#game"
              className="block text-white/90 hover:text-white transition-colors font-medium"
            >
              GAME
            </a>
            <a
              href="#zones"
              className="block text-white/90 hover:text-white transition-colors font-medium"
            >
              ZONES
            </a>
            <a
              href="#features"
              className="block text-white/90 hover:text-white transition-colors font-medium"
            >
              FEATURES
            </a>
            <div className="flex items-center gap-3 mt-4">
              <ThemeToggle />
              <Button
                variant="outline"
                className="flex-1 border-white/70 text-white hover:bg-white/10 font-bold"
              >
                <Wallet className="w-4 h-4 mr-2" />
                CONNECT WALLET
              </Button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};

export default Header;
