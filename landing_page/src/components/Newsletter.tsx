import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Mail, Zap } from "lucide-react";
import { useState } from "react";

const Newsletter = () => {
  const [email, setEmail] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle newsletter signup
    console.log("Newsletter signup:", email);
    setEmail("");
  };

  return (
    <section className="py-24 bg-card relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-10 left-10 w-32 h-32 bg-primary rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-20 right-20 w-40 h-40 bg-secondary rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }}></div>
        <div className="absolute top-1/2 left-1/3 w-24 h-24 bg-accent rounded-full blur-3xl animate-float" style={{ animationDelay: '1s' }}></div>
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          <div className="mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-primary rounded-2xl mb-6 animate-pulse-glow">
              <Mail className="w-8 h-8 text-primary-foreground" />
            </div>
            
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-black text-primary mb-6">
              JOIN THE COMMUNITY
            </h2>
            
            <p className="text-xl text-muted-foreground mb-12 leading-relaxed">
              Get exclusive updates on new features, early access to beta releases, 
              and special rewards for community members. Be the first to know!
            </p>
          </div>

          <form onSubmit={handleSubmit} className="max-w-md mx-auto">
            <div className="flex flex-col sm:flex-row gap-4">
              <Input
                type="email"
                placeholder="Enter your email address..."
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="flex-1 bg-background border-border focus:border-primary text-lg py-6 px-4 rounded-xl"
              />
              <Button 
                type="submit"
                size="lg"
                className="bg-accent text-accent-foreground hover:bg-accent/90 font-bold px-8 py-6 rounded-xl whitespace-nowrap"
              >
                <Zap className="w-5 h-5 mr-2" />
                SUBSCRIBE
              </Button>
            </div>
          </form>

          <div className="mt-8 flex flex-wrap justify-center gap-6 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-accent rounded-full"></div>
              <span>Exclusive Beta Access</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-primary rounded-full"></div>
              <span>Weekly Updates</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-secondary rounded-full"></div>
              <span>Community Rewards</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Newsletter;