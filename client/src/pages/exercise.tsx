import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useRoute } from 'wouter';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import LiveVocalAnalysis from '@/components/audio/live-vocal-analysis';
import { VocalAnatomy } from '@/components/vocal-anatomy';
import { Play, Pause, RotateCcw, CheckCircle, ArrowLeft, Target, TrendingUp, Brain } from 'lucide-react';
import type { Exercise } from '@shared/schema';

export default function ExercisePage() {
  const [match, params] = useRoute('/exercise/:exerciseId');
  const exerciseId = params?.exerciseId ? parseInt(params.exerciseId) : null;
  const [isActive, setIsActive] = useState(false);
  const [currentRep, setCurrentRep] = useState(0);
  const [completedReps, setCompletedReps] = useState(0);
  const [exerciseScore, setExerciseScore] = useState(0);
  const [analysisHistory, setAnalysisHistory] = useState<any[]>([]);
  const [currentRegister, setCurrentRegister] = useState('Chest');

  const { data: exercise, isLoading } = useQuery<Exercise>({
    queryKey: ['/api/exercise', exerciseId],
    enabled: !!exerciseId,
  });

  useEffect(() => {
    if (isActive && exercise) {
      const timer = setTimeout(() => {
        if (currentRep < exercise.repetitions) {
          setCurrentRep(prev => prev + 1);
        } else {
          setIsActive(false);
          setCompletedReps(exercise.repetitions);
        }
      }, exercise.duration * 1000);

      return () => clearTimeout(timer);
    }
  }, [isActive, currentRep, exercise]);

  if (!match || isLoading) {
    return (
      <main className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#8BF9F5]"></div>
        </div>
      </main>
    );
  }

  if (!exercise) {
    return (
      <main className="container mx-auto px-4 py-8">
        <Card className="glassmorphism">
          <CardContent className="p-8 text-center">
            <h2 className="text-2xl font-bold mb-4">Exercise Not Found</h2>
            <p className="text-[#718F94]">The exercise you're looking for doesn't exist.</p>
          </CardContent>
        </Card>
      </main>
    );
  }

  const handleStart = () => {
    setIsActive(true);
    setCurrentRep(1);
    setCompletedReps(0);
    setAnalysisHistory([]);
  };

  const handleStop = () => {
    setIsActive(false);
  };

  const handleReset = () => {
    setIsActive(false);
    setCurrentRep(0);
    setCompletedReps(0);
    setExerciseScore(0);
    setAnalysisHistory([]);
  };

  // Determine register based on pitch
  const getRegisterFromPitch = (pitch: number) => {
    if (pitch < 330) return 'Chest';
    else if (pitch < 348) return 'Chest-Mix';
    else if (pitch < 440) return 'Mixed';
    else if (pitch < 492) return 'Mix-Head';
    else return 'Head';
  };

  const handleAnalysisData = (data: any) => {
    if (data && data.pitch > 0) {
      setAnalysisHistory(prev => [...prev, data]);
      setCurrentRegister(getRegisterFromPitch(data.pitch));
      
      // Calculate score based on accuracy to target
      if (exercise?.targetPitch) {
        const accuracy = 1 - Math.abs(data.pitch - exercise.targetPitch) / exercise.targetPitch;
        const stabilityScore = data.stability;
        const combinedScore = (accuracy * 0.7 + stabilityScore * 0.3) * 100;
        setExerciseScore(Math.max(0, Math.min(100, combinedScore)));
      }
    }
  };

  const progress = exercise.repetitions > 0 ? (completedReps / exercise.repetitions) * 100 : 0;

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
                <h1 className="text-2xl font-bold">{exercise.name}</h1>
                <p className="text-[#718F94] text-sm">
                  Floor {exercise.floor} • {exercise.category}
                </p>
              </div>
            </div>
            <Badge 
              className={`${
                exercise.difficulty === 'beginner' ? 'bg-[#8BF9F5]/20 text-[#8BF9F5]' :
                exercise.difficulty === 'intermediate' ? 'bg-[#FFA266]/20 text-[#FFA266]' :
                'bg-[#EF476F]/20 text-[#EF476F]'
              }`}
            >
              {exercise.difficulty}
            </Badge>
          </div>
        </CardHeader>
      </Card>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Exercise Control */}
        <div className="lg:col-span-2">
          <Card className="glassmorphism">
            <CardContent className="p-6">
              {/* Exercise Description */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-3">Instructions</h3>
                <p className="text-gray-300 leading-relaxed mb-4">{exercise.description}</p>
                
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-[#3A3A3A]/50 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-1">
                      <Target className="w-4 h-4 text-[#8BF9F5]" />
                      <span className="text-sm text-[#718F94]">Target</span>
                    </div>
                    <p className="font-semibold">
                      {exercise.targetPitch ? `${exercise.targetPitch}Hz` : 'Free Practice'}
                    </p>
                  </div>
                  
                  <div className="bg-[#3A3A3A]/50 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-1">
                      <TrendingUp className="w-4 h-4 text-[#FFA266]" />
                      <span className="text-sm text-[#718F94]">Duration</span>
                    </div>
                    <p className="font-semibold">
                      {exercise.duration}s × {exercise.repetitions} reps
                    </p>
                  </div>
                </div>
              </div>

              {/* Progress */}
              <div className="mb-6">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-[#718F94]">Progress</span>
                  <span className="text-sm font-semibold">
                    {completedReps} / {exercise.repetitions} reps
                  </span>
                </div>
                <Progress value={progress} className="h-3" />
              </div>

              {/* Current Rep Display */}
              {isActive && (
                <div className="text-center mb-6 animate-in fade-in duration-300">
                  <h2 className="text-4xl font-bold text-[#8BF9F5] mb-2">
                    Rep {currentRep}
                  </h2>
                  <p className="text-[#718F94]">Hold for {exercise.duration} seconds</p>
                </div>
              )}

              {/* Score Display */}
              {exerciseScore > 0 && (
                <div className="bg-gradient-to-r from-[#8BF9F5]/10 to-[#EF476F]/10 rounded-lg p-4 mb-6">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-[#718F94]">Current Score</span>
                    <span className="text-2xl font-bold" style={{
                      color: exerciseScore > 80 ? '#8BF9F5' : 
                             exerciseScore > 50 ? '#FFA266' : '#EF476F'
                    }}>
                      {Math.round(exerciseScore)}%
                    </span>
                  </div>
                </div>
              )}

              {/* Control Buttons */}
              <div className="flex gap-4">
                {!isActive ? (
                  <>
                    <Button
                      onClick={handleStart}
                      disabled={completedReps === exercise.repetitions && completedReps > 0}
                      className="flex-1 bg-gradient-to-r from-[#8BF9F5] to-[#EF476F] hover:from-[#8BF9F5]/90 hover:to-[#EF476F]/90"
                    >
                      <Play className="w-4 h-4 mr-2" />
                      {completedReps === 0 ? 'Start Exercise' : 'Resume'}
                    </Button>
                    {completedReps > 0 && (
                      <Button
                        onClick={handleReset}
                        variant="outline"
                      >
                        <RotateCcw className="w-4 h-4 mr-2" />
                        Reset
                      </Button>
                    )}
                  </>
                ) : (
                  <Button
                    onClick={handleStop}
                    className="flex-1 bg-[#EF476F] hover:bg-[#EF476F]/90"
                  >
                    <Pause className="w-4 h-4 mr-2" />
                    Pause
                  </Button>
                )}
              </div>

              {/* Completion Message */}
              {completedReps === exercise.repetitions && completedReps > 0 && (
                <div className="mt-6 p-4 bg-[#8BF9F5]/10 rounded-lg text-center animate-in fade-in">
                  <CheckCircle className="w-8 h-8 text-[#8BF9F5] mx-auto mb-2" />
                  <h3 className="font-semibold mb-1">Exercise Complete!</h3>
                  <p className="text-sm text-[#718F94]">
                    Great job! Your average score was {Math.round(exerciseScore)}%
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Live Analysis */}
        <div className="space-y-6">
          <LiveVocalAnalysis
            isActive={isActive}
            exerciseData={{
              targetPitch: exercise.targetPitch,
              targetNote: exercise.targetNote,
              floor: exercise.floor,
            }}
            onAnalysisData={handleAnalysisData}
          />

          {/* Anatomical Visualization */}
          <Card className="glassmorphism">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Brain className="w-5 h-5 text-[#8BF9F5]" />
                Anatomical View
              </CardTitle>
            </CardHeader>
            <CardContent>
              <VocalAnatomy 
                currentRegister={currentRegister}
                pitch={analysisHistory[analysisHistory.length - 1]?.pitch || 0}
                isActive={isActive}
              />
              <div className="mt-4 space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[#718F94]">Target Register:</span>
                  <Badge className="bg-[#FFA266]/20 text-[#FFA266]">
                    {exercise?.targetPitch ? getRegisterFromPitch(exercise.targetPitch) : 'Free'}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#718F94]">Current Register:</span>
                  <Badge className="bg-[#8BF9F5]/20 text-[#8BF9F5]">
                    {currentRegister}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Exercise Tips */}
          <Card className="glassmorphism">
            <CardHeader>
              <CardTitle className="text-lg">Tips</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-gray-300">
                <li className="flex items-start gap-2">
                  <span className="text-[#8BF9F5] mt-1">•</span>
                  <span>Keep your breathing steady and controlled</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#8BF9F5] mt-1">•</span>
                  <span>Focus on maintaining consistent pitch</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#8BF9F5] mt-1">•</span>
                  <span>Watch the stability indicator for smooth tone</span>
                </li>
                {exercise.targetPitch && (
                  <li className="flex items-start gap-2">
                    <span className="text-[#8BF9F5] mt-1">•</span>
                    <span>Try to match the target pitch as closely as possible</span>
                  </li>
                )}
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}