import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Navigation() {
  const [location] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navigation = [
    { name: "Dashboard", href: "/", icon: "📊" },
    { name: "Courses", href: "/courses", icon: "🎓" },
    { name: "Analytics", href: "/analytics", icon: "📈" },
    { name: "Community", href: "/community", icon: "👥" },
    { name: "Pricing", href: "/pricing", icon: "💎" },
  ];

  return (
    <header className="glassmorphism border-b border-gray-800 sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-r from-[hsl(195,100%,50%)] to-[hsl(258,84%,68%)] rounded-lg flex items-center justify-center">
              <span className="text-[#F3F6F6] font-bold text-sm">VL</span>
            </div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-[hsl(195,100%,50%)] to-[hsl(258,84%,68%)] bg-clip-text text-transparent">
              VocaLift
            </h1>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex space-x-6">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "text-gray-300 hover:text-[hsl(195,100%,50%)] transition-colors px-3 py-2 rounded-lg",
                  location === item.href && "text-[hsl(195,100%,50%)] bg-[#F3F6F6]/5"
                )}
              >
                <span className="mr-2">{item.icon}</span>
                {item.name}
              </Link>
            ))}
          </nav>

          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden glassmorphism"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </Button>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <Card className="md:hidden mt-4 glassmorphism">
            <nav className="flex flex-col space-y-2 p-4">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    "text-gray-300 hover:text-[hsl(195,100%,50%)] transition-colors px-3 py-2 rounded-lg flex items-center",
                    location === item.href && "text-[hsl(195,100%,50%)] bg-[#F3F6F6]/5"
                  )}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  <span className="mr-2">{item.icon}</span>
                  {item.name}
                </Link>
              ))}
            </nav>
          </Card>
        )}
      </div>
    </header>
  );
}
