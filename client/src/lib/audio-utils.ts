export function detectPitch(timeData: Float32Array, sampleRate: number): number {
  // Pre-filter for human voice characteristics
  const voiceStrength = calculateVoiceStrength(timeData);
  if (voiceStrength < 0.3) {
    return 0; // Not enough voice-like characteristics
  }
  
  // Apply high-pass filter to remove low-frequency noise
  const filteredData = applyHighPassFilter(timeData, sampleRate, 85);
  
  // Autocorrelation-based pitch detection
  const bufferSize = filteredData.length;
  const autocorrelation = new Float32Array(bufferSize);
  
  // Calculate autocorrelation with window function
  for (let lag = 0; lag < bufferSize; lag++) {
    let sum = 0;
    for (let i = 0; i < bufferSize - lag; i++) {
      sum += filteredData[i] * filteredData[i + lag];
    }
    autocorrelation[lag] = sum;
  }
  
  // Find the first peak after the initial peak (human vocal range)
  let maxValue = 0;
  let maxIndex = 0;
  
  // Focus on human vocal frequency range (85Hz - 1000Hz fundamental)
  const minLag = Math.floor(sampleRate / 1000);
  const maxLag = Math.floor(sampleRate / 85);
  
  for (let i = minLag; i < maxLag && i < bufferSize; i++) {
    if (autocorrelation[i] > maxValue) {
      maxValue = autocorrelation[i];
      maxIndex = i;
    }
  }
  
  // Validate peak strength
  if (maxValue < autocorrelation[0] * 0.3) {
    return 0; // Peak not strong enough
  }
  
  // Convert lag to frequency
  const fundamentalFrequency = sampleRate / maxIndex;
  
  // Strict human vocal range validation
  if (fundamentalFrequency < 85 || fundamentalFrequency > 1000) {
    return 0; // Outside human vocal fundamental range
  }
  
  return fundamentalFrequency;
}

function calculateVoiceStrength(timeData: Float32Array): number {
  // Calculate zero-crossing rate (voice has moderate ZCR)
  let zeroCrossings = 0;
  for (let i = 1; i < timeData.length; i++) {
    if ((timeData[i] >= 0) !== (timeData[i - 1] >= 0)) {
      zeroCrossings++;
    }
  }
  const zcr = zeroCrossings / timeData.length;
  
  // Voice typically has ZCR between 0.01 and 0.3
  if (zcr < 0.01 || zcr > 0.3) {
    return 0;
  }
  
  // Calculate energy in voice-like frequency bands
  const rms = Math.sqrt(timeData.reduce((sum, x) => sum + x * x, 0) / timeData.length);
  
  // Minimum energy threshold for voice
  if (rms < 0.01) {
    return 0;
  }
  
  // Combine indicators for voice strength
  const voiceScore = Math.min(1, (1 - Math.abs(zcr - 0.1) / 0.2) * Math.min(1, rms * 50));
  return voiceScore;
}

function applyHighPassFilter(data: Float32Array, sampleRate: number, cutoff: number): Float32Array {
  // Simple high-pass filter to remove low-frequency noise
  const filtered = new Float32Array(data.length);
  const rc = 1 / (2 * Math.PI * cutoff);
  const dt = 1 / sampleRate;
  const alpha = rc / (rc + dt);
  
  filtered[0] = data[0];
  for (let i = 1; i < data.length; i++) {
    filtered[i] = alpha * (filtered[i - 1] + data[i] - data[i - 1]);
  }
  
  return filtered;
}

