import { useState } from "react";
import AudioVisualizer from "@/components/audio/audio-visualizer";
import AudioRecorder from "@/components/audio/audio-recorder";
import ElevatorFloors from "@/components/elevator/elevator-floors";
import FloorDetails from "@/components/elevator/floor-details";
import VideoComparison from "@/components/video/video-comparison";
import CourseGrid from "@/components/courses/course-grid";
import AchievementShare from "@/components/social/achievement-share";
import Leaderboard from "@/components/social/leaderboard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import type { User, FloorProgress } from "@shared/schema";

export default function Home() {
  const [selectedFloor, setSelectedFloor] = useState(3);
  const [isRecording, setIsRecording] = useState(false);
  const [currentPitch, setCurrentPitch] = useState(440);
  const [currentRegister, setCurrentRegister] = useState("Mixed");
  const [pitchStability, setPitchStability] = useState(87);
  const [intensityLevel, setIntensityLevel] = useState("High");

  const { data: user } = useQuery<User>({
    queryKey: ['/api/user', 1],
  });

  const { data: floors } = useQuery<FloorProgress[]>({
    queryKey: ['/api/floors', 1],
  });

  const { data: courses } = useQuery({
    queryKey: ['/api/courses'],
  });

  const { data: leaderboard } = useQuery({
    queryKey: ['/api/leaderboard'],
  });

  const handleFloorSelect = (floor: number) => {
    setSelectedFloor(floor);
  };

  const handleAudioData = (pitch: number, register: string, stability: number, intensity: string) => {
    setCurrentPitch(pitch);
    setCurrentRegister(register);
    setPitchStability(stability);
    setIntensityLevel(intensity);
  };

  return (
    <main className="container mx-auto px-4 py-8">
      {/* Live Vocal Analysis Section */}
      <section className="mb-12">
        <Card className="glassmorphism neon-glow">
          <CardHeader className="text-center">
            <CardTitle className="text-4xl font-bold mb-4 bg-gradient-to-r from-[hsl(195,100%,50%)] to-[hsl(258,84%,68%)] bg-clip-text text-transparent">
              Live Vocal Analysis
            </CardTitle>
            <p className="text-gray-300 max-w-2xl mx-auto">
              Experience your voice through synesthetic visuals. Watch as your vocals transform into vibrant colors, shapes, and particles that reflect your pitch, tone, and emotional intensity.
            </p>
          </CardHeader>
          <CardContent>
            {/* Audio Input Controls */}
            <div className="flex flex-col md:flex-row items-center justify-center space-y-4 md:space-y-0 md:space-x-6 mb-8">
              <AudioRecorder 
                isRecording={isRecording}
                onRecordingChange={setIsRecording}
                onAudioData={handleAudioData}
              />
              <Button 
                variant="outline" 
                className="glassmorphism hover:bg-white/10 text-white px-8 py-3 rounded-full font-semibold transition-all"
              >
                📁 Import Audio
              </Button>
              <div className="flex items-center space-x-2 text-sm text-gray-400">
                <span className="w-2 h-2 bg-[hsl(152,100%,50%)] rounded-full animate-pulse"></span>
                <span>Real-time Processing Active</span>
              </div>
            </div>

            {/* Synesthetic Visualizer */}
            <AudioVisualizer isRecording={isRecording} pitch={currentPitch} />

            {/* Real-time Metrics */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
              <div className="glassmorphism p-4 rounded-lg text-center">
                <div className="text-2xl font-bold text-[hsl(195,100%,50%)] mono">{Math.round(currentPitch)}</div>
                <div className="text-sm text-gray-400">Pitch (Hz)</div>
              </div>
              <div className="glassmorphism p-4 rounded-lg text-center">
                <div className="text-2xl font-bold text-[hsl(258,84%,68%)] mono">{currentRegister}</div>
                <div className="text-sm text-gray-400">Register</div>
              </div>
              <div className="glassmorphism p-4 rounded-lg text-center">
                <div className="text-2xl font-bold text-[hsl(152,100%,50%)] mono">{Math.round(pitchStability)}%</div>
                <div className="text-sm text-gray-400">Stability</div>
              </div>
              <div className="glassmorphism p-4 rounded-lg text-center">
                <div className="text-2xl font-bold text-[hsl(320,100%,50%)] mono">{intensityLevel}</div>
                <div className="text-sm text-gray-400">Intensity</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Elevator Theory Progression */}
      <section className="mb-12">
        <Card className="glassmorphism">
          <CardHeader>
            <CardTitle className="text-3xl font-bold text-center mb-8 bg-gradient-to-r from-[hsl(195,100%,50%)] to-[hsl(258,84%,68%)] bg-clip-text text-transparent">
              Vocal Elevator
            </CardTitle>
            <p className="text-center text-gray-300 mb-8 max-w-2xl mx-auto">
              Ascend through vocal registers with Nick Cooper's proprietary Elevator Theory. Each floor unlocks new techniques and challenges.
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-8">
              <ElevatorFloors 
                floors={floors || []}
                selectedFloor={selectedFloor}
                onFloorSelect={handleFloorSelect}
                currentFloor={user?.currentFloor || 3}
              />
              <FloorDetails 
                floor={selectedFloor}
                floors={floors || []}
              />
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Video Comparison Mode */}
      <section className="mb-12">
        <Card className="glassmorphism">
          <CardHeader>
            <CardTitle className="text-3xl font-bold text-center mb-8 bg-gradient-to-r from-[hsl(195,100%,50%)] to-[hsl(258,84%,68%)] bg-clip-text text-transparent">
              Video Comparison Studio
            </CardTitle>
          </CardHeader>
          <CardContent>
            <VideoComparison />
          </CardContent>
        </Card>
      </section>

      {/* Course Catalog */}
      <section className="mb-12">
        <Card className="glassmorphism">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-3xl font-bold bg-gradient-to-r from-[hsl(195,100%,50%)] to-[hsl(258,84%,68%)] bg-clip-text text-transparent">
                Nick Cooper's Courses
              </CardTitle>
              <Button 
                variant="outline" 
                className="glassmorphism hover:bg-white/10 px-6 py-2 rounded-lg text-sm transition-all"
              >
                View All
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <CourseGrid courses={courses || []} userFloor={user?.currentFloor || 3} />
          </CardContent>
        </Card>
      </section>

      {/* Social Sharing */}
      <section className="mb-12">
        <Card className="glassmorphism">
          <CardHeader>
            <CardTitle className="text-3xl font-bold text-center mb-8 bg-gradient-to-r from-[hsl(195,100%,50%)] to-[hsl(258,84%,68%)] bg-clip-text text-transparent">
              Share Your Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-8">
              <AchievementShare />
              <Leaderboard leaderboard={leaderboard || []} />
            </div>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}
