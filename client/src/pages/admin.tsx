import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { Plus, Video, Edit2, Trash2 } from 'lucide-react';
import { VimeoPlayer, extractVimeoId } from '@/components/vimeo-player';
import type { Course, Lesson, InsertCourse, InsertLesson } from '@shared/schema';

export default function Admin() {
  const [showAddCourse, setShowAddCourse] = useState(false);
  const [showAddLesson, setShowAddLesson] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<number | null>(null);
  const [previewVideoId, setPreviewVideoId] = useState<string | null>(null);
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: courses } = useQuery<Course[]>({
    queryKey: ['/api/courses'],
  });

  const { data: lessons } = useQuery<Lesson[]>({
    queryKey: ['/api/lessons', selectedCourse],
    enabled: !!selectedCourse,
  });

  const addCourseMutation = useMutation({
    mutationFn: async (courseData: InsertCourse) => {
      const response = await apiRequest('POST', '/api/courses', courseData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/courses'] });
      setShowAddCourse(false);
      toast({ title: "Course added successfully!" });
    },
    onError: (error) => {
      toast({ title: "Error adding course", description: error.message, variant: "destructive" });
    },
  });

  const addLessonMutation = useMutation({
    mutationFn: async (lessonData: InsertLesson) => {
      const response = await apiRequest('POST', '/api/lessons', lessonData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/lessons', selectedCourse] });
      setShowAddLesson(false);
      toast({ title: "Lesson added successfully!" });
    },
    onError: (error) => {
      toast({ title: "Error adding lesson", description: error.message, variant: "destructive" });
    },
  });

  const updateLessonMutation = useMutation({
    mutationFn: async ({ id, ...lessonData }: Partial<Lesson> & { id: number }) => {
      const response = await apiRequest('PATCH', `/api/lessons/${id}`, lessonData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/lessons', selectedCourse] });
      setEditingLesson(null);
      toast({ title: "Lesson updated successfully!" });
    },
    onError: (error) => {
      toast({ title: "Error updating lesson", description: error.message, variant: "destructive" });
    },
  });

  const deleteLessonMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await apiRequest('DELETE', `/api/lessons/${id}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/lessons', selectedCourse] });
      toast({ title: "Lesson deleted successfully!" });
    },
    onError: (error) => {
      toast({ title: "Error deleting lesson", description: error.message, variant: "destructive" });
    },
  });

  const handleAddCourse = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const courseData: InsertCourse = {
      title: formData.get('title') as string,
      description: formData.get('description') as string,
      level: formData.get('level') as string,
      floorRequired: parseInt(formData.get('floorRequired') as string),
      lessonCount: parseInt(formData.get('lessonCount') as string),
      thumbnailUrl: formData.get('thumbnailUrl') as string || undefined,
    };

    addCourseMutation.mutate(courseData);
  };

  const handleAddLesson = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const vimeoUrl = formData.get('videoUrl') as string;
    const vimeoId = extractVimeoId(vimeoUrl);
    
    if (!vimeoId) {
      toast({ title: "Invalid Vimeo URL", description: "Please provide a valid Vimeo video URL", variant: "destructive" });
      return;
    }

    const lessonData: InsertLesson = {
      courseId: selectedCourse!,
      title: formData.get('title') as string,
      description: formData.get('description') as string,
      videoUrl: vimeoUrl,
      exerciseData: null,
      orderIndex: parseInt(formData.get('orderIndex') as string),
    };

    addLessonMutation.mutate(lessonData);
  };

  const handlePreviewVideo = (videoUrl: string) => {
    const vimeoId = extractVimeoId(videoUrl);
    if (vimeoId) {
      setPreviewVideoId(vimeoId);
    }
  };

  const handleUpdateLesson = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingLesson) return;
    
    const formData = new FormData(e.currentTarget);
    const vimeoUrl = formData.get('videoUrl') as string;
    
    const lessonData = {
      id: editingLesson.id,
      title: formData.get('title') as string,
      description: formData.get('description') as string,
      videoUrl: vimeoUrl,
      orderIndex: parseInt(formData.get('orderIndex') as string),
    };

    updateLessonMutation.mutate(lessonData);
  };

  return (
    <main className="container mx-auto px-4 py-8">
      <Card className="glassmorphism mb-8">
        <CardHeader>
          <CardTitle className="text-3xl font-bold bg-gradient-to-r from-[hsl(195,100%,50%)] to-[hsl(258,84%,68%)] bg-clip-text text-transparent">
            VocaLift Admin
          </CardTitle>
          <p className="text-gray-300">Manage courses and lessons for the VocaLift platform</p>
        </CardHeader>
      </Card>

      {/* Course Management */}
      <Card className="glassmorphism mb-8">
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="text-xl">Course Management</CardTitle>
            <Button 
              onClick={() => setShowAddCourse(true)}
              className="bg-gradient-to-r from-[#8BF9F5] to-[#EF476F] hover:opacity-90"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Course
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {showAddCourse && (
            <Card className="mb-6 border-[hsl(195,100%,50%)]/20">
              <CardHeader>
                <CardTitle className="text-lg">Add New Course</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleAddCourse} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="title">Course Title</Label>
                      <Input id="title" name="title" required />
                    </div>
                    <div>
                      <Label htmlFor="level">Level</Label>
                      <Select name="level" required>
                        <SelectTrigger>
                          <SelectValue placeholder="Select level" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="beginner">Beginner</SelectItem>
                          <SelectItem value="intermediate">Intermediate</SelectItem>
                          <SelectItem value="advanced">Advanced</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="floorRequired">Floor Required</Label>
                      <Select name="floorRequired" required>
                        <SelectTrigger>
                          <SelectValue placeholder="Select floor" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1">Floor 1 - Vocal Fry</SelectItem>
                          <SelectItem value="2">Floor 2 - Chest</SelectItem>
                          <SelectItem value="3">Floor 3 - Mix</SelectItem>
                          <SelectItem value="4">Floor 4 - Head</SelectItem>
                          <SelectItem value="5">Floor 5 - Whistle</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="lessonCount">Lesson Count</Label>
                      <Input id="lessonCount" name="lessonCount" type="number" min="1" required />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Textarea id="description" name="description" rows={3} required />
                  </div>
                  <div>
                    <Label htmlFor="thumbnailUrl">Thumbnail URL (optional)</Label>
                    <Input id="thumbnailUrl" name="thumbnailUrl" type="url" />
                  </div>
                  <div className="flex gap-2">
                    <Button type="submit" disabled={addCourseMutation.isPending}>
                      {addCourseMutation.isPending ? 'Adding...' : 'Add Course'}
                    </Button>
                    <Button type="button" variant="outline" onClick={() => setShowAddCourse(false)}>
                      Cancel
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          <div className="grid gap-4">
            {courses?.map((course) => (
              <Card key={course.id} className="border-gray-700">
                <CardContent className="pt-6">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-lg">{course.title}</h3>
                      <p className="text-[#718F94] text-sm mb-2">{course.description}</p>
                      <div className="flex gap-2">
                        <Badge variant="secondary">{course.level}</Badge>
                        <Badge variant="outline">Floor {course.floorRequired}</Badge>
                        <Badge variant="outline">{course.lessonCount} lessons</Badge>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant={selectedCourse === course.id ? "default" : "outline"}
                        onClick={() => setSelectedCourse(selectedCourse === course.id ? null : course.id)}
                        className={selectedCourse === course.id ? "bg-gradient-to-r from-[#8BF9F5] to-[#EF476F]" : ""}
                      >
                        <Video className="w-4 h-4 mr-2" />
                        {selectedCourse === course.id ? "Hide Lessons" : "Manage Lessons"}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Lesson Management */}
      {selectedCourse && (
        <Card className="glassmorphism mb-8">
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle className="text-xl">
                Lessons for {courses?.find(c => c.id === selectedCourse)?.title}
              </CardTitle>
              <Button 
                onClick={() => setShowAddLesson(true)}
                className="bg-gradient-to-r from-[#8BF9F5] to-[#EF476F] hover:opacity-90"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Lesson
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {showAddLesson && (
              <Card className="mb-6 border border-[#8BF9F5]/20 bg-[#3A3A3A]/50">
                <CardHeader>
                  <CardTitle className="text-lg">Add New Lesson</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleAddLesson} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="lessonTitle">Lesson Title</Label>
                        <Input id="lessonTitle" name="title" required />
                      </div>
                      <div>
                        <Label htmlFor="orderIndex">Order Index</Label>
                        <Input id="orderIndex" name="orderIndex" type="number" min="1" required />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="videoUrl">Vimeo Video URL</Label>
                      <Input 
                        id="videoUrl" 
                        name="videoUrl" 
                        type="url" 
                        placeholder="https://vimeo.com/123456789"
                        required 
                      />
                    </div>
                    <div>
                      <Label htmlFor="lessonDescription">Description</Label>
                      <Textarea id="lessonDescription" name="description" rows={3} required />
                    </div>
                    <div className="flex gap-2">
                      <Button type="submit" disabled={addLessonMutation.isPending}>
                        {addLessonMutation.isPending ? 'Adding...' : 'Add Lesson'}
                      </Button>
                      <Button type="button" variant="outline" onClick={() => setShowAddLesson(false)}>
                        Cancel
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            )}

            <div className="grid gap-4">
              {lessons?.map((lesson) => (
                <Card key={lesson.id} className="border-gray-700">
                  <CardContent className="pt-6">
                    {editingLesson?.id === lesson.id ? (
                      <form onSubmit={handleUpdateLesson} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor={`editTitle-${lesson.id}`}>Title</Label>
                            <Input id={`editTitle-${lesson.id}`} name="title" defaultValue={lesson.title} required />
                          </div>
                          <div>
                            <Label htmlFor={`editOrder-${lesson.id}`}>Order Index</Label>
                            <Input id={`editOrder-${lesson.id}`} name="orderIndex" type="number" defaultValue={lesson.orderIndex} required />
                          </div>
                        </div>
                        <div>
                          <Label htmlFor={`editVideoUrl-${lesson.id}`}>Vimeo Video URL</Label>
                          <Input id={`editVideoUrl-${lesson.id}`} name="videoUrl" type="url" defaultValue={lesson.videoUrl || ''} required />
                        </div>
                        <div>
                          <Label htmlFor={`editDescription-${lesson.id}`}>Description</Label>
                          <Textarea id={`editDescription-${lesson.id}`} name="description" rows={3} defaultValue={lesson.description || ''} required />
                        </div>
                        <div className="flex gap-2">
                          <Button type="submit" size="sm" disabled={updateLessonMutation.isPending}>
                            {updateLessonMutation.isPending ? 'Saving...' : 'Save'}
                          </Button>
                          <Button type="button" size="sm" variant="outline" onClick={() => setEditingLesson(null)}>
                            Cancel
                          </Button>
                        </div>
                      </form>
                    ) : (
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-semibold">{lesson.title}</h4>
                          <p className="text-[#718F94] text-sm mb-2">{lesson.description}</p>
                          <Badge variant="outline">Order: {lesson.orderIndex}</Badge>
                        </div>
                        <div className="flex gap-2">
                          {lesson.videoUrl && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handlePreviewVideo(lesson.videoUrl)}
                            >
                              <Video className="w-4 h-4" />
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setEditingLesson(lesson)}
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              if (confirm('Are you sure you want to delete this lesson?')) {
                                deleteLessonMutation.mutate(lesson.id);
                              }
                            }}
                            className="hover:bg-[#EF476F]/10 hover:text-[#EF476F] hover:border-[#EF476F]"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Video Preview Modal */}
      {previewVideoId && (
        <div className="fixed inset-0 bg-[#3A3A3A]/80 flex items-center justify-center z-50 p-4">
          <Card className="max-w-4xl w-full max-h-[90vh] overflow-auto">
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Video Preview</CardTitle>
                <Button variant="ghost" onClick={() => setPreviewVideoId(null)}>
                  ×
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <VimeoPlayer videoId={previewVideoId} />
            </CardContent>
          </Card>
        </div>
      )}
    </main>
  );
}