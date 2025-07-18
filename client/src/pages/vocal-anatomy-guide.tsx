import { useState } from "react";
import { ArrowLeft, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { VocalAnatomy } from "@/components/vocal-anatomy";
import { Card } from "@/components/ui/card";

export default function VocalAnatomyGuide() {
  const [, setLocation] = useLocation();
  const [selectedRegister, setSelectedRegister] = useState('Chest');
  const [showPassaggio, setShowPassaggio] = useState(false);

  const registers = [
    {
      name: 'Chest',
      range: 'C3-E4 (130-330 Hz)',
      placement: 'Chest Cavity',
      color: '#FF0000',
      description: 'The foundation of your voice. Resonates strongly in the chest cavity, creating rich, warm tones.',
      technique: 'Feel the vibrations in your chest. Place your hand on your sternum while singing.',
      passaggio: 'E4-F4 transition to Mixed Voice'
    },
    {
      name: 'Chest-Mix',
      range: 'E4-F4 (331-348 Hz)',
      placement: 'Rising from chest',
      color: '#FF4500',
      description: 'The first passaggio - where many singers experience their first "break".',
      technique: 'Lighten the weight gradually. Think of lifting the sound without pushing.',
      passaggio: 'Critical transition zone'
    },
    {
      name: 'Mixed',
      range: 'F4-A4 (349-440 Hz)',
      placement: 'Nostrils to Pineal Gland',
      color: '#FFA500',
      description: 'The bridge between chest and head. Resonates from the nostrils up to the pineal gland.',
      technique: 'Focus on nasal resonance. Feel the buzz in your nose and sinuses.',
      passaggio: 'A4-B4 transition to Head Voice'
    },
    {
      name: 'Mix-Head',
      range: 'A4-B4 (441-492 Hz)',
      placement: 'Moving upward',
      color: '#DA70D6',
      description: 'The second passaggio - transition to pure head voice.',
      technique: 'Release all weight. Allow the voice to float upward naturally.',
      passaggio: 'Critical transition zone'
    },
    {
      name: 'Head',
      range: 'B4-D5+ (493-700+ Hz)',
      placement: 'Pineal Gland to Back of Head',
      color: '#8A2BE2',
      description: 'Pure head voice. Resonates from the pineal gland to the back of the head.',
      technique: 'Think of the sound spinning above and behind your head. Light and free.',
      passaggio: 'Open upward to whistle register'
    }
  ];

  const passaggioTips = [
    "Passaggio means 'passage' in Italian - it's where your voice transitions between registers",
    "These are not breaks to fear, but bridges to master",
    "The key is gradual weight reduction as you ascend",
    "Think of an elevator smoothly moving between floors, not jumping",
    "Practice slow glissandos through these zones to build strength",
    "Never force through a passaggio - let it happen naturally"
  ];

  return (
    <div className="mobile-container space-y-6">
      {/* Header */}
      <div className="ios-card p-6">
        <div className="flex items-center justify-between mb-4">
          <Button
            onClick={() => setLocation('/')}
            className="ios-button ios-button-secondary"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <h1 className="sf-pro-display ios-title text-[#F3F6F6]">
            Anatomical Voice Map
          </h1>
        </div>
        <p className="ios-body text-[#718F94]">
          Understanding where your voice resonates in your body
        </p>
      </div>

      {/* Interactive Anatomy */}
      <div className="ios-card p-6">
        <div className="mb-4">
          <VocalAnatomy 
            currentRegister={selectedRegister}
            pitch={parseInt(registers.find(r => r.name === selectedRegister)?.range.match(/\d+/)?.[0] || '330')}
            isActive={true}
          />
        </div>

        {/* Register Selector */}
        <div className="space-y-2 mb-4">
          <h3 className="sf-pro-display font-semibold text-[#F3F6F6]">Select Register:</h3>
          <div className="grid grid-cols-5 gap-2">
            {registers.map((register) => (
              <button
                key={register.name}
                onClick={() => setSelectedRegister(register.name)}
                className={`p-2 rounded-lg text-xs font-medium transition-all ${
                  selectedRegister === register.name
                    ? 'bg-[#F3F6F6]/20 text-[#F3F6F6]'
                    : 'bg-[#F3F6F6]/5 text-[#718F94] hover:bg-[#F3F6F6]/10'
                }`}
                style={{
                  borderColor: selectedRegister === register.name ? register.color : 'transparent',
                  borderWidth: '2px'
                }}
              >
                {register.name}
              </button>
            ))}
          </div>
        </div>

        {/* Toggle Passaggio Info */}
        <Button
          onClick={() => setShowPassaggio(!showPassaggio)}
          className="ios-button ios-button-secondary w-full mb-4"
        >
          <Info className="w-4 h-4 mr-2" />
          {showPassaggio ? 'Hide' : 'Show'} Passaggio Information
        </Button>
      </div>

      {/* Selected Register Details */}
      <div className="ios-card p-6">
        {registers.filter(r => r.name === selectedRegister).map((register) => (
          <div key={register.name} className="space-y-4">
            <div className="flex items-center space-x-3">
              <div 
                className="w-12 h-12 rounded-full"
                style={{ backgroundColor: register.color }}
              />
              <div>
                <h2 className="sf-pro-display ios-subtitle text-[#F3F6F6]">{register.name} Voice</h2>
                <p className="text-sm text-[#718F94]">{register.range}</p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="ios-glass-dark p-4 rounded-xl">
                <h3 className="font-semibold text-[#F3F6F6] mb-1">Placement</h3>
                <p className="text-[#718F94]">{register.placement}</p>
              </div>

              <div className="ios-glass-dark p-4 rounded-xl">
                <h3 className="font-semibold text-[#F3F6F6] mb-1">Description</h3>
                <p className="text-[#718F94]">{register.description}</p>
              </div>

              <div className="ios-glass-dark p-4 rounded-xl">
                <h3 className="font-semibold text-[#F3F6F6] mb-1">Technique</h3>
                <p className="text-[#718F94]">{register.technique}</p>
              </div>

              <div className="ios-glass-dark p-4 rounded-xl">
                <h3 className="font-semibold text-[#F3F6F6] mb-1">Passaggio</h3>
                <p className="text-[#718F94]">{register.passaggio}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Passaggio Information */}
      {showPassaggio && (
        <div className="ios-card p-6">
          <h2 className="sf-pro-display ios-subtitle text-[#F3F6F6] mb-4">
            Understanding Passaggio
          </h2>
          <div className="space-y-3">
            {passaggioTips.map((tip, index) => (
              <div key={index} className="flex items-start space-x-3">
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#8BF9F5] to-[#EF476F] flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-[#F3F6F6] text-xs font-bold">{index + 1}</span>
                </div>
                <p className="text-[#718F94] text-sm">{tip}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 p-4 bg-gradient-to-r from-[#8BF9F5]/20 to-[#EF476F]/20 rounded-xl">
            <h3 className="font-semibold text-[#F3F6F6] mb-2">Pro Tip</h3>
            <p className="text-gray-300 text-sm">
              The color gradients in the visualization show where passaggio zones occur. 
              Notice how the colors blend between registers - this represents the smooth 
              transition you're aiming for in your voice.
            </p>
          </div>
        </div>
      )}

      {/* Practice Guide */}
      <div className="ios-card p-6">
        <h2 className="sf-pro-display ios-subtitle text-[#F3F6F6] mb-4">
          Practice Guide
        </h2>
        <div className="space-y-3">
          <Card className="ios-glass-dark p-4">
            <h3 className="font-semibold text-[#F3F6F6] mb-2">Daily Placement Exercise</h3>
            <ol className="text-[#718F94] text-sm space-y-2">
              <li>1. Start in chest voice (hand on chest)</li>
              <li>2. Slowly glide up to mixed voice (feel nasal buzz)</li>
              <li>3. Continue to head voice (sensation at back of head)</li>
              <li>4. Reverse the journey back down</li>
              <li>5. Repeat 5-10 times daily</li>
            </ol>
          </Card>

          <Card className="ios-glass-dark p-4">
            <h3 className="font-semibold text-[#F3F6F6] mb-2">Passaggio Smoothing</h3>
            <ol className="text-[#718F94] text-sm space-y-2">
              <li>1. Identify your personal passaggio points</li>
              <li>2. Practice 5-note scales crossing these zones</li>
              <li>3. Use "ng" or "mm" sounds for smoother transitions</li>
              <li>4. Gradually open to vowels as you improve</li>
            </ol>
          </Card>
        </div>
      </div>
    </div>
  );
}