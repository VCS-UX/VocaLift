import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Bot, CheckCircle, ExternalLink, Settings, Share2, XCircle } from "lucide-react";
import { SiDiscord } from "react-icons/si";

interface DiscordConnection {
  id: number;
  userId: number;
  discordId: string;
  username: string;
  discriminator?: string;
  avatar?: string;
  accessToken: string;
  refreshToken: string;
  expiresAt: Date;
}

interface DiscordServer {
  id: number;
  serverId: string;
  name: string;
  icon?: string;
  isActive: boolean;
  webhookUrl?: string;
  channelId?: string;
}

interface DiscordShareSettings {
  id: number;
  userId: number;
  shareAchievements: boolean;
  shareProgress: boolean;
  shareSessions: boolean;
  selectedServerId?: number | null;
}

export default function DiscordIntegration() {
  const { toast } = useToast();
  const userId = 1; // Demo user ID
  const [shareSettings, setShareSettings] = useState({
    shareAchievements: true,
    shareProgress: true,
    shareSessions: false,
    selectedServerId: null as number | null
  });

  // Fetch Discord connection status
  const { data: connection, isLoading: connectionLoading } = useQuery<DiscordConnection>({
    queryKey: [`/api/discord/connection/${userId}`],
  });

  // Fetch Discord servers
  const { data: servers = [] } = useQuery<DiscordServer[]>({
    queryKey: ["/api/discord/servers"],
    enabled: !!connection,
  });

  // Fetch share settings
  const { data: settings } = useQuery<DiscordShareSettings>({
    queryKey: [`/api/discord/settings/${userId}`],
  });

  // Update share settings when they load
  useEffect(() => {
    if (settings) {
      setShareSettings({
        shareAchievements: settings.shareAchievements,
        shareProgress: settings.shareProgress,
        shareSessions: settings.shareSessions,
        selectedServerId: settings.selectedServerId,
      });
    }
  }, [settings]);

  // Connect Discord mutation
  const connectDiscordMutation = useMutation({
    mutationFn: async () => {
      // This will redirect to Discord OAuth
      window.location.href = "/api/discord/auth";
    },
  });

  // Disconnect Discord mutation
  const disconnectDiscordMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", `/api/discord/connection/${userId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/discord/connection/${userId}`] });
      toast({ title: "Discord disconnected successfully" });
    },
  });

  // Update share settings mutation
  const updateSettingsMutation = useMutation({
    mutationFn: async (newSettings: typeof shareSettings) => {
      await apiRequest("PUT", `/api/discord/settings/${userId}`, newSettings);
    },
    onSuccess: () => {
      toast({ title: "Share settings updated" });
    },
  });

  // Test share mutation
  const testShareMutation = useMutation({
    mutationFn: async (type: string = 'achievement') => {
      await apiRequest("POST", "/api/discord/test-share", { userId, type });
    },
    onSuccess: (_, type) => {
      toast({ 
        title: "Test sent!", 
        description: `Check your Discord server for the test ${type} message` 
      });
    },
    onError: () => {
      toast({ 
        title: "Test failed", 
        description: "Make sure you have selected a server and configured webhooks",
        variant: "destructive"
      });
    },
  });

  const handleSettingChange = (key: keyof typeof shareSettings, value: boolean | number | null) => {
    const newSettings = { ...shareSettings, [key]: value };
    setShareSettings(newSettings);
    updateSettingsMutation.mutate(newSettings);
  };

  if (connectionLoading) {
    return <div className="container mx-auto p-6">Loading...</div>;
  }

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#F3F6F6] mb-2">Discord Integration</h1>
        <p className="text-[#718F94]">Connect your Discord account to share achievements and progress</p>
        <div className="mt-4">
          <Button
            variant="outline"
            size="sm"
            className="text-[#8BF9F5] border-[#8BF9F5]/20 hover:bg-[#8BF9F5]/10"
            onClick={() => window.location.href = '/discord-demo'}
          >
            <ExternalLink className="w-4 h-4 mr-2" />
            See How It Works
          </Button>
        </div>
      </div>

      {/* Connection Status Card */}
      <Card className="bg-[#3A3A3A]/50 border-[#718F94]/20 mb-6">
        <CardHeader>
          <CardTitle className="text-[#F3F6F6] flex items-center gap-2">
            <SiDiscord className="w-6 h-6 text-[#7289DA]" />
            Connection Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          {connection ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <img 
                    src={connection.avatar ? 
                      `https://cdn.discordapp.com/avatars/${connection.discordId}/${connection.avatar}.png` : 
                      "/placeholder-avatar.png"
                    } 
                    alt="Discord Avatar" 
                    className="w-12 h-12 rounded-full"
                  />
                  <div>
                    <p className="text-[#F3F6F6] font-medium">{connection.username}</p>
                    <p className="text-[#718F94] text-sm">Connected</p>
                  </div>
                </div>
                <Badge className="bg-[#8BF9F5]/20 text-[#8BF9F5] border-[#8BF9F5]/50">
                  <CheckCircle className="w-4 h-4 mr-1" />
                  Active
                </Badge>
              </div>
              <Button
                variant="outline"
                className="w-full border-[#EF476F] text-[#EF476F] hover:bg-[#EF476F]/10"
                onClick={() => disconnectDiscordMutation.mutate()}
                disabled={disconnectDiscordMutation.isPending}
              >
                <XCircle className="w-4 h-4 mr-2" />
                Disconnect Discord
              </Button>
            </div>
          ) : (
            <div className="text-center py-8">
              <Bot className="w-16 h-16 text-[#718F94] mx-auto mb-4" />
              <p className="text-[#718F94] mb-4">Connect your Discord account to share your vocal journey</p>
              <Button
                className="bg-[#7289DA] hover:bg-[#5B6EAE] text-white"
                onClick={() => connectDiscordMutation.mutate()}
                disabled={connectDiscordMutation.isPending}
              >
                <SiDiscord className="w-5 h-5 mr-2" />
                Connect Discord
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Share Settings Card */}
      {connection && (
        <>
          <Card className="bg-[#3A3A3A]/50 border-[#718F94]/20 mb-6">
            <CardHeader>
              <CardTitle className="text-[#F3F6F6] flex items-center gap-2">
                <Settings className="w-5 h-5" />
                Share Settings
              </CardTitle>
              <CardDescription className="text-[#718F94]">
                Choose what to share with your Discord server
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label htmlFor="achievements" className="text-[#F3F6F6]">
                    Achievement Unlocks
                  </Label>
                  <p className="text-sm text-[#718F94]">Share when you unlock new achievements</p>
                </div>
                <Switch
                  id="achievements"
                  checked={shareSettings.shareAchievements}
                  onCheckedChange={(value) => handleSettingChange("shareAchievements", value)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label htmlFor="progress" className="text-[#F3F6F6]">
                    Floor Progress
                  </Label>
                  <p className="text-sm text-[#718F94]">Share when you advance to a new floor</p>
                </div>
                <Switch
                  id="progress"
                  checked={shareSettings.shareProgress}
                  onCheckedChange={(value) => handleSettingChange("shareProgress", value)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <Label htmlFor="sessions" className="text-[#F3F6F6]">
                    Practice Sessions
                  </Label>
                  <p className="text-sm text-[#718F94]">Share summaries of your practice sessions</p>
                </div>
                <Switch
                  id="sessions"
                  checked={shareSettings.shareSessions}
                  onCheckedChange={(value) => handleSettingChange("shareSessions", value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="server" className="text-[#F3F6F6]">Target Server</Label>
                <Select
                  value={shareSettings.selectedServerId?.toString() || ""}
                  onValueChange={(value) => handleSettingChange("selectedServerId", value ? parseInt(value) : null)}
                >
                  <SelectTrigger className="bg-[#3A3A3A] border-[#718F94]/20 text-[#F3F6F6]">
                    <SelectValue placeholder="Select a server" />
                  </SelectTrigger>
                  <SelectContent className="bg-[#3A3A3A] border-[#718F94]/20">
                    {servers.map((server: any) => (
                      <SelectItem key={server.id} value={server.id.toString()}>
                        <div className="flex items-center gap-2">
                          {server.icon && (
                            <img 
                              src={`https://cdn.discordapp.com/icons/${server.serverId}/${server.icon}.png`} 
                              alt="" 
                              className="w-5 h-5 rounded"
                            />
                          )}
                          <span>{server.name}</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Community Integration Info */}
          <Card className="bg-[#3A3A3A]/50 border-[#718F94]/20 mb-6">
            <CardHeader>
              <CardTitle className="text-[#F3F6F6] flex items-center gap-2">
                <Share2 className="w-5 h-5" />
                Community Integration
              </CardTitle>
              <CardDescription className="text-[#718F94]">
                VocaLift community features that sync with Discord
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-sm">
                <div className="flex items-start gap-2">
                  <div className="w-2 h-2 rounded-full bg-[#8BF9F5] mt-1.5 shrink-0" />
                  <div>
                    <p className="text-[#F3F6F6] font-medium">Group Posts</p>
                    <p className="text-[#718F94]">Share your posts from VocaLift groups directly to Discord</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-2 h-2 rounded-full bg-[#8BF9F5] mt-1.5 shrink-0" />
                  <div>
                    <p className="text-[#F3F6F6] font-medium">Comment Notifications</p>
                    <p className="text-[#718F94]">Get notified when someone comments on your posts</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-2 h-2 rounded-full bg-[#8BF9F5] mt-1.5 shrink-0" />
                  <div>
                    <p className="text-[#F3F6F6] font-medium">Challenge Updates</p>
                    <p className="text-[#718F94]">Share when you join or complete challenges</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-2 h-2 rounded-full bg-[#8BF9F5] mt-1.5 shrink-0" />
                  <div>
                    <p className="text-[#F3F6F6] font-medium">Weekly Summaries</p>
                    <p className="text-[#718F94]">Automatic weekly progress reports to keep your community updated</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Test Integration Card */}
          <Card className="bg-[#3A3A3A]/50 border-[#718F94]/20">
            <CardHeader>
              <CardTitle className="text-[#F3F6F6] flex items-center gap-2">
                <Share2 className="w-5 h-5" />
                Test Integration
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Alert className="mb-4 bg-[#718F94]/10 border-[#718F94]/20">
                <AlertDescription className="text-[#718F94]">
                  Send test messages to verify your Discord integration is working correctly
                </AlertDescription>
              </Alert>
              <div className="space-y-3">
                <Button
                  className="w-full bg-gradient-to-r from-[#8BF9F5] to-[#718F94] text-[#3A3A3A] hover:opacity-90"
                  onClick={() => testShareMutation.mutate('achievement')}
                  disabled={testShareMutation.isPending || !shareSettings.selectedServerId}
                >
                  <Trophy className="w-4 h-4 mr-2" />
                  Test Achievement Share
                </Button>
                <Button
                  className="w-full bg-gradient-to-r from-[#FFA266] to-[#EF476F] text-[#3A3A3A] hover:opacity-90"
                  onClick={() => testShareMutation.mutate('session')}
                  disabled={testShareMutation.isPending || !shareSettings.selectedServerId}
                >
                  <Music className="w-4 h-4 mr-2" />
                  Test Practice Session Share
                </Button>
                <Button
                  className="w-full bg-gradient-to-r from-[#EF476F] to-[#FFA266] text-[#3A3A3A] hover:opacity-90"
                  onClick={() => testShareMutation.mutate('progress')}
                  disabled={testShareMutation.isPending || !shareSettings.selectedServerId}
                >
                  <TrendingUp className="w-4 h-4 mr-2" />
                  Test Floor Progress Share
                </Button>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}