export function analyzeSpectrum(frequencyData: Float32Array): {
  spectralCentroid: number;
  spectralRolloff: number;
  spectralFlux: number;
  timbre: {
    brightness: number;
    roughness: number;
    warmth: number;
  };
} {
  const bufferSize = frequencyData.length;
  
  // Calculate spectral centroid (brightness measure)
  let numerator = 0;
  let denominator = 0;
  
  for (let i = 0; i < bufferSize; i++) {
    const magnitude = Math.pow(10, frequencyData[i] / 20); // Convert from dB
    numerator += i * magnitude;
    denominator += magnitude;
  }
  
  const spectralCentroid = denominator > 0 ? numerator / denominator : 0;
  
  // Calculate spectral rolloff (90% of energy)
  let totalEnergy = 0;
  for (let i = 0; i < bufferSize; i++) {
    totalEnergy += Math.pow(10, frequencyData[i] / 20);
  }
  
  let cumulativeEnergy = 0;
  let rolloffIndex = 0;
  const rolloffThreshold = 0.9 * totalEnergy;
  
  for (let i = 0; i < bufferSize; i++) {
    cumulativeEnergy += Math.pow(10, frequencyData[i] / 20);
    if (cumulativeEnergy >= rolloffThreshold) {
      rolloffIndex = i;
      break;
    }
  }
  
  const spectralRolloff = rolloffIndex / bufferSize;
  
  // Calculate spectral flux (measure of how quickly the spectrum changes)
  const spectralFlux = calculateSpectralFlux(frequencyData);
  
  // Calculate timbre characteristics
  const brightness = Math.min(1, spectralCentroid / (bufferSize * 0.5));
  const roughness = calculateRoughness(frequencyData);
  const warmth = calculateWarmth(frequencyData);
  
  return {
    spectralCentroid,
    spectralRolloff,
    spectralFlux,
    timbre: {
      brightness,
      roughness,
      warmth,
    },
  };
}

export function calculateStability(pitchHistory: number[]): number {
  if (pitchHistory.length < 2) return 0;
  
  // Calculate standard deviation of pitch values
  const mean = pitchHistory.reduce((sum, pitch) => sum + pitch, 0) / pitchHistory.length;
  const variance = pitchHistory.reduce((sum, pitch) => sum + Math.pow(pitch - mean, 2), 0) / pitchHistory.length;
  const standardDeviation = Math.sqrt(variance);
  
  // Convert to stability percentage (lower deviation = higher stability)
  const maxExpectedDeviation = 50; // Hz
  const stability = Math.max(0, 100 - (standardDeviation / maxExpectedDeviation) * 100);
  
  return Math.round(stability);
}

export function calculateFormants(timeData: Float32Array, sampleRate: number): number[] {
  // Simplified formant detection using LPC (Linear Predictive Coding)
  const order = 12;
  const formants: number[] = [];
  
  // This is a simplified implementation
  // In a real application, you'd use more sophisticated LPC analysis
  const coefficients = linearPredictiveCoding(timeData, order);
  const roots = findRoots(coefficients);
  
  // Convert roots to formant frequencies
  for (const root of roots) {
    const frequency = Math.atan2(root.imag, root.real) * sampleRate / (2 * Math.PI);
    if (frequency > 0 && frequency < sampleRate / 2) {
      formants.push(frequency);
    }
  }
  
  return formants.sort((a, b) => a - b).slice(0, 4); // Return first 4 formants
}

function calculateSpectralFlux(frequencyData: Float32Array): number {
  // This would typically compare current frame with previous frame
  // For simplicity, we'll calculate energy variance
  let flux = 0;
  const windowSize = 10;
  
  for (let i = windowSize; i < frequencyData.length - windowSize; i++) {
    let localVariance = 0;
    const localMean = frequencyData.slice(i - windowSize, i + windowSize)
      .reduce((sum, val) => sum + val, 0) / (windowSize * 2);
    
    for (let j = i - windowSize; j < i + windowSize; j++) {
      localVariance += Math.pow(frequencyData[j] - localMean, 2);
    }
    
    flux += localVariance / (windowSize * 2);
  }
  
  return flux / (frequencyData.length - windowSize * 2);
}

function calculateRoughness(frequencyData: Float32Array): number {
  // Calculate roughness based on spectral irregularity
  let roughness = 0;
  
  for (let i = 1; i < frequencyData.length - 1; i++) {
    const diff = Math.abs(frequencyData[i] - (frequencyData[i - 1] + frequencyData[i + 1]) / 2);
    roughness += diff;
  }
  
  return Math.min(1, roughness / (frequencyData.length - 2) / 10);
}

