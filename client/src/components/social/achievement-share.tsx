import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function AchievementShare() {
  const handleShareInstagram = () => {
    // Mock Instagram sharing
    console.log('Sharing to Instagram...');
  };

  const handleShareTikTok = () => {
    // Mock TikTok sharing
    console.log('Sharing to TikTok...');
  };

  const handleGenerateArt = () => {
    // Mock art generation
    console.log('Generating synesthetic art...');
  };

  return (
    <div className="space-y-6">
      {/* Achievement Showcase */}
      <Card className="glassmorphism">
        <CardHeader>
          <CardTitle className="text-xl font-semibold">Latest Achievement</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-gradient-to-r from-[hsl(195,100%,50%)]/20 to-[hsl(258,84%,68%)]/20 p-6 rounded-lg text-center">
            <div className="text-4xl mb-2">🏆</div>
            <div className="text-lg font-bold text-[hsl(195,100%,50%)]">Mixed Voice Mastery</div>
            <div className="text-sm text-[#718F94] mt-1">Completed Floor 3 with 87% accuracy</div>
          </div>
          <div className="mt-4 flex space-x-2">
            <Button 
              onClick={handleShareInstagram}
              className="flex-1 bg-gradient-to-r from-[#EF476F] to-[#EF476F] hover:from-[#EF476F]/80 hover:to-[#EF476F]/80 text-[#F3F6F6] py-2 px-3 rounded-lg font-medium transition-all text-sm"
            >
              📸 Instagram
            </Button>
            <Button 
              onClick={handleShareTikTok}
              className="flex-1 bg-gradient-to-r from-[#3A3A3A] to-[#3A3A3A] hover:from-[#3A3A3A]/80 hover:to-[#3A3A3A]/80 text-[#F3F6F6] py-2 px-3 rounded-lg font-medium transition-all text-sm"
            >
              🎵 TikTok
            </Button>
          </div>
        </CardContent>
      </Card>
      
      {/* Synesthetic Art Export */}
      <Card className="glassmorphism">
        <CardHeader>
          <CardTitle className="text-xl font-semibold">Synesthetic Art</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-[hsl(0,0%,10.2%)] rounded-lg p-4 h-32 flex items-center justify-center">
            <div className="synesthetic-wave w-full h-full rounded-lg flex items-center justify-center">
              <span className="text-[#F3F6F6]/50 text-sm">Your vocal art preview</span>
            </div>
          </div>
          <div className="mt-4 space-y-2">
            <Button 
              onClick={handleGenerateArt}
              className="w-full glassmorphism hover:bg-[#F3F6F6]/10 py-3 rounded-lg font-semibold transition-all"
            >
              🎨 Generate Art from Last Session
            </Button>
            <Button 
              variant="outline"
              className="w-full glassmorphism hover:bg-[#F3F6F6]/10 py-3 rounded-lg font-semibold transition-all"
            >
              ✨ Create Custom Visualization
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
