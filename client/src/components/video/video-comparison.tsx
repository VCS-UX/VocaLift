import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Play, Pause, Upload } from "lucide-react";
import PitchOverlay from "./pitch-overlay";

export default function VideoComparison() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration] = useState(225); // 3:45 in seconds
  const [isRecording, setIsRecording] = useState(false);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleImportVideo = () => {
    // Mock video import
    console.log('Importing video...');
  };

  const handleStartRecording = () => {
    setIsRecording(!isRecording);
  };

  return (
    <div className="grid lg:grid-cols-2 gap-8">
      {/* Reference Video */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold">Reference Performance</h3>
          <Button 
            variant="outline" 
            className="glassmorphism hover:bg-[#F3F6F6]/10 px-4 py-2 rounded-lg text-sm transition-all"
            onClick={handleImportVideo}
          >
            <Upload className="w-4 h-4 mr-2" />
            Import Video
          </Button>
        </div>
        <Card className="relative bg-[hsl(0,0%,10.2%)] rounded-xl overflow-hidden aspect-video">
          <div className="absolute inset-0 bg-gradient-to-br from-[hsl(195,100%,50%)]/10 to-[hsl(258,84%,68%)]/10 flex items-center justify-center">
            <div className="text-center">
              <div className="synesthetic-wave w-24 h-24 rounded-full mx-auto mb-4 flex items-center justify-center">
                <div className="w-12 h-12 bg-[#F3F6F6]/20 rounded-full flex items-center justify-center">
                  <Play className="w-6 h-6 text-[#F3F6F6]" />
                </div>
              </div>
              <p className="text-[#718F94]">Professional Performance</p>
            </div>
          </div>
          
          <PitchOverlay isActive={isPlaying} type="reference" />
          
          {/* Video Controls */}
          <div className="absolute bottom-4 left-4 right-4 glassmorphism rounded-lg p-3">
            <div className="flex items-center space-x-4">
              <Button 
                size="icon" 
                variant="ghost" 
                className="text-[#F3F6F6] hover:text-[hsl(195,100%,50%)]"
                onClick={handlePlayPause}
              >
                {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
              </Button>
              <div className="flex-1 bg-gray-700 rounded-full h-2 cursor-pointer">
                <div 
                  className="bg-[hsl(195,100%,50%)] h-2 rounded-full transition-all" 
                  style={{ width: `${(currentTime / duration) * 100}%` }}
                />
              </div>
              <span className="text-sm mono text-gray-300">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>
          </div>
        </Card>
      </div>
      
      {/* Live Input */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold">Your Performance</h3>
          <div className="flex items-center space-x-2">
            <div className={`w-2 h-2 rounded-full ${isRecording ? 'bg-[#EF476F] animate-pulse' : 'bg-[#3A3A3A]'}`}></div>
            <span className="text-sm text-[#718F94]">{isRecording ? 'Recording' : 'Stopped'}</span>
          </div>
        </div>
        <Card className="relative bg-[hsl(0,0%,10.2%)] rounded-xl overflow-hidden aspect-video">
          <div className="w-full h-full flex items-center justify-center">
            <div className="text-center">
              <div className="synesthetic-wave w-24 h-24 rounded-full mx-auto mb-4 flex items-center justify-center">
                <div className="w-12 h-12 bg-[#F3F6F6]/20 rounded-full animate-pulse"></div>
              </div>
              <p className="text-[#718F94]">
                {isRecording ? 'Listening to your voice...' : 'Click to start recording'}
              </p>
              <Button 
                className="mt-4 bg-gradient-to-r from-[hsl(195,100%,50%)] to-[hsl(258,84%,68%)] hover:from-[hsl(195,100%,50%)]/80 hover:to-[hsl(258,84%,68%)]/80"
                onClick={handleStartRecording}
              >
                {isRecording ? 'Stop Recording' : 'Start Recording'}
              </Button>
            </div>
          </div>
          
          <PitchOverlay isActive={isRecording} type="live" />
        </Card>
      </div>
      
      {/* Comparison Metrics */}
      <div className="lg:col-span-2">
        <Card className="glassmorphism">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Real-time Comparison</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-[hsl(152,100%,50%)] mono">92%</div>
                <div className="text-sm text-[#718F94]">Pitch Accuracy</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-[hsl(195,100%,50%)] mono">87%</div>
                <div className="text-sm text-[#718F94]">Timing Sync</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-[hsl(258,84%,68%)] mono">78%</div>
                <div className="text-sm text-[#718F94]">Tone Match</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-[hsl(320,100%,50%)] mono">85%</div>
                <div className="text-sm text-[#718F94]">Overall Score</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
