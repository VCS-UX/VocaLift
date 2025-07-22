import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, MessageSquare, Trophy, Music, Users, Target, CheckCircle } from "lucide-react";
import { SiDiscord } from "react-icons/si";

type FlowStep = {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  discordMessage?: {
    type: string;
    content: string;
    color: string;
  };
};

export default function DiscordDemo() {
  const [activeStep, setActiveStep] = useState<number>(0);

  const flowSteps: FlowStep[] = [
    {
      id: "post",
      title: "User Creates a Post",
      description: "When you create a post in a VocaLift group",
      icon: <MessageSquare className="w-6 h-6" />,
      discordMessage: {
        type: "Community Update",
        content: "🎤 **Sarah** shared in **Mixed Voice Masters**:\n\n\"Just hit my first clean C5 in mixed voice! The elevator visualization really helped me find the right placement. Floor 3 feels so much more stable now! 🎉\"\n\n[View Post on VocaLift →](https://vocalift.app/community)",
        color: "#8BF9F5"
      }
    },
    {
      id: "comment",
      title: "Someone Comments",
      description: "When someone comments on your post",
      icon: <MessageSquare className="w-6 h-6" />,
      discordMessage: {
        type: "New Comment",
        content: "💬 **Mike** commented on your post:\n\n\"Amazing progress! I remember when you were struggling with A4. What exercises helped you break through?\"\n\n[Reply on VocaLift →](https://vocalift.app/community)",
        color: "#718F94"
      }
    },
    {
      id: "achievement",
      title: "Unlock Achievement",
      description: "When you unlock a new achievement",
      icon: <Trophy className="w-6 h-6" />,
      discordMessage: {
        type: "Achievement Unlocked",
        content: "🏆 **Sarah** just unlocked **Mix Master**!\n\n*Completed all Floor 3 (Mixed Voice) exercises with 90%+ accuracy*\n\nTotal Score: 2,450 points\nRank: #12 on leaderboard",
        color: "#FFA266"
      }
    },
    {
      id: "session",
      title: "Complete Practice",
      description: "After finishing a practice session",
      icon: <Music className="w-6 h-6" />,
      discordMessage: {
        type: "Practice Complete",
        content: "🎵 **Sarah** completed a practice session!\n\n📊 **Session Stats:**\n• Duration: 25 minutes\n• Accuracy: 92%\n• Notes Hit: 145/158\n• Current Floor: 3 (Mixed Voice)\n\nKeep up the great work! 🌟",
        color: "#EF476F"
      }
    },
    {
      id: "challenge",
      title: "Join Challenge",
      description: "When you join a community challenge",
      icon: <Target className="w-6 h-6" />,
      discordMessage: {
        type: "Challenge Joined",
        content: "🎯 **Sarah** joined **30-Day Mix Voice Challenge**!\n\n👥 28 participants\n📅 Ends in 24 days\n🏆 Top prize: 500 points\n\n[Join the challenge →](https://vocalift.app/community)",
        color: "#8BF9F5"
      }
    }
  ];

  const currentStep = flowSteps[activeStep];

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-[#F3F6F6] mb-2">How VocaLift + Discord Work Together</h1>
        <p className="text-[#718F94]">See how your vocal journey is shared with your Discord community</p>
      </div>

      {/* Flow Steps */}
      <div className="flex items-center justify-center mb-8 gap-2 flex-wrap">
        {flowSteps.map((step, index) => (
          <div key={step.id} className="flex items-center">
            <Button
              variant={activeStep === index ? "default" : "outline"}
              size="sm"
              onClick={() => setActiveStep(index)}
              className={activeStep === index ? "bg-[#8BF9F5] text-[#3A3A3A]" : ""}
            >
              {step.icon}
              <span className="ml-2 hidden sm:inline">{step.title}</span>
            </Button>
            {index < flowSteps.length - 1 && (
              <ArrowRight className="w-4 h-4 mx-2 text-[#718F94]" />
            )}
          </div>
        ))}
      </div>

      {/* Main Content */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* VocaLift Action */}
        <Card className="bg-[#3A3A3A]/50 border-[#718F94]/20">
          <CardHeader>
            <CardTitle className="text-[#F3F6F6] flex items-center gap-2">
              {currentStep.icon}
              VocaLift Action
            </CardTitle>
            <CardDescription className="text-[#718F94]">
              What happens in the app
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-[#F3F6F6]">{currentStep.title}</h3>
              <p className="text-[#718F94]">{currentStep.description}</p>
              
              {/* Mock UI based on step */}
              <div className="bg-[#3A3A3A] p-4 rounded-lg border border-[#718F94]/20">
                {activeStep === 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-r from-[#8BF9F5] to-[#718F94]" />
                      <div>
                        <p className="font-medium text-[#F3F6F6]">Sarah</p>
                        <p className="text-xs text-[#718F94]">Mixed Voice Masters</p>
                      </div>
                    </div>
                    <p className="text-[#F3F6F6]">Just hit my first clean C5 in mixed voice! The elevator visualization really helped me find the right placement. Floor 3 feels so much more stable now! 🎉</p>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline">Like</Button>
                      <Button size="sm" variant="outline">Comment</Button>
                    </div>
                  </div>
                )}
                {activeStep === 1 && (
                  <div className="space-y-3">
                    <div className="pl-12 space-y-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-r from-[#FFA266] to-[#EF476F]" />
                        <div>
                          <p className="font-medium text-[#F3F6F6]">Mike</p>
                          <p className="text-xs text-[#718F94]">2 minutes ago</p>
                        </div>
                      </div>
                      <p className="text-[#F3F6F6] text-sm">Amazing progress! I remember when you were struggling with A4. What exercises helped you break through?</p>
                    </div>
                  </div>
                )}
                {activeStep === 2 && (
                  <div className="text-center space-y-3">
                    <Trophy className="w-16 h-16 text-[#FFA266] mx-auto" />
                    <h4 className="text-xl font-bold text-[#F3F6F6]">Mix Master</h4>
                    <p className="text-sm text-[#718F94]">Completed all Floor 3 exercises with 90%+ accuracy</p>
                    <Badge className="bg-[#FFA266] text-[#3A3A3A]">+250 Points</Badge>
                  </div>
                )}
                {activeStep === 3 && (
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-[#718F94]">Duration</span>
                      <span className="text-[#F3F6F6]">25 minutes</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-[#718F94]">Accuracy</span>
                      <span className="text-[#8BF9F5]">92%</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-[#718F94]">Notes Hit</span>
                      <span className="text-[#F3F6F6]">145/158</span>
                    </div>
                    <div className="w-full bg-[#718F94]/20 rounded-full h-2">
                      <div className="bg-gradient-to-r from-[#8BF9F5] to-[#718F94] h-2 rounded-full" style={{ width: '92%' }} />
                    </div>
                  </div>
                )}
                {activeStep === 4 && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <Target className="w-12 h-12 text-[#EF476F]" />
                      <div>
                        <h4 className="font-semibold text-[#F3F6F6]">30-Day Mix Voice Challenge</h4>
                        <p className="text-sm text-[#718F94]">28 participants • 24 days left</p>
                      </div>
                    </div>
                    <Button className="w-full bg-gradient-to-r from-[#8BF9F5] to-[#718F94] text-[#3A3A3A]">
                      Join Challenge
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Discord Result */}
        <Card className="bg-[#36393F] border-[#202225]">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <SiDiscord className="w-6 h-6 text-[#7289DA]" />
              Discord Notification
            </CardTitle>
            <CardDescription className="text-[#B9BBBE]">
              What your Discord community sees
            </CardDescription>
          </CardHeader>
          <CardContent>
            {currentStep.discordMessage && (
              <div 
                className="rounded-lg p-4 border-l-4"
                style={{ 
                  backgroundColor: "#2F3136",
                  borderColor: currentStep.discordMessage.color 
                }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-r from-[#8BF9F5] to-[#718F94] flex items-center justify-center">
                    <span className="text-[#3A3A3A] font-bold">V</span>
                  </div>
                  <div>
                    <p className="text-white font-semibold">VocaLift</p>
                    <p className="text-[#72767D] text-xs">BOT • Today at {new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <Badge 
                    className="text-xs"
                    style={{ 
                      backgroundColor: currentStep.discordMessage.color + "20",
                      color: currentStep.discordMessage.color,
                      border: `1px solid ${currentStep.discordMessage.color}40`
                    }}
                  >
                    {currentStep.discordMessage.type}
                  </Badge>
                  <p className="text-[#DCDDDE] whitespace-pre-line text-sm">
                    {currentStep.discordMessage.content}
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Settings Info */}
      <Card className="mt-6 bg-[#3A3A3A]/50 border-[#718F94]/20">
        <CardHeader>
          <CardTitle className="text-[#F3F6F6] flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-[#8BF9F5]" />
            Full Control Over Your Shares
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4 text-sm">
            <div>
              <p className="font-medium text-[#F3F6F6] mb-1">Choose What to Share</p>
              <p className="text-[#718F94]">Toggle individual features on/off in Discord settings</p>
            </div>
            <div>
              <p className="font-medium text-[#F3F6F6] mb-1">Select Your Server</p>
              <p className="text-[#718F94]">Pick which Discord server receives your updates</p>
            </div>
            <div>
              <p className="font-medium text-[#F3F6F6] mb-1">Test Before Enabling</p>
              <p className="text-[#718F94]">Send test messages to verify everything works</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}