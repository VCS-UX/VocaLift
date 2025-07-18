import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Course } from "@shared/schema";

interface CourseGridProps {
  courses: Course[];
  userFloor: number;
}

export default function CourseGrid({ courses, userFloor }: CourseGridProps) {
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
    return userFloor >= course.floorRequired;
  };

  const getStatusDisplay = (course: Course) => {
    if (canAccessCourse(course)) {
      return course.floorRequired <= 2 ? (
        <span className="text-[hsl(152,100%,50%)] font-semibold">Completed</span>
      ) : (
        <span className="text-[hsl(152,100%,50%)] font-semibold">Unlocked</span>
      );
    }
    return <span className="text-gray-500">🔒 Floor {course.floorRequired} Required</span>;
  };

  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      {courses.map((course) => (
        <Card key={course.id} className="glassmorphism overflow-hidden hover:neon-glow transition-all cursor-pointer">
          <div className="aspect-video bg-gradient-to-br from-[hsl(195,100%,50%)]/10 to-[hsl(258,84%,68%)]/10 flex items-center justify-center">
            <div className="synesthetic-wave w-16 h-16 rounded-full flex items-center justify-center">
              <span className="text-[#F3F6F6]/70 text-2xl">🎵</span>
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
            <p className="text-[#718F94] text-sm mb-4 line-clamp-3">{course.description}</p>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-[hsl(195,100%,50%)] to-[hsl(258,84%,68%)]"></div>
                <span className="text-sm text-gray-300">Nick Cooper</span>
              </div>
              {canAccessCourse(course) ? (
                <Button 
                  size="sm" 
                  className="bg-gradient-to-r from-[hsl(195,100%,50%)] to-[hsl(258,84%,68%)] hover:from-[hsl(195,100%,50%)]/80 hover:to-[hsl(258,84%,68%)]/80 text-[#F3F6F6]"
                >
                  {course.floorRequired <= 2 ? 'Review' : 'Start Course'}
                </Button>
              ) : (
                <span className="text-gray-500 text-sm">🔒 Floor {course.floorRequired} Required</span>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
