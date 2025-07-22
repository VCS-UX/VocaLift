import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, Star, Crown, Sparkles, ArrowRight, Users, Video, Mic, Calendar } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const TIERS = [
  {
    name: "Dreamer",
    price: 0,
    description: "Start your vocal journey",
    icon: Star,
    color: "from-[#718F94] to-[#3A3A3A]",
    features: [
      "Access to all floor exercises",
      "Basic voice analysis tools",
      "Join public community groups",
      "Upload images to groups",
      "Participate in challenges",
      "Track your progress",
    ],
    limitations: [
      "No video uploads",
      "No access to Pioneer groups",
      "Limited to public groups only",
    ],
  },
  {
    name: "Innovator",
    price: 99,
    description: "Accelerate your progress",
    icon: Crown,
    color: "from-[#8BF9F5] to-[#718F94]",
    badge: "Popular",
    features: [
      "Everything in Dreamer",
      "Advanced analytics dashboard",
      "Priority support",
      "Create private groups",
      "Extended practice sessions",
      "Monthly group coaching calls",
      "Exclusive Innovator content",
    ],
    limitations: [
      "No video uploads",
      "No access to Nick Cooper calls",
    ],
  },
  {
    name: "Pioneer",
    price: 399,
    description: "Elite vocal training experience",
    icon: Sparkles,
    color: "from-[#FFA266] to-[#EF476F]",
    badge: "Best Value",
    glow: true,
    features: [
      "Everything in Innovator",
      "Upload 60-second videos",
      "Weekly calls with Nick Cooper",
      "Exclusive Pioneer-only groups",
      "Personal video feedback",
      "Direct messaging with coaches",
      "Early access to new features",
      "VIP Discord channel access",
    ],
    limitations: [],
  },
];

export default function Pricing() {
  const [selectedTier, setSelectedTier] = useState<string | null>(null);
  const { toast } = useToast();
  const currentTier = "dreamer"; // TODO: Get from user context

  const handleSubscribe = (tierName: string, price: number) => {
    if (price === 0) {
      toast({
        title: "Already on Dreamer tier",
        description: "You're currently using the free Dreamer tier.",
      });
      return;
    }

    // TODO: Implement Stripe subscription
    toast({
      title: "Coming soon!",
      description: "Subscription upgrades will be available shortly.",
    });
  };

  return (
    <div className="min-h-screen bg-[#3A3A3A] py-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-[#F3F6F6] mb-4">
            Choose Your Vocal Journey
          </h1>
          <p className="text-xl text-[#718F94] max-w-2xl mx-auto">
            Unlock your full vocal potential with our tiered membership plans
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {TIERS.map((tier) => {
            const Icon = tier.icon;
            const isCurrentTier = tier.name.toLowerCase() === currentTier;
            const isSelected = selectedTier === tier.name;
            
            return (
              <Card
                key={tier.name}
                className={`relative bg-[#3A3A3A]/50 border-[#718F94]/20 transition-all duration-300 ${
                  isSelected ? "scale-105 border-[#8BF9F5]" : ""
                } ${tier.glow ? "shadow-2xl shadow-[#FFA266]/20" : ""}`}
                onMouseEnter={() => setSelectedTier(tier.name)}
                onMouseLeave={() => setSelectedTier(null)}
              >
                {tier.badge && (
                  <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-[#8BF9F5] to-[#718F94] text-[#3A3A3A]">
                    {tier.badge}
                  </Badge>
                )}
                
                <CardHeader className="text-center pb-6">
                  <div className={`w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br ${tier.color} flex items-center justify-center`}>
                    <Icon className="w-10 h-10 text-white" />
                  </div>
                  <CardTitle className="text-2xl text-[#F3F6F6]">{tier.name}</CardTitle>
                  <CardDescription className="text-[#718F94]">{tier.description}</CardDescription>
                  <div className="mt-4">
                    <span className="text-4xl font-bold text-[#F3F6F6]">
                      ${tier.price}
                    </span>
                    <span className="text-[#718F94]">/month</span>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    {tier.features.map((feature, index) => (
                      <div key={index} className="flex items-start gap-3">
                        <Check className="w-5 h-5 text-[#8BF9F5] mt-0.5 flex-shrink-0" />
                        <span className="text-sm text-[#F3F6F6]">{feature}</span>
                      </div>
                    ))}
                  </div>
                  
                  {tier.limitations.length > 0 && (
                    <div className="pt-4 border-t border-[#718F94]/20 space-y-2">
                      {tier.limitations.map((limitation, index) => (
                        <div key={index} className="flex items-start gap-3">
                          <span className="text-[#718F94] text-sm">• {limitation}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>

                <CardFooter>
                  <Button
                    onClick={() => handleSubscribe(tier.name, tier.price)}
                    disabled={isCurrentTier}
                    className={`w-full ${
                      isCurrentTier
                        ? "bg-[#718F94]/50 text-[#F3F6F6] cursor-not-allowed"
                        : `bg-gradient-to-r ${tier.color} text-white hover:opacity-90`
                    }`}
                  >
                    {isCurrentTier ? "Current Plan" : `Upgrade to ${tier.name}`}
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>

        {/* Feature Comparison */}
        <div className="bg-[#3A3A3A]/50 rounded-lg p-8 border border-[#718F94]/20">
          <h2 className="text-2xl font-bold text-[#F3F6F6] mb-6 text-center">
            What Makes Pioneer Special?
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-3 bg-gradient-to-br from-[#FFA266] to-[#EF476F] rounded-full flex items-center justify-center">
                <Video className="w-8 h-8 text-white" />
              </div>
              <h3 className="font-semibold text-[#F3F6F6] mb-2">Video Uploads</h3>
              <p className="text-sm text-[#718F94]">
                Share 60-second performance videos with the community
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-3 bg-gradient-to-br from-[#FFA266] to-[#EF476F] rounded-full flex items-center justify-center">
                <Users className="w-8 h-8 text-white" />
              </div>
              <h3 className="font-semibold text-[#F3F6F6] mb-2">Nick Cooper Calls</h3>
              <p className="text-sm text-[#718F94]">
                Weekly group video calls with Nick Cooper himself
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-3 bg-gradient-to-br from-[#FFA266] to-[#EF476F] rounded-full flex items-center justify-center">
                <Mic className="w-8 h-8 text-white" />
              </div>
              <h3 className="font-semibold text-[#F3F6F6] mb-2">Personal Feedback</h3>
              <p className="text-sm text-[#718F94]">
                Get direct video analysis and feedback from expert coaches
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-3 bg-gradient-to-br from-[#FFA266] to-[#EF476F] rounded-full flex items-center justify-center">
                <Calendar className="w-8 h-8 text-white" />
              </div>
              <h3 className="font-semibold text-[#F3F6F6] mb-2">Exclusive Access</h3>
              <p className="text-sm text-[#718F94]">
                Join Pioneer-only groups and events with elite singers
              </p>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="mt-16 text-center">
          <h3 className="text-2xl font-bold text-[#F3F6F6] mb-4">
            Ready to Transform Your Voice?
          </h3>
          <p className="text-[#718F94] mb-8 max-w-2xl mx-auto">
            Join thousands of singers who have unlocked their full potential with VocaLift's
            revolutionary training system and supportive community.
          </p>
          <Link href="/community">
            <Button className="bg-gradient-to-r from-[#8BF9F5] to-[#718F94] text-[#3A3A3A] hover:opacity-90">
              Explore Community
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}