function calculateWarmth(frequencyData: Float32Array): number {
  // Warmth is typically associated with lower frequencies
  const lowFreqEnergy = frequencyData.slice(0, Math.floor(frequencyData.length * 0.3))
    .reduce((sum, val) => sum + Math.pow(10, val / 20), 0);
  
  const highFreqEnergy = frequencyData.slice(Math.floor(frequencyData.length * 0.7))
    .reduce((sum, val) => sum + Math.pow(10, val / 20), 0);
  
  const totalEnergy = lowFreqEnergy + highFreqEnergy;
  
  return totalEnergy > 0 ? lowFreqEnergy / totalEnergy : 0;
}

function linearPredictiveCoding(signal: Float32Array, order: number): Float32Array {
  // Simplified LPC implementation
  const autocorr = new Float32Array(order + 1);
  
  // Calculate autocorrelation
  for (let i = 0; i <= order; i++) {
    let sum = 0;
    for (let j = 0; j < signal.length - i; j++) {
      sum += signal[j] * signal[j + i];
    }
    autocorr[i] = sum;
  }
  
  // Levinson-Durbin algorithm
  const lpc = new Float32Array(order + 1);
  lpc[0] = 1;
  
  let error = autocorr[0];
  
  for (let i = 1; i <= order; i++) {
    let sum = 0;
    for (let j = 1; j < i; j++) {
      sum += lpc[j] * autocorr[i - j];
    }
    
    const k = -(autocorr[i] + sum) / error;
    lpc[i] = k;
    
    for (let j = 1; j < i; j++) {
      lpc[j] += k * lpc[i - j];
    }
    
    error *= (1 - k * k);
  }
  
  return lpc;
}

function findRoots(coefficients: Float32Array): Array<{ real: number; imag: number }> {
  // Simplified root finding - in practice, you'd use more sophisticated algorithms
  const roots: Array<{ real: number; imag: number }> = [];
  
  // For demonstration, return mock roots
  // Real implementation would use polynomial root finding algorithms
  for (let i = 0; i < coefficients.length - 1; i++) {
    const angle = (2 * Math.PI * i) / coefficients.length;
    roots.push({
      real: Math.cos(angle),
      imag: Math.sin(angle),
    });
  }
  
  return roots;
}

export function noteFromFrequency(frequency: number): string {
  const noteNames = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const a4 = 440;
  const c0 = a4 * Math.pow(2, -4.75);
  
  if (frequency <= 0) return '';
  
  const h = Math.round(12 * Math.log2(frequency / c0));
  const octave = Math.floor(h / 12);
  const n = h % 12;
  
  return noteNames[n] + octave;
}

