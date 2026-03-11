import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, X, Star, Crown, Sparkles, ArrowRight, Users, Video, Mic, Calendar, Zap, Shield, MessageCircle, Headphones } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const TIERS = [
  {
    name: "Dreamer",
    price: 0,
    description: "Start your vocal journey with essential tools",
    icon: Star,
    gradient: "from-[#9CA3AF] to-[#6B7280]",
    accentColor: "rgba(156, 163, 175, 0.3)",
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
    description: "Accelerate your growth with advanced features",
    icon: Crown,
    gradient: "from-[#8BF9F5] to-[#4ECDC4]",
    accentColor: "rgba(139, 249, 245, 0.3)",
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
    description: "The ultimate elite vocal training experience",
    icon: Sparkles,
    gradient: "from-[#FFA266] to-[#EF476F]",
    accentColor: "rgba(255, 162, 102, 0.3)",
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

const PIONEER_FEATURES = [
  {
    icon: Video,
    title: "Video Uploads",
    description: "Share 60-second performance videos and get feedback from coaches and the community",
  },
  {
    icon: Users,
    title: "Nick Cooper Calls",
    description: "Join weekly group video sessions with Nick Cooper for personalized vocal coaching",
  },
  {
    icon: Mic,
    title: "Personal Feedback",
    description: "Receive direct video analysis and tailored improvement plans from expert coaches",
  },
  {
    icon: Calendar,
    title: "Exclusive Events",
    description: "Access Pioneer-only masterclasses, workshops, and live performance opportunities",
  },
  {
    icon: MessageCircle,
    title: "Direct Messaging",
    description: "Connect directly with coaches and mentors for real-time guidance and support",
  },
  {
    icon: Shield,
    title: "Early Access",
    description: "Be the first to experience new features, tools, and training modules before anyone else",
  },
];

export default function Pricing() {
  const [selectedTier, setSelectedTier] = useState<string | null>(null);
  const { toast } = useToast();
  const currentTier = "dreamer";

  const handleSubscribe = (tierName: string, price: number) => {
    if (price === 0) {
      toast({
        title: "Already on Dreamer tier",
        description: "You're currently using the free Dreamer tier.",
      });
      return;
    }

    toast({
      title: "Coming soon!",
      description: "Subscription upgrades will be available shortly.",
    });
  };

  return (
    <div className="min-h-screen pb-32" style={{ background: 'var(--surface-0)' }}>
      <div className="gradient-mesh fixed inset-0 pointer-events-none opacity-60" />

      <div className="relative z-10">
        <header className="text-center pt-16 pb-12 px-4">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-subtle mb-6 animate-slide-up">
            <Zap className="w-3.5 h-3.5 text-[var(--brand-orange)]" />
            <span className="caption text-[var(--brand-text-secondary)]">Unlock your full potential</span>
          </div>
          <h1 className="title-xl text-gradient animate-gradient-shift mb-4 px-4" style={{ backgroundSize: '200% 200%' }}>
            Choose Your Vocal Journey
          </h1>
          <p className="body-lg text-[var(--brand-text-secondary)] max-w-xl mx-auto px-4">
            Join thousands of singers transforming their voices with VocaLift's revolutionary training system
          </p>
        </header>

        <section aria-label="Pricing plans" className="max-w-5xl mx-auto px-4 mb-20">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 md:items-end" role="list">
            {TIERS.map((tier, tierIndex) => {
              const Icon = tier.icon;
              const isCurrentTier = tier.name.toLowerCase() === currentTier;
              const isSelected = selectedTier === tier.name;
              const isPioneer = tier.glow;

              return (
                <article
                  key={tier.name}
                  role="listitem"
                  aria-label={`${tier.name} plan - $${tier.price} per month`}
                  className={`relative animate-slide-up ${isPioneer ? 'md:-mt-6' : ''}`}
                  style={{ animationDelay: `${tierIndex * 100}ms` }}
                  onMouseEnter={() => setSelectedTier(tier.name)}
                  onMouseLeave={() => setSelectedTier(null)}
                >
                  {tier.badge && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-10">
                      <Badge className={`px-3 py-1 text-xs font-semibold border-0 shadow-lg ${
                        isPioneer
                          ? 'bg-gradient-to-r from-[#FFA266] to-[#EF476F] text-white'
                          : 'bg-gradient-to-r from-[#8BF9F5] to-[#4ECDC4] text-[var(--surface-0)]'
                      }`}>
                        {tier.badge}
                      </Badge>
                    </div>
                  )}

                  <div
                    className={`rounded-[24px] p-[1px] transition-all duration-500 ${
                      isPioneer
                        ? 'bg-gradient-to-br from-[#FFA266]/60 via-[#EF476F]/40 to-[#A855F7]/30 shadow-2xl'
                        : isSelected
                          ? 'bg-gradient-to-br from-[rgba(139,249,245,0.2)] to-[rgba(255,255,255,0.06)]'
                          : 'bg-[rgba(255,255,255,0.06)]'
                    }`}
                    style={isPioneer ? { boxShadow: '0 0 60px rgba(255, 162, 102, 0.15), 0 0 120px rgba(239, 71, 111, 0.08)' } : {}}
                  >
                    <div className={`rounded-[23px] p-6 md:p-7 ${isPioneer ? 'surface-2' : 'surface-1'}`}>
                      <div className="text-center mb-6">
                        <div
                          className={`w-14 h-14 mx-auto mb-4 rounded-2xl bg-gradient-to-br ${tier.gradient} flex items-center justify-center transition-transform duration-300 ${
                            isSelected ? 'scale-110' : ''
                          }`}
                          style={{ boxShadow: `0 8px 24px ${tier.accentColor}` }}
                        >
                          <Icon className="w-7 h-7 text-white" />
                        </div>
                        <h3 className="title-md text-[var(--brand-text)] mb-1">{tier.name}</h3>
                        <p className="caption text-[var(--brand-text-secondary)]">{tier.description}</p>
                        <div className="mt-4 flex items-baseline justify-center gap-1">
                          <span className="text-4xl font-extrabold text-[var(--brand-text)] tracking-tight">
                            ${tier.price}
                          </span>
                          <span className="text-sm text-[var(--brand-text-secondary)]">/month</span>
                        </div>
                      </div>

                      <ul aria-label={`${tier.name} features`} className="space-y-3 mb-6 list-none">
                        {tier.features.map((feature, index) => (
                          <li key={index} className="flex items-start gap-2.5">
                            <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 bg-gradient-to-br ${tier.gradient}`}
                              style={{ opacity: 0.85 }}
                            >
                              <Check className="w-3 h-3 text-white" strokeWidth={3} aria-hidden="true" />
                            </div>
                            <span className="body-md text-[var(--brand-text)]">{feature}</span>
                          </li>
                        ))}
                      </ul>

                      {tier.limitations.length > 0 && (
                        <ul aria-label={`${tier.name} limitations`} className="space-y-2.5 mb-6 pt-4 border-t border-[rgba(255,255,255,0.06)] list-none">
                          {tier.limitations.map((limitation, index) => (
                            <li key={index} className="flex items-start gap-2.5">
                              <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 bg-[rgba(255,255,255,0.06)]">
                                <X className="w-3 h-3 text-[var(--brand-text-secondary)]" strokeWidth={3} aria-hidden="true" />
                              </div>
                              <span className="body-md text-[var(--brand-text-secondary)]">{limitation}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      <Button
                        onClick={() => handleSubscribe(tier.name, tier.price)}
                        disabled={isCurrentTier}
                        aria-label={isCurrentTier ? `Current plan: ${tier.name}` : tier.price === 0 ? "Get started free with Dreamer plan" : `Upgrade to ${tier.name} for $${tier.price} per month`}
                        className={`w-full h-12 rounded-xl font-semibold text-sm transition-all duration-300 ${
                          isCurrentTier
                            ? 'bg-[rgba(255,255,255,0.06)] text-[var(--brand-text-secondary)] cursor-not-allowed border border-[rgba(255,255,255,0.04)]'
                            : isPioneer
                              ? 'bg-gradient-to-r from-[#FFA266] to-[#EF476F] text-white hover:shadow-lg hover:shadow-[rgba(255,162,102,0.3)] hover:-translate-y-0.5'
                              : tier.name === 'Innovator'
                                ? 'bg-gradient-to-r from-[#8BF9F5] to-[#4ECDC4] text-[var(--surface-0)] hover:shadow-lg hover:shadow-[rgba(139,249,245,0.3)] hover:-translate-y-0.5'
                                : 'bg-[rgba(255,255,255,0.06)] text-[var(--brand-text)] border border-[rgba(255,255,255,0.08)] hover:bg-[rgba(255,255,255,0.1)] hover:border-[rgba(139,249,245,0.15)]'
                        }`}
                      >
                        {isCurrentTier ? "Current Plan" : tier.price === 0 ? "Get Started Free" : `Upgrade to ${tier.name}`}
                      </Button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section aria-label="Pioneer exclusive features" className="max-w-5xl mx-auto px-4 mb-20">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-subtle mb-4">
              <Sparkles className="w-3.5 h-3.5 text-[var(--brand-orange)]" />
              <span className="caption text-[var(--brand-text-secondary)]">Pioneer Exclusive</span>
            </div>
            <h2 className="title-lg text-gradient-warm mb-3">
              What Makes Pioneer Special?
            </h2>
            <p className="body-md text-[var(--brand-text-secondary)] max-w-lg mx-auto">
              The Pioneer tier unlocks the full VocaLift experience with direct access to coaches, exclusive content, and premium tools.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {PIONEER_FEATURES.map((feature, index) => {
              const FeatureIcon = feature.icon;
              return (
                <div
                  key={index}
                  className="group card-elevated p-5 animate-slide-up"
                  style={{ animationDelay: `${index * 80}ms` }}
                >
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#FFA266]/20 to-[#EF476F]/10 flex items-center justify-center mb-4 group-hover:from-[#FFA266]/30 group-hover:to-[#EF476F]/20 transition-all duration-300">
                    <FeatureIcon className="w-5 h-5 text-[var(--brand-orange)]" />
                  </div>
                  <h3 className="title-md text-[var(--brand-text)] mb-2 text-sm font-semibold">{feature.title}</h3>
                  <p className="caption text-[var(--brand-text-secondary)] leading-relaxed">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </section>

        <section aria-label="Call to action" className="relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-[#FFA266]/8 via-[#EF476F]/5 to-[#A855F7]/8" />
          <div className="absolute inset-0 gradient-mesh opacity-40" />
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[rgba(255,162,102,0.3)] to-transparent" />

          <div className="relative z-10 max-w-3xl mx-auto text-center py-20 px-6">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-subtle mb-6">
              <Headphones className="w-3.5 h-3.5 text-[var(--brand-cyan)]" />
              <span className="caption text-[var(--brand-text-secondary)]">Start training today</span>
            </div>
            <h2 className="title-xl text-[var(--brand-text)] mb-4">
              Ready to Transform<br />
              <span className="text-gradient">Your Voice?</span>
            </h2>
            <p className="body-lg text-[var(--brand-text-secondary)] max-w-xl mx-auto mb-8">
              Join thousands of singers who have unlocked their full potential with VocaLift's
              revolutionary training system and supportive community.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link href="/">
                <Button className="btn-primary h-12 px-8 text-sm gap-2" aria-label="Start your free trial">
                  Start Free Trial
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Button>
              </Link>
              <Link href="/community">
                <Button className="btn-secondary h-12 px-8 text-sm gap-2" aria-label="Explore the VocaLift community">
                  Explore Community
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
