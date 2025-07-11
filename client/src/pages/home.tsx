import { useState } from "react";
import { Play, Pause, Mic, MicOff, BarChart3, TrendingUp, Award, Users, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import type { User, FloorProgress } from "@shared/schema";

export default function Home() {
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

  const handleRecordingToggle = () => {
    setIsRecording(!isRecording);
  };

  const floorNames = ['Vocal Fry', 'Chest Voice', 'Mixed Voice', 'Head Voice', 'Whistle'];
  const currentFloor = user?.currentFloor || 3;

  return (
    <div className="mobile-container space-y-6">
      {/* Welcome Section */}
      <div className="ios-card p-6 text-center">
        <div className="flex items-center justify-center mb-4">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
            <Mic className="w-8 h-8 text-white" />
          </div>
        </div>
        <h1 className="sf-pro-display ios-title text-white mb-2">
          Welcome back, {user?.username || 'Vocalist'}!
        </h1>
        <p className="ios-body text-gray-400 mb-6">
          Ready to elevate your voice? You're currently on Floor {currentFloor} - {floorNames[currentFloor - 1]}
        </p>
        
        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="ios-glass-dark p-4 rounded-xl">
            <div className="text-2xl font-bold text-blue-500">{user?.totalScore || 0}</div>
            <div className="text-sm text-gray-400">Total Score</div>
          </div>
          <div className="ios-glass-dark p-4 rounded-xl">
            <div className="text-2xl font-bold text-purple-500">{user?.currentFloor || 3}</div>
            <div className="text-sm text-gray-400">Current Floor</div>
          </div>
          <div className="ios-glass-dark p-4 rounded-xl">
            <div className="text-2xl font-bold text-green-500">{Math.floor((user?.practiceTimeMinutes || 0) / 60)}h</div>
            <div className="text-sm text-gray-400">Practice Time</div>
          </div>
        </div>
      </div>

      {/* Vocal Visualizer */}
      <div className="ios-card p-6">
        <h2 className="sf-pro-display ios-subtitle text-white mb-4">Live Voice Analysis</h2>
        
        {/* Visualizer Area */}
        <div className="vocal-visualizer h-48 mb-6 flex items-center justify-center relative overflow-hidden">
          {isRecording ? (
            <div className="w-full h-full flex items-center justify-center">
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center animate-pulse">
                <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center">
                  <Mic className="w-8 h-8 text-white" />
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-gray-800 flex items-center justify-center mb-4 mx-auto">
                <MicOff className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-400 ios-body">Tap to start recording</p>
            </div>
          )}
        </div>

        {/* Recording Controls */}
        <div className="flex justify-center space-x-4 mb-6">
          <Button
            onClick={handleRecordingToggle}
            className={`ios-button w-16 h-16 rounded-full flex items-center justify-center ${
              isRecording 
                ? 'bg-red-500 hover:bg-red-600' 
                : 'ios-button-primary'
            }`}
          >
            {isRecording ? (
              <Pause className="w-8 h-8 text-white" />
            ) : (
              <Play className="w-8 h-8 text-white ml-1" />
            )}
          </Button>
        </div>

        {/* Voice Metrics */}
        {isRecording && (
          <div className="ios-bounce">
            <div className="grid grid-cols-2 gap-4">
              <div className="ios-glass-dark p-4 rounded-xl">
                <div className="text-lg font-semibold text-white">{Math.round(currentPitch)} Hz</div>
                <div className="text-sm text-gray-400">Pitch</div>
              </div>
              <div className="ios-glass-dark p-4 rounded-xl">
                <div className="text-lg font-semibold text-white">{Math.round(pitchStability)}%</div>
                <div className="text-sm text-gray-400">Stability</div>
              </div>
              <div className="ios-glass-dark p-4 rounded-xl">
                <div className="text-lg font-semibold text-white">{currentRegister}</div>
                <div className="text-sm text-gray-400">Register</div>
              </div>
              <div className="ios-glass-dark p-4 rounded-xl">
                <div className="text-lg font-semibold text-white">{intensityLevel}</div>
                <div className="text-sm text-gray-400">Intensity</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Floor Progress */}
      <div className="ios-card p-6">
        <h2 className="sf-pro-display ios-subtitle text-white mb-4">Elevator Progress</h2>
        <div className="space-y-3">
          {floors?.slice(0, 5).map((floor, index) => (
            <div key={floor.id} className="flex items-center space-x-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                floor.unlocked 
                  ? 'bg-gradient-to-br from-blue-500 to-purple-600' 
                  : 'bg-gray-800'
              }`}>
                <span className="text-white font-bold">{floor.floor}</span>
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-white font-medium">{floorNames[floor.floor - 1]}</span>
                  <span className="text-sm text-gray-400">
                    {floor.exercisesCompleted}/{floor.totalExercises}
                  </span>
                </div>
                <div className="ios-progress">
                  <div 
                    className="ios-progress-fill" 
                    style={{ width: `${(floor.exercisesCompleted / floor.totalExercises) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mobile-grid">
        <div className="ios-card p-6 text-center">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center mb-4 mx-auto">
            <BookOpen className="w-6 h-6 text-white" />
          </div>
          <h3 className="sf-pro-display font-semibold text-white mb-2">Courses</h3>
          <p className="text-sm text-gray-400 mb-4">Explore structured lessons</p>
          <Button className="ios-button ios-button-secondary w-full">
            Browse Courses
          </Button>
        </div>

        <div className="ios-card p-6 text-center">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center mb-4 mx-auto">
            <BarChart3 className="w-6 h-6 text-white" />
          </div>
          <h3 className="sf-pro-display font-semibold text-white mb-2">Analytics</h3>
          <p className="text-sm text-gray-400 mb-4">Track your progress</p>
          <Button className="ios-button ios-button-secondary w-full">
            View Stats
          </Button>
        </div>
      </div>

      {/* Recent Achievement */}
      <div className="ios-card p-6">
        <h2 className="sf-pro-display ios-subtitle text-white mb-4">Latest Achievement</h2>
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-yellow-500 to-orange-600 flex items-center justify-center">
            <Award className="w-8 h-8 text-white" />
          </div>
          <div className="flex-1">
            <h3 className="text-white font-semibold mb-1">Floor Master</h3>
            <p className="text-sm text-gray-400">Completed all exercises on Floor 2</p>
          </div>
          <Button className="ios-button ios-button-secondary px-4 py-2">
            Share
          </Button>
        </div>
      </div>
    </div>
  );
}