export function frequencyFromNote(note: string): number {
  const noteNames = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const a4 = 440;
  const c0 = a4 * Math.pow(2, -4.75);
  
  const match = note.match(/([A-G]#?)(\d+)/);
  if (!match) return 0;
  
  const noteName = match[1];
  const octave = parseInt(match[2]);
  
  const noteIndex = noteNames.indexOf(noteName);
  if (noteIndex === -1) return 0;
  
  const h = octave * 12 + noteIndex;
  return c0 * Math.pow(2, h / 12);
}

// Nick Cooper's Vocal Elevator Method Implementation
export function getVocalElevatorData(pitch: number, stability: number, spectralData: Float32Array) {
  let register = 'Mixed';
  let vocalWeight = 150;
  let resonanceLocation = 'sinus';
  let colorHex = '#FFA500';
  let elevatorFloor = 2;

  // Chest Voice: C3-E4 (130-330 Hz) - 300 lbs - Red
  if (pitch >= 130 && pitch <= 330) {
    register = 'Chest';
    vocalWeight = 300;
    resonanceLocation = 'mouth';
    colorHex = '#FF0000';
    elevatorFloor = 1;
  }
  // Mixed Voice: F4-A4 (349-440 Hz) - 150 lbs - Orange-Gold
  else if (pitch >= 349 && pitch <= 440) {
    register = 'Mixed';
    vocalWeight = 150;
    resonanceLocation = 'sinus';
    colorHex = '#FFA500';
    elevatorFloor = 2;
  }
  // Head Voice: B4-D5+ (493-700+ Hz) - 75 lbs - Violet-Purple
  else if (pitch >= 493) {
    register = 'Head';
    vocalWeight = 75;
    resonanceLocation = 'head';
    colorHex = '#8A2BE2';
    elevatorFloor = 3;
  }
  // Transition zones with blended colors
  else if (pitch >= 331 && pitch <= 348) {
    register = 'Chest-Mix';
    vocalWeight = 225;
    resonanceLocation = 'mouth-sinus';
    colorHex = '#FF4500';
    elevatorFloor = 1.5;
  }
  else if (pitch >= 441 && pitch <= 492) {
    register = 'Mix-Head';
    vocalWeight = 112;
    resonanceLocation = 'sinus-head';
    colorHex = '#DA70D6';
    elevatorFloor = 2.5;
  }

  // Determine transition quality
  const spectralRoughness = calculateRoughness(spectralData);
  let transitionQuality: 'smooth' | 'strained' | 'break' = 'smooth';
  
  if (stability < 60) {
    transitionQuality = 'break';
  } else if (stability < 80 || spectralRoughness > 0.7) {
    transitionQuality = 'strained';
  }

  // RPM Zone calculation
  let rpmZone: 'low' | 'optimal' | 'redline' = 'optimal';
  
  if (transitionQuality === 'break' || spectralRoughness > 0.8) {
    rpmZone = 'redline';
  } else if (stability < 70) {
    rpmZone = 'low';
  }

  return {
    register,
    vocalWeight,
    resonanceLocation,
    colorHex,
    transitionQuality,
    elevatorFloor,
    rpmZone
  };
}

// Enhanced vocal strain detection for Nick Cooper's method
export function detectVocalStrain(spectralData: Float32Array, pitch: number, stability: number): {
  strainLevel: number;
  feedback: string;
  recommendation: string;
} {
  const roughness = calculateRoughness(spectralData);
  const brightness = calculateBrightness(spectralData);
  
  let strainLevel = 0;
  let feedback = "You're in balance";
  let recommendation = "Keep flowing";

  if (roughness > 0.7) strainLevel += 30;
  if (stability < 60) strainLevel += 40;
  if (brightness > 0.8) strainLevel += 20;
  if (pitch > 600 && roughness > 0.5) strainLevel += 20;

  if (strainLevel > 70) {
    feedback = "Too much weight upstairs";
    recommendation = "Let go of the weight";
  } else if (strainLevel > 40) {
    feedback = "Finding your balance";
    recommendation = "Center yourself";
  } else if (strainLevel < 20) {
    feedback = "Beautiful flow";
    recommendation = "Float higher";
  }

  return {
    strainLevel: Math.min(strainLevel, 100),
    feedback,
    recommendation
  };
}

function calculateBrightness(spectralData: Float32Array): number {
  let totalEnergy = 0;
  let highFreqEnergy = 0;
  const cutoffIndex = Math.floor(spectralData.length * 0.7);
  
  for (let i = 0; i < spectralData.length; i++) {
    const magnitude = Math.pow(10, spectralData[i] / 20);
    totalEnergy += magnitude;
    
    if (i > cutoffIndex) {
      highFreqEnergy += magnitude;
    }
  }
  
  return totalEnergy > 0 ? highFreqEnergy / totalEnergy : 0;
}

export function getIntensityLevel(timeData: Float32Array): string {
  // Calculate RMS (Root Mean Square) for intensity
  let sum = 0;
  for (let i = 0; i < timeData.length; i++) {
    sum += timeData[i] * timeData[i];
  }
  const rms = Math.sqrt(sum / timeData.length);
  
  // Convert to intensity levels
  if (rms > 0.1) return 'High';
  if (rms > 0.05) return 'Medium';
  return 'Low';
}
