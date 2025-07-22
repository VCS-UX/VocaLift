import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useRoute } from 'wouter';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { VimeoPlayer, extractVimeoId } from '@/components/vimeo-player';
import { Play, Pause, CheckCircle, ArrowLeft, Clock, BookOpen, Mic, Brain } from 'lucide-react';
import LiveVocalAnalysis from '@/components/audio/live-vocal-analysis';
import { VocalAnatomy } from '@/components/vocal-anatomy';
import type { Lesson, Course } from '@shared/schema';

export default function LessonPage() {
  const [match, params] = useRoute('/lesson/:lessonId');
  const lessonId = params?.lessonId ? parseInt(params.lessonId) : null;
  const [isCompleted, setIsCompleted] = useState(false);
  const [watchTime, setWatchTime] = useState(0);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [showVocalAnalysis, setShowVocalAnalysis] = useState(false);
  const [analysisData, setAnalysisData] = useState<any>(null);
  const [currentRegister, setCurrentRegister] = useState('Chest');

  const { data: lesson, isLoading: lessonLoading } = useQuery<Lesson>({
    queryKey: ['/api/lesson', lessonId],
    enabled: !!lessonId,
  });

  const { data: course } = useQuery<Course>({
    queryKey: ['/api/courses', lesson?.courseId],
    enabled: !!lesson?.courseId,
  });

  const { data: lessons } = useQuery<Lesson[]>({
    queryKey: ['/api/lessons', lesson?.courseId],
    enabled: !!lesson?.courseId,
  });

  if (!match || lessonLoading) {
    return (
      <main className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#8BF9F5]"></div>
        </div>
      </main>
    );
  }

  if (!lesson) {
    return (
      <main className="container mx-auto px-4 py-8">
        <Card className="glassmorphism">
          <CardContent className="p-8 text-center">
            <h2 className="text-2xl font-bold mb-4">Lesson Not Found</h2>
            <p className="text-[#718F94]">The lesson you're looking for doesn't exist.</p>
          </CardContent>
        </Card>
      </main>
    );
  }

  const vimeoId = lesson.videoUrl ? extractVimeoId(lesson.videoUrl) : null;

  const handleVideoPlay = () => {
    setIsVideoPlaying(true);
    console.log('Video started playing');
  };

  const handleVideoPause = () => {
    setIsVideoPlaying(false);
    console.log('Video paused');
  };

  const handleVideoEnd = () => {
    setIsCompleted(true);
    setIsVideoPlaying(false);
    console.log('Video completed');
  };

  const markAsCompleted = () => {
    setIsCompleted(true);
    // TODO: Update progress in backend
  };

  const currentLessonIndex = lessons?.findIndex(l => l.id === lesson.id) ?? -1;
  const nextLesson = lessons && currentLessonIndex < lessons.length - 1 ? lessons[currentLessonIndex + 1] : null;
  const prevLesson = lessons && currentLessonIndex > 0 ? lessons[currentLessonIndex - 1] : null;

  // Determine register based on pitch
  const getRegisterFromPitch = (pitch: number) => {
    if (pitch < 330) return 'Chest';
    else if (pitch < 348) return 'Chest-Mix';
    else if (pitch < 440) return 'Mixed';
    else if (pitch < 492) return 'Mix-Head';
    else return 'Head';
  };

  // Update register based on analysis data
  const handleAnalysisUpdate = (data: any) => {
    setAnalysisData(data);
    if (data?.pitch > 0) {
      setCurrentRegister(getRegisterFromPitch(data.pitch));
    }
  };

  return (
    <main className="container mx-auto px-4 py-8">
      {/* Header */}
      <Card className="glassmorphism mb-6">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="sm" onClick={() => window.history.back()}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
              <div>
                <h1 className="text-2xl font-bold">{lesson.title}</h1>
                <p className="text-[#718F94] text-sm">
                  {course?.title} • Lesson {lesson.orderIndex}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              {isCompleted && (
                <Badge className="bg-[#8BF9F5]/20 text-[#8BF9F5]">
                  <CheckCircle className="w-3 h-3 mr-1" />
                  Completed
                </Badge>
              )}
            </div>
          </div>
        </CardHeader>
      </Card>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Video Player */}
          <Card className="glassmorphism">
            <CardContent className="p-6">
              {vimeoId ? (
                <VimeoPlayer
                  videoId={vimeoId}
                  title={lesson.title}
                  onPlay={handleVideoPlay}
                  onPause={handleVideoPause}
                  onEnd={handleVideoEnd}
                  className="mb-6"
                />
              ) : (
                <div className="aspect-video bg-[#3A3A3A] rounded-lg flex items-center justify-center">
                  <div className="text-center">
                    <Play className="w-16 h-16 text-[#718F94] mx-auto mb-4" />
                    <p className="text-[#718F94]">No video available</p>
                  </div>
                </div>
              )}

            </CardContent>
          </Card>

          {/* Live Analysis Section - Right under video */}
          {showVocalAnalysis && (
            <div className="grid md:grid-cols-2 gap-4 animate-in slide-in-from-bottom duration-300">
              {/* Live Vocal Analysis */}
              <LiveVocalAnalysis
                isActive={showVocalAnalysis && isVideoPlaying}
                exerciseData={lesson.exerciseData}
                lessonId={lessonId || undefined}
                onAnalysisData={handleAnalysisUpdate}
                className="h-full"
              />

              {/* Anatomical Visualization */}
              <Card className="glassmorphism h-full">
                <CardHeader className="py-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Brain className="w-4 h-4 text-[#8BF9F5]" />
                    Anatomical View
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0 pb-3">
                  <div className="flex items-center gap-4">
                    <div className="transform scale-50 -m-12 flex-shrink-0">
                      <VocalAnatomy 
                        currentRegister={currentRegister}
                        pitch={analysisData?.pitch || 0}
                        isActive={showVocalAnalysis && isVideoPlaying}
                      />
                    </div>
                    <div className="flex-1 space-y-3">
                      <div>
                        <p className="text-xs text-[#718F94] mb-1">Current Register</p>
                        <Badge className="bg-[#8BF9F5]/20 text-[#8BF9F5]">
                          {currentRegister}
                        </Badge>
                      </div>
                      <div>
                        <p className="text-xs text-[#718F94] mb-1">Frequency</p>
                        <p className="font-semibold text-[#8BF9F5]">
                          {analysisData?.pitch ? `${Math.round(analysisData.pitch)}Hz` : '--'}
                        </p>
                      </div>
                      {analysisData?.resonanceLocation && (
                        <div>
                          <p className="text-xs text-[#718F94] mb-1">Resonance Location</p>
                          <p className="font-medium text-sm">{analysisData.resonanceLocation}</p>
                        </div>
                      )}
                      <div className="text-xs text-[#718F94]">
                        <p>• Chest: 130-330Hz</p>
                        <p>• Mixed: 349-440Hz</p>
                        <p>• Head: 493-700Hz</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Lesson Details Card */}
          <Card className="glassmorphism">
            <CardContent className="p-6">
              {/* Lesson Description */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-3">About This Lesson</h3>
                <p className="text-gray-300 leading-relaxed">{lesson.description}</p>
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-4">
                {!isCompleted && (
                  <Button
                    onClick={markAsCompleted}
                    className="bg-gradient-to-r from-[#8BF9F5] to-[#EF476F] hover:from-[#8BF9F5]/90 hover:to-[#EF476F]/90"
                  >
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Mark as Complete
                  </Button>
                )}
                {nextLesson && (
                  <Button
                    variant="outline"
                    onClick={() => window.location.href = `/lesson/${nextLesson.id}`}
                  >
                    Next Lesson
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Vocal Analysis Toggle */}
          <Card className="glassmorphism">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold flex items-center gap-2">
                  <Mic className="w-4 h-4 text-[#8BF9F5]" />
                  Practice Mode
                </h3>
                <Button
                  size="sm"
                  variant={showVocalAnalysis ? "default" : "outline"}
                  onClick={() => setShowVocalAnalysis(!showVocalAnalysis)}
                  className={showVocalAnalysis ? "bg-[#8BF9F5] text-black hover:bg-[#8BF9F5]/90" : ""}
                >
                  {showVocalAnalysis ? "Active" : "Enable"}
                </Button>
              </div>
              <p className="text-sm text-[#718F94]">
                Turn on vocal analysis to get real-time feedback while practicing with the lesson
              </p>
            </CardContent>
          </Card>



          {/* Course Info */}
          <Card className="glassmorphism">
            <CardHeader>
              <CardTitle className="text-lg">Course Progress</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[#718F94]">Course</span>
                  <span className="text-sm font-medium">{course?.title}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[#718F94]">Lesson</span>
                  <span className="text-sm font-medium">{lesson.orderIndex} of {lessons?.length}</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-[hsl(195,100%,50%)] to-[hsl(258,84%,68%)] h-2 rounded-full"
                    style={{ width: `${((lesson.orderIndex - 1) / (lessons?.length || 1)) * 100}%` }}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Lesson List */}
          <Card className="glassmorphism">
            <CardHeader>
              <CardTitle className="text-lg">All Lessons</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {lessons?.map((l) => (
                  <button
                    key={l.id}
                    onClick={() => window.location.href = `/lesson/${l.id}`}
                    className={`w-full p-3 rounded-lg text-left transition-all ${
                      l.id === lesson.id
                        ? 'bg-[#8BF9F5]/20 border border-[#8BF9F5]/50'
                        : 'bg-[#3A3A3A]/50 hover:bg-gray-700/50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-sm">{l.title}</p>
                        <p className="text-xs text-[#718F94]">Lesson {l.orderIndex}</p>
                      </div>
                      {l.id === lesson.id && (
                        <div className="w-2 h-2 bg-[#8BF9F5] rounded-full" />
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Navigation */}
          <Card className="glassmorphism">
            <CardContent className="p-4">
              <div className="flex space-x-2">
                {prevLesson && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => window.location.href = `/lesson/${prevLesson.id}`}
                    className="flex-1"
                  >
                    Previous
                  </Button>
                )}
                {nextLesson && (
                  <Button
                    size="sm"
                    onClick={() => window.location.href = `/lesson/${nextLesson.id}`}
                    className="flex-1 bg-gradient-to-r from-[hsl(195,100%,50%)] to-[hsl(258,84%,68%)]"
                  >
                    Next
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}