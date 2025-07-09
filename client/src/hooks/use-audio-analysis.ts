import { useRef, useCallback, useEffect } from 'react';
import { detectPitch, analyzeSpectrum, calculateStability } from '@/lib/audio-utils';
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
}

export function useAudioAnalysis() {
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const microphoneRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const animationFrameRef = useRef<number>();
  const synestheticEngineRef = useRef<SynestheticEngine | null>(null);

  const analyzeAudio = useCallback(async (stream: MediaStream): Promise<AudioAnalysisData | null> => {
    try {
      // Initialize audio context
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      const audioContext = audioContextRef.current;

      // Create analyser node
      analyserRef.current = audioContext.createAnalyser();
      analyserRef.current.fftSize = 4096;
      analyserRef.current.smoothingTimeConstant = 0.8;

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
        if (!analyserRef.current) return null;

        // Get frequency and time domain data
        analyserRef.current.getFloatFrequencyData(dataArray);
        analyserRef.current.getFloatTimeDomainData(timeArray);

        // Detect pitch
        const pitch = detectPitch(timeArray, audioContext.sampleRate);
        
        // Add to pitch history for stability calculation
        pitchHistory.push(pitch);
        if (pitchHistory.length > maxHistoryLength) {
          pitchHistory.shift();
        }

        // Calculate stability
        const stability = calculateStability(pitchHistory);

        // Determine vocal register based on pitch
        const register = getVocalRegister(pitch);

        // Analyze spectrum for timbre
        const spectralAnalysis = analyzeSpectrum(dataArray);

        // Calculate intensity
        const intensity = getIntensityLevel(timeArray);

        // Generate synesthetic data
        if (synestheticEngineRef.current) {
          synestheticEngineRef.current.processAudio({
            pitch,
            register,
            stability,
            intensity,
            spectralData: dataArray,
            timbre: spectralAnalysis.timbre
          });
        }

        return {
          pitch,
          register,
          stability,
          intensity,
          spectralData: dataArray,
          timbre: spectralAnalysis.timbre
        };
      };

      // Return the analyze function for continuous analysis
      return analyze();
    } catch (error) {
      console.error('Error initializing audio analysis:', error);
      return null;
    }
  }, []);

  const cleanup = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }

    if (microphoneRef.current) {
      microphoneRef.current.disconnect();
    }

    if (analyserRef.current) {
      analyserRef.current.disconnect();
    }

    if (audioContextRef.current) {
      audioContextRef.current.close();
    }

    if (synestheticEngineRef.current) {
      synestheticEngineRef.current.cleanup();
    }
  }, []);

  useEffect(() => {
    return cleanup;
  }, [cleanup]);

  return {
    analyzeAudio,
    cleanup,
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
