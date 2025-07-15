import { useRef, useCallback, useEffect, useState } from 'react';
import { detectPitch, analyzeSpectrum, calculateStability, getVocalElevatorData, detectVocalStrain, getIntensityLevel } from '@/lib/audio-utils';
import { SynestheticEngine } from '@/lib/synesthetic-engine';

interface AudioAnalysisData {
  pitch: number;
  register: string;
  stability: number;
  intensity: string;
  spectralData: Float32Array;
  timbre: {
    brightness: number;
    roughness: number;
    warmth: number;
  };
  // Nick Cooper's Vocal Elevator Method properties
  vocalWeight: number; // 75-300 lbs based on register
  resonanceLocation: string; // 'mouth', 'sinus', 'head'
  colorHex: string; // Quantum color mapping
  transitionQuality: 'smooth' | 'strained' | 'break'; // Vocal transition quality
  elevatorFloor: number; // 1-3 (Chest, Mix, Head)
  rpmZone: 'low' | 'optimal' | 'redline'; // Based on strain detection
}

export function useAudioAnalysis() {
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const microphoneRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const animationFrameRef = useRef<number>();
  const synestheticEngineRef = useRef<SynestheticEngine | null>(null);
  const [audioData, setAudioData] = useState<AudioAnalysisData | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startAnalysis = useCallback(async () => {
    try {
      setError(null);
      
      // Prevent starting if already analyzing
      if (isAnalyzing || audioContextRef.current) {
        return;
      }
      
      // Request microphone permission with voice-optimized settings
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: { 
          echoCancellation: true,  // Enable to reduce echo
          noiseSuppression: true,  // Enable to reduce background noise
          autoGainControl: true,   // Enable to normalize voice levels
          sampleRate: 44100,       // High quality sample rate
          channelCount: 1          // Mono for voice analysis
        } 
      });

      // Initialize audio context
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      const audioContext = audioContextRef.current;

      // Create analyser node with less sensitivity
      analyserRef.current = audioContext.createAnalyser();
      analyserRef.current.fftSize = 2048;
      analyserRef.current.smoothingTimeConstant = 0.9;

      // Connect microphone
      microphoneRef.current = audioContext.createMediaStreamSource(stream);
      microphoneRef.current.connect(analyserRef.current);

      // Initialize synesthetic engine
      synestheticEngineRef.current = new SynestheticEngine();

      // Start analysis loop
      const bufferLength = analyserRef.current.frequencyBinCount;
      const dataArray = new Float32Array(bufferLength);
      const timeArray = new Float32Array(bufferLength);

      let pitchHistory: number[] = [];
      const maxHistoryLength = 30;

      const analyze = () => {
        if (!analyserRef.current) return;

        // Get frequency and time domain data
        analyserRef.current.getFloatFrequencyData(dataArray);
        analyserRef.current.getFloatTimeDomainData(timeArray);

        // Detect pitch with voice filtering
        const pitch = detectPitch(timeArray, audioContext.sampleRate);
        
        // Only process if we have a valid human voice pitch
        if (pitch > 0) {
          pitchHistory.push(pitch);
          if (pitchHistory.length > maxHistoryLength) {
            pitchHistory.shift();
          }
        } else {
          // If no voice detected, gradually reduce pitch history
          if (pitchHistory.length > 0) {
            pitchHistory.shift();
          }
        }

        // Only proceed with analysis if we have enough voice samples
        if (pitchHistory.length < 3) {
          animationFrameRef.current = requestAnimationFrame(analyze);
          return;
        }

        // Calculate stability from recent voice samples
        const stability = calculateStability(pitchHistory);
        const currentPitch = pitchHistory[pitchHistory.length - 1] || 0;

        // Get Nick Cooper's vocal elevator data
        const elevatorData = getVocalElevatorData(currentPitch, stability, dataArray);

        // Analyze spectrum for timbre
        const spectralAnalysis = analyzeSpectrum(dataArray);

        // Detect vocal strain using Nick Cooper's method
        const strainAnalysis = detectVocalStrain(dataArray, currentPitch, stability);

        // Calculate intensity
        const intensity = getIntensityLevel(timeArray);

        // Create complete audio analysis data
        const analysisData: AudioAnalysisData = {
          pitch: currentPitch,
          register: elevatorData.register,
          stability,
          intensity,
          spectralData: dataArray,
          timbre: spectralAnalysis.timbre,
          // Nick Cooper's Vocal Elevator Method data
          vocalWeight: elevatorData.vocalWeight,
          resonanceLocation: elevatorData.resonanceLocation,
          colorHex: elevatorData.colorHex,
          transitionQuality: elevatorData.transitionQuality,
          elevatorFloor: elevatorData.elevatorFloor,
          rpmZone: elevatorData.rpmZone
        };

        // Update state with new analysis data
        setAudioData(analysisData);

        // Continue analysis loop
        animationFrameRef.current = requestAnimationFrame(analyze);
      };

      // Start the analysis loop
      setIsAnalyzing(true);
      analyze();

    } catch (error) {
      console.error('Error initializing audio analysis:', error);
      setError(error instanceof Error ? error.message : 'Unknown error occurred');
      setIsAnalyzing(false);
    }
  }, []);

  const stopAnalysis = useCallback(() => {
    setIsAnalyzing(false);
    
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = undefined;
    }

    if (microphoneRef.current) {
      microphoneRef.current.disconnect();
      microphoneRef.current = null;
    }

    if (analyserRef.current) {
      analyserRef.current.disconnect();
      analyserRef.current = null;
    }

    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
  }, []);

  const cleanup = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = undefined;
    }

    if (microphoneRef.current) {
      microphoneRef.current.disconnect();
      microphoneRef.current = null;
    }

    if (analyserRef.current) {
      analyserRef.current.disconnect();
      analyserRef.current = null;
    }

    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }

    if (synestheticEngineRef.current) {
      synestheticEngineRef.current.cleanup();
      synestheticEngineRef.current = null;
    }
  }, []);

  useEffect(() => {
    return cleanup;
  }, [cleanup]);

  return {
    audioData,
    isAnalyzing,
    startAnalysis,
    stopAnalysis,
    error,
    getSynestheticData: () => synestheticEngineRef.current?.getCurrentVisualization(),
  };
}

function getVocalRegister(pitch: number): string {
  if (pitch < 150) return 'Vocal Fry';
  if (pitch < 350) return 'Chest';
  if (pitch < 700) return 'Mixed';
  if (pitch < 1200) return 'Head';
  return 'Whistle';
}

function getIntensityLevel(timeData: Float32Array): string {
  // Calculate RMS (Root Mean Square) for volume
  let sum = 0;
  for (let i = 0; i < timeData.length; i++) {
    sum += timeData[i] * timeData[i];
  }
  const rms = Math.sqrt(sum / timeData.length);
  
  if (rms < 0.01) return 'Low';
  if (rms < 0.05) return 'Medium';
  return 'High';
}
