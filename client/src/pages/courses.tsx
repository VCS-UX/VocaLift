import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronDown, ChevronUp, Play, Video } from "lucide-react";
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

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'beginner':
        return 'bg-[hsl(152,100%,50%)]/20 text-[hsl(152,100%,50%)]';
      case 'intermediate':
        return 'bg-[hsl(195,100%,50%)]/20 text-[hsl(195,100%,50%)]';
      case 'advanced':
        return 'bg-[hsl(320,100%,50%)]/20 text-[hsl(320,100%,50%)]';
      default:
        return 'bg-gray-500/20 text-gray-500';
    }
  };

  const canAccessCourse = (course: Course) => {
    return (user?.currentFloor || 1) >= course.floorRequired;
  };

  const toggleCourseExpansion = (courseId: number) => {
    if (expandedCourse === courseId) {
      setExpandedCourse(null);
    } else {
      setExpandedCourse(courseId);
    }
  };

  return (
    <main className="container mx-auto px-4 py-8">
      <Card className="glassmorphism mb-8">
        <CardHeader>
          <CardTitle className="text-3xl font-bold bg-gradient-to-r from-[hsl(195,100%,50%)] to-[hsl(258,84%,68%)] bg-clip-text text-transparent">
            Nick Cooper's Courses
          </CardTitle>
          <p className="text-gray-300 max-w-2xl">
            Master vocal techniques with our comprehensive course catalog. Each course is designed to build upon your current skill level and unlock new vocal possibilities.
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses?.map((course) => (
              <Card key={course.id} className="glassmorphism overflow-hidden hover:neon-glow transition-all">
                <div className="aspect-video bg-gradient-to-br from-[hsl(195,100%,50%)]/10 to-[hsl(258,84%,68%)]/10 flex items-center justify-center">
                  <div className="synesthetic-wave w-16 h-16 rounded-full flex items-center justify-center">
                    <Video className="w-8 h-8 text-[#F3F6F6]/70" />
                  </div>
                </div>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <Badge className={`text-xs px-2 py-1 rounded-full ${getLevelColor(course.level)}`}>
                      {course.level}
                    </Badge>
                    <span className="text-xs text-[#718F94] mono">{course.lessonCount} lessons</span>
                  </div>
                  <h3 className="font-semibold text-lg mb-2">{course.title}</h3>
                  <p className="text-[#718F94] text-sm mb-4">{course.description}</p>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-2">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-r from-[hsl(195,100%,50%)] to-[hsl(258,84%,68%)]"></div>
                      <span className="text-sm text-gray-300">Nick Cooper</span>
                    </div>
                    {canAccessCourse(course) ? (
                      <div className="flex space-x-2">
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => toggleCourseExpansion(course.id)}
                        >
                          {expandedCourse === course.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </Button>
                        <Button 
                          size="sm" 
                          className="bg-gradient-to-r from-[hsl(195,100%,50%)] to-[hsl(258,84%,68%)] hover:from-[hsl(195,100%,50%)]/80 hover:to-[hsl(258,84%,68%)]/80 text-[#F3F6F6]"
                          onClick={() => {
                            if (expandedCourse === course.id && lessons && lessons.length > 0) {
                              const firstLesson = lessons.reduce((min, l) => l.orderIndex < min.orderIndex ? l : min, lessons[0]);
                              window.location.href = `/lesson/${firstLesson.id}`;
                            } else {
                              toggleCourseExpansion(course.id);
                            }
                          }}
                        >
                          {expandedCourse === course.id ? 'Go to First Lesson' : 'Start Course'}
                        </Button>
                      </div>
                    ) : (
                      <span className="text-gray-500 text-sm">🔒 Floor {course.floorRequired} Required</span>
                    )}
                  </div>
                  
                  {/* Expanded lessons */}
                  {expandedCourse === course.id && canAccessCourse(course) && (
                    <div className="border-t border-gray-700 pt-4">
                      <h4 className="font-semibold mb-3">Course Content</h4>
                      <div className="space-y-2">
                        {lessons?.map((lesson) => (
                          <div key={lesson.id} className="flex items-center justify-between p-3 bg-[#3A3A3A]/50 rounded-lg hover:bg-gray-700/50 transition-colors">
                            <div className="flex items-center space-x-3">
                              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-[hsl(195,100%,50%)] to-[hsl(258,84%,68%)] flex items-center justify-center">
                                <span className="text-xs font-bold text-[#F3F6F6]">{lesson.orderIndex}</span>
                              </div>
                              <div>
                                <p className="font-medium text-sm">{lesson.title}</p>
                                <p className="text-xs text-[#718F94]">{lesson.description}</p>
                              </div>
                            </div>
                            <Button 
                              size="sm" 
                              variant="ghost"
                              onClick={() => window.location.href = `/lesson/${lesson.id}`}
                            >
                              <Play className="w-4 h-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
