import { Card, CardContent } from "@/components/ui/card";
import { Pickaxe, Hammer, Sword, Trophy } from "lucide-react";

const GameZones = () => {
  const zones = [
    {
      icon: (
        <div className="w-12 h-12 bg-accent rounded-lg flex items-center justify-center">
          <Pickaxe className="w-6 h-6 text-accent-foreground" />
        </div>
      ),
      title: "MINING ZONE",
      description:
        "Dig tiles and mine tokenized resources. Every ore you collect becomes an NFT in your wallet.",
      features: ["NFT Resources", "On-Chain Mining", "Resource Tokens"],
    },
    {
      icon: (
        <div className="w-12 h-12 bg-secondary rounded-lg flex items-center justify-center">
          <Hammer className="w-6 h-6 text-secondary-foreground" />
        </div>
      ),
      title: "FORGE ZONE",
      description:
        "Craft powerful upgrades and weapons using your mined resources. Create legendary gear.",
      features: ["Weapon Crafting", "Upgrade System", "Legendary Items"],
    },
    {
      icon: (
        <div className="w-12 h-12 bg-destructive rounded-lg flex items-center justify-center">
          <Sword className="w-6 h-6 text-destructive-foreground" />
        </div>
      ),
      title: "COMBAT ZONE",
      description:
        "Battle other players in intense PvP combat. Winners take all in this high-stakes arena.",
      features: ["PvP Combat", "Real-time Battles", "Prize Rewards"],
    },
    {
      icon: (
        <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center">
          <Trophy className="w-6 h-6 text-primary-foreground" />
        </div>
      ),
      title: "VICTORY ZONE",
      description:
        "The final battleground where only one can claim the ultimate prize pool.",
      features: ["Final Battle", "Prize Pool", "Champion Status"],
    },
  ];

  return (
    <section id="zones" className="py-24 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-black text-primary mb-6">
            EXPLORE THE ClashS!
          </h2>
          <p className="text-xl text-muted-foreground max-w-4xl mx-auto leading-relaxed">
            Journey through different Avalanche Clashs, each offering unique
            gameplay mechanics and blockchain interactions. Master all zones to
            become the ultimate Clash Sage.
          </p>
        </div>

        {/* Game Screenshot Grid removed per content update */}

        {/* Zone Cards Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {zones.map((zone, index) => (
            <Card
              key={index}
              className="bg-card border-border hover:border-primary/50 transition-all duration-300 group"
            >
              <CardContent className="p-6">
                <div className="mb-4">{zone.icon}</div>
                <h3 className="text-xl font-bold text-foreground mb-3 group-hover:text-primary transition-colors">
                  {zone.title}
                </h3>
                <p className="text-muted-foreground mb-4 leading-relaxed">
                  {zone.description}
                </p>
                <ul className="space-y-2">
                  {zone.features.map((feature, featureIndex) => (
                    <li
                      key={featureIndex}
                      className="flex items-center gap-2 text-sm"
                    >
                      <div className="w-2 h-2 bg-primary rounded-full"></div>
                      <span className="text-muted-foreground">{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default GameZones;
