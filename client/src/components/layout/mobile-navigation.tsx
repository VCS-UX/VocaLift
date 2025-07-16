import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Home, BarChart3, BookOpen, User, Mic, Settings } from "lucide-react";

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
  {
    id: "profile",
    label: "Profile",
    icon: <User className="w-5 h-5" />,
    path: "/profile",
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
      <header className="fixed top-0 left-0 right-0 z-50 bg-black/80 backdrop-blur-xl border-b border-white/10">
        <div className="status-bar-height" />
        <div className="mobile-container py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                <Mic className="w-4 h-4 text-white" />
              </div>
              <h1 className="sf-pro-display text-xl font-bold text-white">
                VocaLift
              </h1>
            </div>
            <div className="flex items-center space-x-2">
              <Link href="/admin" className="w-8 h-8 rounded-full bg-gradient-to-br from-gray-600 to-gray-700 flex items-center justify-center hover:from-gray-500 hover:to-gray-600 transition-all">
                <Settings className="w-4 h-4 text-white" />
              </Link>
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center">
                <span className="text-xs font-bold text-white">3</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Bottom Tab Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-black/90 backdrop-blur-xl border-t border-white/10">
        <div className="mobile-container py-2">
          <div className="flex justify-around">
            {navigationItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <Link
                  key={item.id}
                  href={item.path}
                  className={`flex flex-col items-center justify-center py-2 px-3 min-w-0 flex-1 relative transition-all duration-200 ${
                    isActive ? "text-blue-500" : "text-gray-400"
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
                    <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
                      <span className="text-xs font-bold text-white">
                        {item.badge}
                      </span>
                    </div>
                  )}
                  
                  {/* Active Indicator */}
                  {isActive && (
                    <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-blue-500 rounded-full" />
                  )}
                </Link>
              );
            })}
          </div>
        </div>
        <div className="bottom-safe-area bg-black/90" />
      </nav>
    </>
  );
}