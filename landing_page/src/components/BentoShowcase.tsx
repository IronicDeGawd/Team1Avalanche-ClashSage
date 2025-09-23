import { Card, CardContent } from "@/components/ui/card";

const showcaseItems = [
  {
    src: "/conceptart/Generated Image September 21, 2025 - 3_50PM.png",
    title: "HOME ZONE",
    description:
      "Start your adventure in the safe home zone where you can learn the basics and prepare for your journey.",
    span: "md:col-span-2 md:row-span-2",
  },
  {
    src: "/conceptart/Generated Image September 21, 2025 - 3_54PM.png",
    title: "COMBAT ARENA",
    description: "Engage in intense PvP battles with other players.",
    span: "md:col-span-1 md:row-span-1",
  },
  {
    src: "/conceptart/Generated Image September 21, 2025 - 3_54PM-2.png",
    title: "FORGE WORKSHOP",
    description: "Craft legendary weapons and upgrade your gear.",
    span: "md:col-span-1 md:row-span-2",
  },
  {
    src: "/conceptart/Generated Image September 21, 2025 - 3_54PM-3.png",
    title: "MINING FIELDS",
    description: "Mine valuable NFT resources from the blockchain.",
    span: "md:col-span-1 md:row-span-1",
  },
  {
    src: "/conceptart/Generated Image September 21, 2025 - 3_54PM-4.png",
    title: "VICTORY HALL",
    description:
      "Claim your rewards and celebrate your achievements in the ultimate victory zone.",
    span: "md:col-span-2 md:row-span-1",
  },
];

const BentoShowcase = () => {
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
            GAME SHOWCASE!
          </h2>
          <p className="text-xl text-muted-foreground max-w-4xl mx-auto leading-relaxed">
            Experience the immersive world of Clash Sage through these gameplay
            highlights. Each zone offers unique challenges and
            blockchain-powered rewards.
          </p>
        </div>

        {/* Centered Bento Grid Container */}
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 auto-rows-[200px]">
            {showcaseItems.map((item, index) => (
              <Card
                key={index}
                className={`relative overflow-hidden ${item.span} group bg-card border-border hover:border-primary/50 transition-all duration-300 transform hover:scale-[1.02]`}
              >
                <CardContent className="p-0 h-full relative">
                  <img
                    src={item.src}
                    alt={item.title}
                    className="absolute inset-0 w-full h-full object-cover transition-transform group-hover:scale-105"
                  />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default BentoShowcase;
