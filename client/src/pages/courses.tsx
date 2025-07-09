import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Course, User } from "@shared/schema";

export default function Courses() {
  const { data: courses } = useQuery<Course[]>({
    queryKey: ['/api/courses'],
  });

  const { data: user } = useQuery<User>({
    queryKey: ['/api/user', 1],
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
              <Card key={course.id} className="glassmorphism overflow-hidden hover:neon-glow transition-all cursor-pointer">
                <div className="aspect-video bg-gradient-to-br from-[hsl(195,100%,50%)]/10 to-[hsl(258,84%,68%)]/10 flex items-center justify-center">
                  <div className="synesthetic-wave w-16 h-16 rounded-full flex items-center justify-center">
                    <span className="text-white/70 text-2xl">🎵</span>
                  </div>
                </div>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <Badge className={`text-xs px-2 py-1 rounded-full ${getLevelColor(course.level)}`}>
                      {course.level}
                    </Badge>
                    <span className="text-xs text-gray-400 mono">{course.lessonCount} lessons</span>
                  </div>
                  <h3 className="font-semibold text-lg mb-2">{course.title}</h3>
                  <p className="text-gray-400 text-sm mb-4">{course.description}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-r from-[hsl(195,100%,50%)] to-[hsl(258,84%,68%)]"></div>
                      <span className="text-sm text-gray-300">Nick Cooper</span>
                    </div>
                    {canAccessCourse(course) ? (
                      <Button 
                        size="sm" 
                        className="bg-gradient-to-r from-[hsl(195,100%,50%)] to-[hsl(258,84%,68%)] hover:from-[hsl(195,100%,50%)]/80 hover:to-[hsl(258,84%,68%)]/80 text-white"
                      >
                        Start Course
                      </Button>
                    ) : (
                      <span className="text-gray-500 text-sm">🔒 Floor {course.floorRequired} Required</span>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
