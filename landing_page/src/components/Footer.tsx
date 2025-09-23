import { Github, Twitter, MessageCircle, ExternalLink } from "lucide-react";

const Footer = () => {
  return (
    <footer
      className="border-t border-border"
      style={{
        backgroundColor: "hsl(var(--footer-background))",
        color: "hsl(var(--footer-foreground))",
      }}
    >
      <div className="container mx-auto px-4 py-16">
        <div className="grid md:grid-cols-4 gap-8 mb-12">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center space-x-2 mb-6">
              <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-primary-foreground font-bold text-2xl">
                S
              </div>
              <span className="text-3xl font-black text-inherit font-brand-pixel">
                Clash SAGE
              </span>
            </div>
            <p className="text-muted-foreground mb-6 leading-relaxed max-w-md">
              The world's first 2D cross-chain adventure game built on Avalanche
              Clashs. Mine, craft, battle, and conquer across multiple
              blockchain worlds.
            </p>
            <div className="flex space-x-4">
              <a
                href="#"
                className="text-muted-foreground hover:text-primary transition-colors"
              >
                <Github className="w-6 h-6" />
              </a>
              <a
                href="#"
                className="text-muted-foreground hover:text-primary transition-colors"
              >
                <Twitter className="w-6 h-6" />
              </a>
              <a
                href="#"
                className="text-muted-foreground hover:text-primary transition-colors"
              >
                <MessageCircle className="w-6 h-6" />
              </a>
            </div>
          </div>

          {/* Game Links */}
          <div>
            <h3 className="text-lg font-bold text-inherit mb-4">GAME</h3>
            <ul className="space-y-3">
              <li>
                <a
                  href="#"
                  className="text-muted-foreground hover:text-primary transition-colors flex items-center gap-2"
                >
                  PLAY NOW
                  <ExternalLink className="w-4 h-4" />
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  GAME GUIDE
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  TOKENOMICS
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  ROADMAP
                </a>
              </li>
            </ul>
          </div>

          {/* Community */}
          <div>
            <h3 className="text-lg font-bold text-inherit mb-4">COMMUNITY</h3>
            <ul className="space-y-3">
              <li>
                <a
                  href="#"
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  DISCORD
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  TELEGRAM
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  SUPPORT
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  BUG REPORTS
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Section */}
        <div
          className="pt-8 border-t"
          style={{ borderColor: "hsl(var(--footer-foreground) / 0.2)" }}
        >
          {/* Partners/Ecosystem */}
          <div className="mb-8">
            <h4
              className="text-sm font-bold mb-4 text-center"
              style={{ color: "hsl(var(--footer-foreground) / 0.7)" }}
            >
              POWERED BY AVALANCHE ECOSYSTEM
            </h4>
            <div
              className="flex flex-wrap justify-center items-center gap-8 text-sm"
              style={{ color: "hsl(var(--footer-foreground) / 0.7)" }}
            >
              <span className="hover:text-primary transition-colors cursor-pointer">
                AVALANCHE
              </span>
              <div
                className="w-px h-4"
                style={{
                  backgroundColor: "hsl(var(--footer-foreground) / 0.3)",
                }}
              ></div>
              <span className="hover:text-primary transition-colors cursor-pointer">
                ICM TELEPORTER
              </span>
              <div
                className="w-px h-4"
                style={{
                  backgroundColor: "hsl(var(--footer-foreground) / 0.3)",
                }}
              ></div>
              <span className="hover:text-primary transition-colors cursor-pointer">
                Clash INFRASTRUCTURE
              </span>
              <div
                className="w-px h-4"
                style={{
                  backgroundColor: "hsl(var(--footer-foreground) / 0.3)",
                }}
              ></div>
              <span className="hover:text-primary transition-colors cursor-pointer">
                CORE WALLET
              </span>
            </div>
          </div>

          {/* Copyright and Credits */}
          <div
            className="flex flex-col md:flex-row justify-between items-center text-sm"
            style={{ color: "hsl(var(--footer-foreground) / 0.7)" }}
          >
            <div className="flex flex-col md:flex-row items-center gap-4">
              <p>&copy; 2025 Clash Sage. All Rights Reserved.</p>
              <div className="flex items-center gap-4">
                <a href="#" className="hover:text-primary transition-colors">
                  Privacy Policy
                </a>
                <a href="#" className="hover:text-primary transition-colors">
                  Terms of Service
                </a>
              </div>
            </div>
            <div className="mt-4 md:mt-0">
              <p className="text-xs">Built for Avalanche Hackathon 2024</p>
            </div>
          </div>
        </div>
      </div>

      {/* Vertical Development Credit */}
      <div className="fixed right-4 bottom-4 writing-mode-vertical text-xs text-muted-foreground/50 transform rotate-90 origin-bottom-right hidden lg:block">
        web design & development by Clash sage team
      </div>
    </footer>
  );
};

export default Footer;
