import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Home, BarChart3, BookOpen, User, Mic, Settings, Users, Bot } from "lucide-react";

interface NavigationItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  activeIcon: React.ReactNode;
  path: string;
  badge?: number;
}

const navigationItems: NavigationItem[] = [
  {
    id: "home",
    label: "Practice",
    icon: <Mic className="w-[22px] h-[22px]" strokeWidth={1.8} />,
    activeIcon: <Mic className="w-[22px] h-[22px]" strokeWidth={2.2} />,
    path: "/",
  },
  {
    id: "courses",
    label: "Courses",
    icon: <BookOpen className="w-[22px] h-[22px]" strokeWidth={1.8} />,
    activeIcon: <BookOpen className="w-[22px] h-[22px]" strokeWidth={2.2} />,
    path: "/courses",
  },
  {
    id: "community",
    label: "Community",
    icon: <Users className="w-[22px] h-[22px]" strokeWidth={1.8} />,
    activeIcon: <Users className="w-[22px] h-[22px]" strokeWidth={2.2} />,
    path: "/community",
  },
  {
    id: "dashboard",
    label: "Dashboard",
    icon: <BarChart3 className="w-[22px] h-[22px]" strokeWidth={1.8} />,
    activeIcon: <BarChart3 className="w-[22px] h-[22px]" strokeWidth={2.2} />,
    path: "/dashboard",
  },
];

export default function MobileNavigation() {
  const [location] = useLocation();
  const [pressed, setPressed] = useState<string | null>(null);

  const isActive = (item: NavigationItem) => {
    if (item.path === "/") return location === "/";
    return location.startsWith(item.path);
  };

  return (
    <>
      <div className="status-bar-height bg-transparent" />

      <header className="fixed top-0 left-0 right-0 z-50">
        <div
          className="absolute inset-0"
          style={{
            background: "linear-gradient(to bottom, rgba(10, 10, 15, 0.9) 0%, rgba(10, 10, 15, 0.6) 70%, transparent 100%)",
            backdropFilter: "blur(12px)",
            WebkitBackdropFilter: "blur(12px)",
          }}
        />
        <div className="status-bar-height" />
        <div className="mobile-container py-3 relative z-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="relative w-9 h-9 flex items-center justify-center">
                <div
                  className="absolute inset-0 rounded-full animate-breathe"
                  style={{
                    background: "radial-gradient(circle, rgba(139, 249, 245, 0.25) 0%, transparent 70%)",
                  }}
                />
                <div
                  className="w-9 h-9 rounded-full flex items-center justify-center relative z-10"
                  style={{
                    background: "linear-gradient(135deg, rgba(139, 249, 245, 0.15), rgba(168, 85, 247, 0.15))",
                    border: "1px solid rgba(139, 249, 245, 0.2)",
                  }}
                >
                  <Mic className="w-4 h-4 text-[#8BF9F5]" />
                </div>
              </div>
              <span
                className="text-lg font-bold tracking-tight"
                style={{
                  background: "linear-gradient(135deg, #E8EAED 30%, rgba(139, 249, 245, 0.8) 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                VocaLift
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <Link
                href="/admin"
                aria-label="Settings"
                className="w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 focus-visible:outline-3 focus-visible:outline-[#8BF9F5] focus-visible:outline-offset-2"
                style={{
                  background: "rgba(255, 255, 255, 0.04)",
                  border: "1px solid rgba(255, 255, 255, 0.06)",
                }}
              >
                <Settings className="w-4 h-4 text-[#9CA3AF]" />
              </Link>
            </div>
          </div>
        </div>
      </header>

      <nav aria-label="Main navigation" className="fixed bottom-0 left-0 right-0 z-50 pointer-events-none">
        <div className="mobile-container pb-6 pt-2">
          <div
            className="pointer-events-auto relative overflow-hidden"
            style={{
              background: "rgba(17, 17, 24, 0.75)",
              backdropFilter: "saturate(180%) blur(40px)",
              WebkitBackdropFilter: "saturate(180%) blur(40px)",
              border: "1px solid rgba(255, 255, 255, 0.08)",
              borderTopColor: "rgba(255, 255, 255, 0.18)",
              borderRadius: "28px",
              boxShadow: "0 8px 32px rgba(0, 0, 0, 0.4), 0 0 0 0.5px rgba(255, 255, 255, 0.05) inset, inset 0 1px 0 0 rgba(255, 255, 255, 0.1)",
            }}
          >
            <div className="flex justify-around items-center px-2 py-2" role="list">
              {navigationItems.map((item) => {
                const active = isActive(item);
                const isPressed = pressed === item.id;
                return (
                  <Link
                    key={item.id}
                    href={item.path}
                    role="listitem"
                    aria-label={item.label}
                    aria-current={active ? "page" : undefined}
                    className="relative flex flex-col items-center justify-center py-2 px-4 rounded-[20px] flex-1 select-none focus-visible:outline-3 focus-visible:outline-[#8BF9F5] focus-visible:outline-offset-2"
                    style={{
                      transition: "all 0.4s cubic-bezier(0.22, 1, 0.36, 1)",
                      transform: isPressed ? "scale(0.9)" : "scale(1)",
                    }}
                    onPointerDown={() => setPressed(item.id)}
                    onPointerUp={() => setTimeout(() => setPressed(null), 150)}
                    onPointerLeave={() => setPressed(null)}
                  >
                    {active && (
                      <div
                        className="absolute inset-0 rounded-[20px]"
                        style={{
                          background: "rgba(139, 249, 245, 0.08)",
                          boxShadow: "0 0 20px rgba(139, 249, 245, 0.08) inset",
                          transition: "all 0.4s cubic-bezier(0.22, 1, 0.36, 1)",
                        }}
                      />
                    )}

                    <div
                      className="relative z-10 mb-1"
                      style={{
                        color: active ? "#8BF9F5" : "#9CA3AF",
                        transition: "all 0.4s cubic-bezier(0.22, 1, 0.36, 1)",
                        filter: active ? "drop-shadow(0 0 8px rgba(139, 249, 245, 0.4))" : "none",
                        transform: active ? "translateY(-1px)" : "translateY(0)",
                      }}
                    >
                      {active ? item.activeIcon : item.icon}
                    </div>

                    <span
                      className="text-[11px] relative z-10"
                      style={{
                        color: active ? "#8BF9F5" : "#9CA3AF",
                        fontWeight: active ? 600 : 500,
                        transition: "all 0.4s cubic-bezier(0.22, 1, 0.36, 1)",
                        letterSpacing: active ? "0.01em" : "0",
                      }}
                    >
                      {item.label}
                    </span>

                    {item.badge && item.badge > 0 && (
                      <div
                        className="absolute top-1 right-2 w-4 h-4 rounded-full flex items-center justify-center z-20"
                        style={{
                          background: "#EF476F",
                          boxShadow: "0 0 8px rgba(239, 71, 111, 0.4)",
                        }}
                      >
                        <span className="text-[9px] font-bold text-white">{item.badge}</span>
                      </div>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
        <div className="bottom-safe-area" />
      </nav>
    </>
  );
}
