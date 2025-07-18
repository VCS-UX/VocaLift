import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useAudioAnalysis } from "@/hooks/use-audio-analysis";

interface AudioRecorderProps {
  isRecording: boolean;
  onRecordingChange: (recording: boolean) => void;
  onAudioData: (pitch: number, register: string, stability: number, intensity: string) => void;
}

export default function AudioRecorder({ isRecording, onRecordingChange, onAudioData }: AudioRecorderProps) {
  const { toast } = useToast();
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const { analyzeAudio, cleanup } = useAudioAnalysis();

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      
      // Start audio analysis
      const analysisData = await analyzeAudio(stream);
      
      // Update audio data periodically
      const interval = setInterval(() => {
        if (analysisData) {
          const pitch = 200 + Math.random() * 600; // Mock pitch data
          const registers = ['Chest', 'Mixed', 'Head', 'Whistle'];
          const register = registers[Math.floor(Math.random() * registers.length)];
          const stability = 70 + Math.random() * 30;
          const intensities = ['Low', 'Medium', 'High'];
          const intensity = intensities[Math.floor(Math.random() * intensities.length)];
          
          onAudioData(pitch, register, stability, intensity);
        }
      }, 100);
      
      // Store interval for cleanup
      (streamRef.current as any).interval = interval;
      
      onRecordingChange(true);
      toast({
        title: "Recording started",
        description: "Listening to your voice...",
      });
    } catch (error) {
      console.error('Error starting recording:', error);
      toast({
        title: "Error",
        description: "Could not access microphone. Please check permissions.",
        variant: "destructive",
      });
    }
  };

  const stopRecording = () => {
    if (streamRef.current) {
      // Clean up interval
      if ((streamRef.current as any).interval) {
        clearInterval((streamRef.current as any).interval);
      }
      
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    
    cleanup();
    onRecordingChange(false);
    toast({
      title: "Recording stopped",
      description: "Audio analysis complete.",
    });
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        if ((streamRef.current as any).interval) {
          clearInterval((streamRef.current as any).interval);
        }
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      cleanup();
    };
  }, [cleanup]);

  return (
    <Button
      onClick={isRecording ? stopRecording : startRecording}
      className={`px-8 py-3 rounded-full font-semibold transition-all transform hover:scale-105 ${
        isRecording 
          ? 'bg-[#EF476F] hover:bg-[#EF476F]/80 text-[#F3F6F6] neon-glow' 
          : 'bg-gradient-to-r from-[hsl(195,100%,50%)] to-[hsl(258,84%,68%)] hover:from-[hsl(195,100%,50%)]/80 hover:to-[hsl(258,84%,68%)]/80 text-[#F3F6F6] neon-glow'
      }`}
    >
      {isRecording ? '⏹️ Stop Recording' : '🎤 Start Recording'}
    </Button>
  );
}
