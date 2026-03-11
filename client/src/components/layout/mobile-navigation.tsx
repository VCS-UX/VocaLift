import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Home, BarChart3, BookOpen, User, Mic, Settings, Users, Bot, Sparkles } from "lucide-react";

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
            background: "linear-gradient(to bottom, rgba(10, 10, 15, 0.92) 0%, rgba(10, 10, 15, 0.7) 60%, transparent 100%)",
            backdropFilter: "saturate(180%) blur(24px)",
            WebkitBackdropFilter: "saturate(180%) blur(24px)",
          }}
        />
        <div
          className="absolute bottom-0 left-0 right-0 h-[1px]"
          style={{
            background: "linear-gradient(90deg, transparent, rgba(139, 249, 245, 0.12), rgba(168, 85, 247, 0.08), transparent)",
          }}
        />
        <div className="status-bar-height" />
        <div className="mobile-container py-3 relative z-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="relative w-10 h-10 flex items-center justify-center">
                <div
                  className="absolute inset-0 rounded-xl animate-breathe"
                  style={{
                    background: "radial-gradient(circle, rgba(139, 249, 245, 0.3) 0%, transparent 70%)",
                  }}
                />
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center relative z-10"
                  style={{
                    background: "linear-gradient(135deg, rgba(139, 249, 245, 0.18), rgba(168, 85, 247, 0.18))",
                    border: "1px solid rgba(139, 249, 245, 0.25)",
                    boxShadow: "0 0 20px rgba(139, 249, 245, 0.12), inset 0 1px 0 rgba(255,255,255,0.1)",
                  }}
                >
                  <Mic className="w-5 h-5 text-[#8BF9F5]" style={{ filter: 'drop-shadow(0 0 6px rgba(139, 249, 245, 0.5))' }} />
                </div>
              </div>
              <span
                className="text-xl font-extrabold tracking-tight"
                style={{
                  background: "linear-gradient(135deg, #E8EAED 20%, #8BF9F5 80%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                  filter: 'drop-shadow(0 0 12px rgba(139, 249, 245, 0.15))',
                }}
              >
                VocaLift
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <Link
                href="/pricing"
                aria-label="Pricing"
                className="px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition-all duration-300 text-xs font-semibold focus-visible:outline-3 focus-visible:outline-[#8BF9F5] focus-visible:outline-offset-2"
                style={{
                  background: "linear-gradient(135deg, rgba(139, 249, 245, 0.1), rgba(168, 85, 247, 0.08))",
                  border: "1px solid rgba(139, 249, 245, 0.15)",
                  color: "#8BF9F5",
                }}
              >
                <Sparkles className="w-3 h-3" />
                <span>PRO</span>
              </Link>
              <Link
                href="/admin"
                aria-label="Settings"
                className="w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-300 focus-visible:outline-3 focus-visible:outline-[#8BF9F5] focus-visible:outline-offset-2"
                style={{
                  background: "rgba(255, 255, 255, 0.06)",
                  border: "1px solid rgba(255, 255, 255, 0.1)",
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
              background: "rgba(17, 17, 24, 0.82)",
              backdropFilter: "saturate(200%) blur(40px)",
              WebkitBackdropFilter: "saturate(200%) blur(40px)",
              border: "1px solid rgba(255, 255, 255, 0.1)",
              borderTopColor: "rgba(139, 249, 245, 0.15)",
              borderRadius: "28px",
              boxShadow: "0 8px 40px rgba(0, 0, 0, 0.5), 0 0 30px rgba(139, 249, 245, 0.04), inset 0 1px 0 0 rgba(255, 255, 255, 0.12)",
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
                        color: active ? "#8BF9F5" : "#C9CDD4",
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
                        color: active ? "#8BF9F5" : "#C9CDD4",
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
