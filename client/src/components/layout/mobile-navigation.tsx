import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Home, BarChart3, BookOpen, User, Mic, Settings, Users } from "lucide-react";

interface NavigationItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  path: string;
  badge?: number;
}

const navigationItems: NavigationItem[] = [
  {
    id: "home",
    label: "Practice",
    icon: <Mic className="w-5 h-5" />,
    path: "/",
  },
  {
    id: "courses",
    label: "Courses",
    icon: <BookOpen className="w-5 h-5" />,
    path: "/courses",
  },
  {
    id: "community",
    label: "Community",
    icon: <Users className="w-5 h-5" />,
    path: "/community",
  },
  {
    id: "dashboard",
    label: "Progress",
    icon: <BarChart3 className="w-5 h-5" />,
    path: "/dashboard",
  },
  {
    id: "analytics",
    label: "Analytics",
    icon: <BarChart3 className="w-5 h-5" />,
    path: "/analytics",
  },
];

export default function MobileNavigation() {
  const [location] = useLocation();
  const [activeTab, setActiveTab] = useState(
    navigationItems.find((item) => item.path === location)?.id || "home"
  );

  return (
    <>
      {/* Status Bar Spacer */}
      <div className="status-bar-height bg-transparent" />
      
      {/* Top Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-[#3A3A3A]/80 backdrop-blur-xl border-b border-[#F3F6F6]/10">
        <div className="status-bar-height" />
        <div className="mobile-container py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#8BF9F5] to-[#EF476F] flex items-center justify-center">
                <Mic className="w-4 h-4 text-[#F3F6F6]" />
              </div>
              <h1 className="sf-pro-display text-xl font-bold text-[#F3F6F6]">
                VocaLift
              </h1>
            </div>
            <div className="flex items-center space-x-2">
              <Link href="/admin" className="w-8 h-8 rounded-full bg-gradient-to-br from-[#3A3A3A] to-[#3A3A3A]/80 flex items-center justify-center hover:from-[#3A3A3A]/80 hover:to-[#3A3A3A]/60 transition-all">
                <Settings className="w-4 h-4 text-[#F3F6F6]" />
              </Link>
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#8BF9F5] to-[#EF476F] flex items-center justify-center">
                <span className="text-xs font-bold text-[#F3F6F6]">3</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Bottom Tab Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-[#3A3A3A]/90 backdrop-blur-xl border-t border-[#F3F6F6]/10">
        <div className="mobile-container py-2">
          <div className="flex justify-around">
            {navigationItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <Link
                  key={item.id}
                  href={item.path}
                  className={`flex flex-col items-center justify-center py-2 px-3 min-w-0 flex-1 relative transition-all duration-200 ${
                    isActive ? "text-[#8BF9F5]" : "text-[#718F94]"
                  }`}
                  onClick={() => setActiveTab(item.id)}
                >
                  {/* Icon */}
                  <div
                    className={`transition-all duration-200 ${
                      isActive ? "transform scale-110" : ""
                    }`}
                  >
                    {item.icon}
                  </div>
                  
                  {/* Label */}
                  <span
                    className={`text-xs mt-1 sf-pro-text transition-all duration-200 ${
                      isActive ? "font-semibold" : "font-medium"
                    }`}
                  >
                    {item.label}
                  </span>
                  
                  {/* Badge */}
                  {item.badge && (
                    <div className="absolute -top-1 -right-1 w-5 h-5 bg-[#EF476F] rounded-full flex items-center justify-center">
                      <span className="text-xs font-bold text-[#F3F6F6]">
                        {item.badge}
                      </span>
                    </div>
                  )}
                  
                  {/* Active Indicator */}
                  {isActive && (
                    <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-[#8BF9F5] rounded-full" />
                  )}
                </Link>
              );
            })}
          </div>
        </div>
        <div className="bottom-safe-area bg-[#3A3A3A]/90" />
      </nav>
    </>
  );
}