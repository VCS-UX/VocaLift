import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Play, Lock, ChevronDown, Video, BookOpen, Clock, Star } from "lucide-react";
import type { Course, User, Lesson } from "@shared/schema";

export default function Courses() {
  const [expandedCourse, setExpandedCourse] = useState<number | null>(null);

  const { data: courses } = useQuery<Course[]>({
    queryKey: ['/api/courses'],
  });

  const { data: user } = useQuery<User>({
    queryKey: ['/api/user', 1],
  });

  const { data: lessons } = useQuery<Lesson[]>({
    queryKey: ['/api/lessons', expandedCourse],
    enabled: !!expandedCourse,
  });

  const getLevelConfig = (level: string) => {
    switch (level) {
      case 'beginner':
        return { bg: 'rgba(78, 205, 196, 0.15)', text: '#4ECDC4', glow: 'rgba(78, 205, 196, 0.3)', label: 'Beginner' };
      case 'intermediate':
        return { bg: 'rgba(139, 249, 245, 0.15)', text: '#8BF9F5', glow: 'rgba(139, 249, 245, 0.3)', label: 'Intermediate' };
      case 'advanced':
        return { bg: 'rgba(168, 85, 247, 0.15)', text: '#A855F7', glow: 'rgba(168, 85, 247, 0.3)', label: 'Advanced' };
      default:
        return { bg: 'rgba(156, 163, 175, 0.15)', text: '#9CA3AF', glow: 'rgba(156, 163, 175, 0.3)', label: level };
    }
  };

  const getFloorGradient = (floor: number) => {
    const colors: Record<number, string[]> = {
      1: ['#FF4444', '#FF6B6B'],
      2: ['#FF8B3D', '#FFA266'],
      3: ['#FFD700', '#FFE44D'],
      4: ['#4ECDC4', '#8BF9F5'],
      5: ['#A855F7', '#C084FC'],
    };
    const c = colors[floor] || colors[1];
    return `linear-gradient(135deg, ${c[0]}, ${c[1]})`;
  };

  const canAccessCourse = (course: Course) => {
    return (user?.currentFloor || 1) >= course.floorRequired;
  };

  const toggleCourseExpansion = (courseId: number) => {
    setExpandedCourse(expandedCourse === courseId ? null : courseId);
  };

  const courseCount = courses?.length || 0;

  return (
    <main className="min-h-screen pb-32 page-ambient" aria-label="Courses page">
      <div className="gradient-mesh fixed inset-0 pointer-events-none" />
      <div className="relative z-10 mobile-container py-8">
        <div className="mobile-section">
          <h1 className="title-xl text-gradient mb-2" style={{ filter: 'drop-shadow(0 0 20px rgba(139, 249, 245, 0.2))' }}>Courses</h1>
          <p className="body-md" style={{ color: 'var(--brand-text-secondary)' }}>
            {courseCount} course{courseCount !== 1 ? 's' : ''} available · Master your voice with Nick Cooper
          </p>
        </div>

        <div className="mobile-grid">
          {courses?.map((course) => {
            const levelConfig = getLevelConfig(course.level);
            const accessible = canAccessCourse(course);
            const isExpanded = expandedCourse === course.id;

            return (
              <div
                key={course.id}
                className="relative rounded-[20px] overflow-hidden transition-all duration-500"
                style={{
                  background: 'var(--surface-1)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderTopColor: 'rgba(255, 255, 255, 0.16)',
                  boxShadow: '0 4px 20px rgba(0,0,0,0.25), inset 0 1px 0 rgba(255,255,255,0.06)',
                  transform: isExpanded ? 'scale(1)' : undefined,
                }}
              >
                <div className="relative aspect-video overflow-hidden">
                  <div
                    className="absolute inset-0"
                    style={{
                      background: `linear-gradient(135deg, ${levelConfig.bg}, rgba(22, 22, 31, 0.9))`,
                    }}
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div
                      className="w-16 h-16 rounded-full flex items-center justify-center animate-breathe"
                      style={{
                        background: `radial-gradient(circle, ${levelConfig.bg}, transparent)`,
                      }}
                    >
                      <Video className="w-7 h-7" style={{ color: levelConfig.text }} />
                    </div>
                  </div>

                  <div className="absolute bottom-0 left-0 right-0 h-24" style={{
                    background: 'linear-gradient(to top, var(--surface-1), transparent)',
                  }} />

                  <div className="absolute top-3 left-3">
                    <Badge
                      className="text-[11px] font-semibold px-2.5 py-1 rounded-full border-0"
                      style={{
                        background: levelConfig.bg,
                        color: levelConfig.text,
                        boxShadow: `0 0 12px ${levelConfig.glow}`,
                      }}
                    >
                      {levelConfig.label}
                    </Badge>
                  </div>

                  <div className="absolute top-3 right-3">
                    <span className="caption mono text-xs px-2 py-1 rounded-full" style={{
                      background: 'rgba(0,0,0,0.5)',
                      backdropFilter: 'blur(8px)',
                    }}>
                      {course.lessonCount} lessons
                    </span>
                  </div>

                  {!accessible && (
                    <div className="absolute inset-0 flex items-center justify-center" style={{
                      background: 'rgba(10, 10, 15, 0.7)',
                      backdropFilter: 'blur(6px)',
                    }}>
                      <div className="flex flex-col items-center gap-2">
                        <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{
                          background: 'rgba(255, 255, 255, 0.06)',
                          border: '1px solid rgba(255, 255, 255, 0.1)',
                        }}>
                          <Lock className="w-5 h-5" style={{ color: 'var(--brand-text-secondary)' }} />
                        </div>
                        <span className="text-xs font-medium" style={{ color: 'var(--brand-text-secondary)' }}>
                          Floor {course.floorRequired} Required
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="p-5">
                  <h2 className="title-md mb-1.5">{course.title}</h2>
                  <p className="body-md mb-4" style={{ color: 'var(--brand-text-secondary)' }}>
                    {course.description}
                  </p>

                  <div className="flex items-center gap-4 mb-4">
                    <div className="flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5" style={{ color: 'var(--brand-text-secondary)' }} />
                      <span className="caption">{course.lessonCount} lessons</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Star className="w-3.5 h-3.5" style={{ color: 'var(--floor-3)' }} />
                      <span className="caption">Floor {course.floorRequired}+</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full" style={{
                        background: 'linear-gradient(135deg, var(--brand-cyan), var(--brand-pink))',
                      }} />
                      <span className="text-sm" style={{ color: 'var(--brand-text-secondary)' }}>Nick Cooper</span>
                    </div>

                    {accessible && (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => toggleCourseExpansion(course.id)}
                          aria-label={isExpanded ? `Collapse ${course.title}` : `Expand ${course.title}`}
                          aria-expanded={isExpanded}
                          className="w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300"
                          style={{
                            background: 'rgba(255, 255, 255, 0.06)',
                            border: '1px solid rgba(255, 255, 255, 0.08)',
                          }}
                        >
                          <ChevronDown
                            className="w-4 h-4 transition-transform duration-300"
                            style={{
                              color: 'var(--brand-text-secondary)',
                              transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                            }}
                          />
                        </button>
                        <Button
                          size="sm"
                          className="btn-primary px-5 py-2 text-sm"
                          onClick={() => {
                            if (isExpanded && lessons && lessons.length > 0) {
                              const firstLesson = lessons.reduce((min, l) => l.orderIndex < min.orderIndex ? l : min, lessons[0]);
                              window.location.href = `/lesson/${firstLesson.id}`;
                            } else {
                              toggleCourseExpansion(course.id);
                            }
                          }}
                        >
                          {isExpanded ? 'Start Course' : 'View Course'}
                        </Button>
                      </div>
                    )}
                  </div>
                </div>

                {isExpanded && accessible && (
                  <div className="px-5 pb-5 animate-slide-up">
                    <div className="pt-4" style={{ borderTop: '1px solid rgba(255, 255, 255, 0.06)' }}>
                      <h3 className="title-md mb-4 flex items-center gap-2">
                        <Clock className="w-4 h-4" style={{ color: 'var(--brand-cyan)' }} />
                        Course Content
                      </h3>

                      <div className="relative pl-6">
                        <div className="absolute left-[11px] top-2 bottom-2 w-[2px] rounded-full" style={{
                          background: 'linear-gradient(to bottom, var(--brand-cyan), var(--brand-pink), transparent)',
                        }} />

                        <div className="space-y-1">
                          {lessons?.map((lesson, idx) => (
                            <button
                              key={lesson.id}
                              className="relative w-full flex items-center gap-3 p-3 rounded-xl transition-all duration-300 group cursor-pointer text-left"
                              style={{
                                background: 'transparent',
                                border: 'none',
                              }}
                              onClick={() => window.location.href = `/lesson/${lesson.id}`}
                              aria-label={`Lesson ${lesson.orderIndex}: ${lesson.title}`}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.04)';
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.background = 'transparent';
                              }}
                            >
                              <div
                                className="absolute -left-6 w-[22px] h-[22px] rounded-full flex items-center justify-center text-[10px] font-bold z-10 shrink-0"
                                style={{
                                  background: getFloorGradient(Math.min(idx + 1, 5)),
                                  color: '#0A0A0F',
                                  boxShadow: `0 0 10px ${['rgba(255,68,68,0.3)', 'rgba(255,139,61,0.3)', 'rgba(255,215,0,0.3)', 'rgba(78,205,196,0.3)', 'rgba(168,85,247,0.3)'][Math.min(idx, 4)]}`,
                                }}
                              >
                                {lesson.orderIndex}
                              </div>

                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium truncate">{lesson.title}</p>
                                <p className="caption text-xs truncate">{lesson.description}</p>
                              </div>

                              <div
                                className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 opacity-60 group-hover:opacity-100"
                                style={{
                                  background: 'rgba(139, 249, 245, 0.1)',
                                }}
                              >
                                <Play className="w-3.5 h-3.5" style={{ color: 'var(--brand-cyan)' }} />
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}
