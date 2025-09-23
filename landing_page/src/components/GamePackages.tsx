import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Zap, Star } from "lucide-react";

const GamePackages = () => {
  const packages = [
    {
      title: "STARTER PACK",
      subtitle: "Perfect for new players",
      price: "$10",
      tokens: "50 SAGA TOKENS",
      popular: false,
      features: [
        "Access to Home Zone",
        "Basic Mining Tools",
        "1 Free Teleport",
        "Community Discord",
      ],
      buttonText: "GET STARTED",
      gradient: "bg-gradient-to-br from-muted to-muted/80",
      gradientStyle: "var(--gradient-pricing-1)",
    },
    {
      title: "ADVENTURER PACK",
      subtitle: "Most popular choice",
      price: "$25",
      tokens: "150 SAGA TOKENS",
      bonus: "25 BONUS",
      popular: true,
      features: [
        "All Starter Pack benefits",
        "Combat Zone Access",
        "Rare Mining Equipment",
        "5 Free Teleports",
        "NFT Storage Upgrade",
      ],
      buttonText: "START ADVENTURE",
      gradient: "bg-gradient-to-br from-secondary to-secondary/80",
      gradientStyle: "var(--gradient-pricing-2)",
    },
    {
      title: "CHAMPION PACK",
      subtitle: "For serious competitors",
      price: "$50",
      tokens: "400 SAGA TOKENS",
      bonus: "50 BONUS",
      popular: false,
      features: [
        "All Adventurer Pack benefits",
        "Legendary Weapon Crafting",
        "Priority Queue Access",
        "Unlimited Teleports",
        "Exclusive Champion NFT",
      ],
      buttonText: "BECOME CHAMPION",
      gradient: "bg-gradient-to-br from-primary to-primary/80",
      gradientStyle: "var(--gradient-pricing-3)",
    },
    {
      title: "GUILD MASTER",
      subtitle: "Ultimate gaming experience",
      price: "$100",
      tokens: "1000 SAGA TOKENS",
      bonus: "100 BONUS",
      popular: false,
      features: [
        "All Champion Pack benefits",
        "Guild Creation Tools",
        "Custom Avatar NFT",
        "Early Access to Updates",
        "Direct Developer Support",
      ],
      buttonText: "RULE THE ClashS",
      gradient: "bg-gradient-to-br from-accent to-accent/80",
      gradientStyle: "var(--gradient-pricing-1)",
    },
  ];

  return (
    <section className="py-24 bg-background relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        ></div>
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-black text-primary mb-6">
            POWER UP YOUR GAME!
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            Choose your adventure level and get more value when you pre-purchase
            your SAGA tokens. All tokens are stored as NFTs on the Avalanche
            blockchain.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {packages.map((pkg, index) => (
            <Card
              key={index}
              className={`relative overflow-hidden border-border hover:border-primary/50 transition-all duration-300 transform hover:scale-105 ${
                pkg.popular ? "ring-2 ring-secondary" : ""
              }`}
            >
              {pkg.popular && (
                <div className="absolute top-4 left-1/2 transform -translate-x-1/2">
                  <Badge className="bg-secondary text-secondary-foreground font-bold px-3 py-1">
                    <Star className="w-3 h-3 mr-1" />
                    POPULAR PICK
                  </Badge>
                </div>
              )}

              <CardHeader className="text-center pb-4">
                <div
                  className="h-20 rounded-lg mb-4 flex items-center justify-center"
                  style={{ background: pkg.gradientStyle }}
                >
                  <Zap className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-foreground mb-1">
                  {pkg.title}
                </h3>
                <p className="text-sm text-muted-foreground">{pkg.subtitle}</p>
              </CardHeader>

              <CardContent className="pt-0">
                <div className="text-center mb-6">
                  <div className="text-3xl font-black text-primary mb-2">
                    {pkg.price}
                  </div>
                  <div className="text-lg font-bold text-foreground">
                    {pkg.tokens}
                    {pkg.bonus && (
                      <span className="text-accent ml-2">[{pkg.bonus}]</span>
                    )}
                  </div>
                </div>

                <ul className="space-y-3 mb-6">
                  {pkg.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-accent mt-0.5 flex-shrink-0" />
                      <span className="text-sm text-muted-foreground">
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>

                <Button
                  className="w-full bg-accent text-accent-foreground hover:bg-accent/90 font-bold"
                  size="lg"
                >
                  {pkg.buttonText}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="text-center">
          <p className="text-muted-foreground mb-6">
            🔗 All purchases are secured by Avalanche blockchain technology
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button
              variant="outline"
              size="lg"
              className="border-primary text-primary hover:bg-primary hover:text-primary-foreground"
            >
              View Tokenomics
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="border-secondary text-secondary hover:bg-secondary hover:text-secondary-foreground"
            >
              Read Whitepaper
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default GamePackages;
