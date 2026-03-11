import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Users, Trophy, Target, MessageSquare, Heart, Star, Bot, CheckCircle, Share2, XCircle, Plus, Clock, Flame, Send, Image, Smile, Lock, Sparkles } from "lucide-react";
import { format } from "date-fns";
import { apiRequest } from "@/lib/queryClient";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Switch } from "@/components/ui/switch";
import { Alert, AlertDescription } from "@/components/ui/alert";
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

function ProgressRing({ progress, size = 56, strokeWidth = 4, color = "var(--brand-cyan)" }: { progress: number; size?: number; strokeWidth?: number; color?: string }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 0.8s cubic-bezier(0.22, 1, 0.36, 1)" }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-xs font-semibold" style={{ color }}>{progress}%</span>
      </div>
    </div>
  );
}

export default function Community() {
  const [activeTab, setActiveTab] = useState("groups");
  const [selectedGroupId, setSelectedGroupId] = useState<number | null>(null);
  const [newPostContent, setNewPostContent] = useState("");
  const [reportDialog, setReportDialog] = useState<{ open: boolean; postId?: number; commentId?: number }>({ open: false });
  const [reportReason, setReportReason] = useState("spam");
  const [reportDescription, setReportDescription] = useState("");
  const [createGroupDialog, setCreateGroupDialog] = useState(false);
  const [newGroupForm, setNewGroupForm] = useState({
    name: "",
    description: "",
    tags: [] as string[],
    isPrivate: false,
    maxMembers: 100
  });
  const { toast } = useToast();
  const userId = 1;
  
  const [shareSettings, setShareSettings] = useState({
    shareAchievements: true,
    shareProgress: true,
    shareSessions: false,
    selectedServerId: null as number | null
  });

  const tabs = [
    { id: "groups", label: "Groups", icon: Users },
    { id: "feed", label: "Feed", icon: MessageSquare },
    { id: "challenges", label: "Challenges", icon: Target },
    { id: "achievements", label: "Badges", icon: Trophy },
    { id: "discord", label: "Discord", icon: SiDiscord },
  ];

  const { data: groups = [] } = useQuery({ queryKey: ["/api/groups"] });
  const { data: userGroups = [] } = useQuery({ queryKey: [`/api/users/${userId}/groups`] });
  const { data: challenges = [] } = useQuery({ queryKey: ["/api/challenges"] });
  const { data: userChallenges = [] } = useQuery({ queryKey: [`/api/users/${userId}/challenges`] });
  const { data: posts = [] } = useQuery({
    queryKey: ["/api/posts", selectedGroupId],
    queryFn: async () => {
      const url = selectedGroupId ? `/api/posts?groupId=${selectedGroupId}` : "/api/posts";
      const res = await apiRequest("GET", url);
      return res.json();
    },
  });
  const { data: userBadges = [] } = useQuery({ queryKey: [`/api/users/${userId}/badges`] });
  const { data: allBadges = [] } = useQuery({ queryKey: ["/api/badges"] });

  const { data: discordConnection } = useQuery<DiscordConnection>({
    queryKey: [`/api/discord/connection/${userId}`],
  });
  const { data: servers = [] } = useQuery<DiscordServer[]>({
    queryKey: ["/api/discord/servers"],
    enabled: !!discordConnection,
  });
  const { data: discordSettings } = useQuery<DiscordShareSettings>({
    queryKey: [`/api/discord/settings/${userId}`],
  });

  useEffect(() => {
    if (discordSettings) {
      setShareSettings({
        shareAchievements: discordSettings.shareAchievements,
        shareProgress: discordSettings.shareProgress,
        shareSessions: discordSettings.shareSessions,
        selectedServerId: discordSettings.selectedServerId ?? null,
      });
    }
  }, [discordSettings]);

  const joinGroupMutation = useMutation({
    mutationFn: async (groupId: number) => {
      const res = await apiRequest("POST", `/api/groups/${groupId}/join`, { userId });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/groups"] });
      queryClient.invalidateQueries({ queryKey: [`/api/users/${userId}/groups`] });
      toast({ title: "Joined group!", description: "You are now a member of this group." });
    },
    onError: () => {
      toast({ title: "Failed to join group", description: "Please try again later.", variant: "destructive" });
    },
  });

  const createPostMutation = useMutation({
    mutationFn: async (content: string) => {
      const res = await apiRequest("POST", "/api/posts", { userId, groupId: selectedGroupId, content, type: "text" });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts", selectedGroupId] });
      setNewPostContent("");
    },
  });

  const joinChallengeMutation = useMutation({
    mutationFn: async (challengeId: number) => {
      const res = await apiRequest("POST", `/api/challenges/${challengeId}/join`, { userId });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/challenges"] });
      queryClient.invalidateQueries({ queryKey: [`/api/users/${userId}/challenges`] });
    },
  });

  const reportContentMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/admin/reports", {
        reporterId: userId, postId: reportDialog.postId, commentId: reportDialog.commentId,
        reason: reportReason, description: reportDescription,
      });
    },
    onSuccess: () => {
      toast({ title: "Report submitted successfully" });
      setReportDialog({ open: false });
      setReportReason("spam");
      setReportDescription("");
    },
    onError: () => {
      toast({ title: "Failed to submit report", description: "Please try again later", variant: "destructive" });
    }
  });

  const createGroupMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/groups", { ...newGroupForm, creatorId: userId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/groups"] });
      toast({ title: "Group created successfully!" });
      setCreateGroupDialog(false);
      setNewGroupForm({ name: "", description: "", tags: [], isPrivate: false, maxMembers: 100 });
    },
    onError: () => {
      toast({ title: "Failed to create group", description: "Please check your input and try again", variant: "destructive" });
    }
  });

  const connectDiscordMutation = useMutation({
    mutationFn: async () => { window.location.href = "/api/discord/auth"; },
  });

  const disconnectDiscordMutation = useMutation({
    mutationFn: async () => { await apiRequest("DELETE", `/api/discord/connection/${userId}`); },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/discord/connection/${userId}`] });
      toast({ title: "Discord disconnected successfully" });
    },
  });

  const updateSettingsMutation = useMutation({
    mutationFn: async (newSettings: typeof shareSettings) => {
      await apiRequest("PUT", `/api/discord/settings/${userId}`, newSettings);
    },
    onSuccess: () => { toast({ title: "Share settings updated" }); },
  });

  const testShareMutation = useMutation({
    mutationFn: async (type: string = 'achievement') => {
      await apiRequest("POST", "/api/discord/test-share", { userId, type });
    },
    onSuccess: (_, type) => {
      toast({ title: "Test sent!", description: `Check your Discord server for the test ${type} message` });
    },
    onError: () => {
      toast({ title: "Test failed", description: "Make sure Discord is connected and a server is selected", variant: "destructive" });
    },
  });

  const isUserInGroup = (groupId: number) => (userGroups as any[]).some((group: any) => group.id === groupId);
  const getUserChallengeProgress = (challengeId: number) => {
    const participant = (userChallenges as any[]).find((p: any) => p.challengeId === challengeId);
    return participant?.progress || 0;
  };

  const groupColors = ["var(--floor-1)", "var(--floor-2)", "var(--floor-3)", "var(--floor-4)", "var(--floor-5)"];

  return (
    <div className="min-h-screen pb-32">
      <div className="mobile-container pt-8 animate-slide-up">
        <div className="mb-2">
          <h1 className="title-xl text-gradient mb-3" style={{ filter: 'drop-shadow(0 0 20px rgba(139, 249, 245, 0.2))' }}>Community</h1>
          <p className="body-md text-[var(--brand-text-secondary)] mb-4">
            Connect with fellow singers and challenge yourself
          </p>
          <div className="flex items-center gap-3">
            <div className="glass-subtle px-3 py-1.5 rounded-full flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[var(--brand-cyan)]" />
              <span className="text-xs font-medium text-[var(--brand-text)]">{(groups as any[]).length} Groups</span>
            </div>
            <div className="glass-subtle px-3 py-1.5 rounded-full flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5 text-[var(--brand-orange)]" />
              <span className="text-xs font-medium text-[var(--brand-text)]">{(challenges as any[]).length} Challenges</span>
            </div>
            <div className="glass-subtle px-3 py-1.5 rounded-full flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5 text-[var(--floor-3)]" />
              <span className="text-xs font-medium text-[var(--brand-text)]">{(userBadges as any[]).length} Badges</span>
            </div>
          </div>
        </div>

        <div className="my-6 glass rounded-2xl p-1.5 flex items-center gap-1 overflow-x-auto no-scrollbar" role="tablist" aria-label="Community sections">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={isActive}
                aria-controls={`tabpanel-${tab.id}`}
                id={`tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all duration-300 ${
                  isActive
                    ? "bg-[var(--surface-3)] text-[var(--brand-text)] shadow-lg"
                    : "text-[var(--brand-text-secondary)] hover:text-[var(--brand-text)]"
                }`}
                style={isActive ? {
                  boxShadow: tab.id === "discord"
                    ? "0 0 20px rgba(114, 137, 218, 0.15)"
                    : "0 0 20px rgba(139, 249, 245, 0.1)"
                } : {}}
              >
                {isActive && (
                  <div
                    className="absolute inset-0 rounded-xl opacity-20"
                    style={{
                      background: tab.id === "discord"
                        ? "linear-gradient(135deg, #7289DA, #5865F2)"
                        : "linear-gradient(135deg, var(--brand-cyan), var(--brand-pink))"
                    }}
                  />
                )}
                <Icon className="w-3.5 h-3.5 relative z-10" />
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {activeTab === "groups" && (
          <div role="tabpanel" id="tabpanel-groups" aria-labelledby="tab-groups" className="space-y-5 animate-scale-in">
            <div className="flex justify-between items-center">
              <h2 className="title-md text-[var(--brand-text)]">Vocal Groups</h2>
              <button
                onClick={() => setCreateGroupDialog(true)}
                className="btn-primary px-4 py-2 rounded-xl flex items-center gap-2 text-sm font-semibold"
              >
                <Plus className="w-4 h-4" />
                Create
              </button>
            </div>

            <div className="mobile-grid">
              {(groups as any[]).map((group: any, index: number) => {
                const accentColor = groupColors[index % groupColors.length];
                return (
                  <div
                    key={group.id}
                    className="card-elevated overflow-hidden group"
                  >
                    <div className="flex">
                      <div
                        className="w-1 min-h-full rounded-l-[20px]"
                        style={{ background: accentColor }}
                      />
                      <div className="flex-1 p-5">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h3 className="font-semibold text-[var(--brand-text)] mb-1">{group.name}</h3>
                            <p className="caption line-clamp-2">{group.description}</p>
                          </div>
                          {group.tags && group.tags.length > 0 && (
                            <span
                              className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                              style={{
                                background: `${accentColor}15`,
                                color: accentColor,
                                border: `1px solid ${accentColor}30`,
                              }}
                            >
                              {group.tags[0]}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2 mb-4">
                          <div className="flex -space-x-2">
                            {[...Array(Math.min(3, group.memberCount || 1))].map((_, i) => (
                              <div
                                key={i}
                                className="w-6 h-6 rounded-full border-2 border-[var(--surface-2)] flex items-center justify-center text-[8px] font-bold"
                                style={{
                                  background: `linear-gradient(135deg, ${groupColors[(index + i) % groupColors.length]}80, ${groupColors[(index + i + 1) % groupColors.length]}80)`,
                                  color: "white",
                                }}
                              >
                                {String.fromCharCode(65 + i)}
                              </div>
                            ))}
                          </div>
                          <span className="text-xs text-[var(--brand-text-secondary)]">
                            {group.memberCount} members
                          </span>
                        </div>

                        {isUserInGroup(group.id) ? (
                          <Link href={`/group/${group.id}`}>
                            <button className="w-full btn-secondary py-2.5 rounded-xl text-sm font-medium flex items-center justify-center gap-2 hover:border-[var(--brand-cyan)]/30 transition-all">
                              View Group
                            </button>
                          </Link>
                        ) : (
                          <button
                            className="w-full btn-primary py-2.5 rounded-xl text-sm font-semibold"
                            onClick={() => joinGroupMutation.mutate(group.id)}
                            disabled={joinGroupMutation.isPending}
                          >
                            Join Group
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === "feed" && (
          <div role="tabpanel" id="tabpanel-feed" aria-labelledby="tab-feed" className="space-y-5 animate-scale-in">
            {selectedGroupId && (
              <div className="glass rounded-2xl p-5">
                <div className="flex items-start gap-3">
                  <Avatar className="w-9 h-9 border border-white/10">
                    <AvatarFallback className="bg-gradient-to-br from-[var(--brand-cyan)] to-[var(--brand-pink)] text-[var(--surface-0)] text-xs font-bold">
                      DU
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <Textarea
                      placeholder="Share your vocal journey..."
                      value={newPostContent}
                      onChange={(e) => setNewPostContent(e.target.value)}
                      className="bg-transparent border-none text-[var(--brand-text)] placeholder:text-[var(--brand-text-secondary)] resize-none focus-visible:ring-0 p-0 min-h-[60px]"
                    />
                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/5">
                      <div className="flex items-center gap-2">
                        <button aria-label="Attach image" className="p-2 rounded-lg hover:bg-white/5 transition-colors text-[var(--brand-text-secondary)]">
                          <Image className="w-4 h-4" />
                        </button>
                        <button aria-label="Add emoji" className="p-2 rounded-lg hover:bg-white/5 transition-colors text-[var(--brand-text-secondary)]">
                          <Smile className="w-4 h-4" />
                        </button>
                      </div>
                      <button
                        className="btn-primary px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2"
                        onClick={() => createPostMutation.mutate(newPostContent)}
                        disabled={!newPostContent || createPostMutation.isPending}
                      >
                        <Send className="w-3.5 h-3.5" />
                        Post
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-4">
              {(posts as any[]).map((post: any) => (
                <div key={post.id} className="card-elevated p-5">
                  <div className="flex items-start gap-3 mb-4">
                    <Avatar className="w-10 h-10 border border-white/10">
                      <AvatarFallback className="bg-gradient-to-br from-[var(--brand-cyan)] to-[var(--brand-pink)] text-[var(--surface-0)] text-xs font-bold">
                        {post.userId === 1 ? "DU" : "U" + post.userId}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-[var(--brand-text)]">
                        {post.userId === 1 ? "Demo User" : `User ${post.userId}`}
                      </p>
                      <p className="text-xs text-[var(--brand-text-secondary)]">
                        {format(new Date(post.createdAt), "MMM d, yyyy")}
                      </p>
                    </div>
                  </div>

                  <p className="body-md text-[var(--brand-text)] mb-4">{post.content}</p>

                  <div className="flex items-center gap-1 pt-3 border-t border-white/5">
                    <button aria-label={`Like post, ${post.likesCount} likes`} className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-[var(--brand-text-secondary)] hover:text-[var(--brand-pink)] hover:bg-[var(--brand-pink)]/5 transition-all">
                      <Heart className="w-4 h-4" />
                      {post.likesCount}
                    </button>
                    <button aria-label={`Comment on post, ${post.commentsCount} comments`} className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-[var(--brand-text-secondary)] hover:text-[var(--brand-cyan)] hover:bg-[var(--brand-cyan)]/5 transition-all">
                      <MessageSquare className="w-4 h-4" />
                      {post.commentsCount}
                    </button>
                    <div className="flex-1" />
                    <button aria-label="Share post" className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-[var(--brand-text-secondary)] hover:text-[var(--brand-orange)] hover:bg-[var(--brand-orange)]/5 transition-all">
                      <Share2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "challenges" && (
          <div role="tabpanel" id="tabpanel-challenges" aria-labelledby="tab-challenges" className="space-y-5 animate-scale-in">
            <h2 className="title-md text-[var(--brand-text)]">Active Challenges</h2>
            <div className="mobile-grid">
              {(challenges as any[]).map((challenge: any) => {
                const progress = getUserChallengeProgress(challenge.id);
                const isJoined = (userChallenges as any[]).some((p: any) => p.challengeId === challenge.id);
                const daysLeft = Math.ceil((new Date(challenge.endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
                const isUrgent = daysLeft <= 3;

                return (
                  <div key={challenge.id} className="card-elevated p-5">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1 pr-3">
                        <h3 className="font-semibold text-[var(--brand-text)] mb-1">{challenge.title}</h3>
                        <p className="caption line-clamp-2">{challenge.description}</p>
                      </div>
                      {isJoined ? (
                        <ProgressRing progress={progress} />
                      ) : (
                        <div className="w-14 h-14 rounded-full glass flex items-center justify-center">
                          <Target className="w-6 h-6 text-[var(--brand-orange)]" />
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-3 mb-4">
                      <div className="flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-[var(--brand-text-secondary)]" />
                        <span className="text-xs text-[var(--brand-text-secondary)]">{challenge.participantCount}</span>
                      </div>
                      <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full ${
                        isUrgent
                          ? "bg-[var(--brand-pink)]/10 text-[var(--brand-pink)]"
                          : "bg-[var(--brand-cyan)]/10 text-[var(--brand-cyan)]"
                      }`}>
                        {isUrgent ? <Flame className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                        <span className="text-xs font-medium">
                          {daysLeft <= 0 ? "Ended" : `${daysLeft}d left`}
                        </span>
                      </div>
                      <div className="flex-1" />
                      <span
                        className="text-xs font-bold px-2.5 py-1 rounded-full"
                        style={{
                          background: "rgba(255, 162, 102, 0.12)",
                          color: "var(--brand-orange)",
                          border: "1px solid rgba(255, 162, 102, 0.2)",
                        }}
                      >
                        {challenge.rewardPoints} pts
                      </span>
                    </div>

                    {!isJoined && (
                      <button
                        className="w-full btn-primary py-2.5 rounded-xl text-sm font-semibold"
                        onClick={() => joinChallengeMutation.mutate(challenge.id)}
                        disabled={joinChallengeMutation.isPending}
                      >
                        Join Challenge
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === "achievements" && (
          <div role="tabpanel" id="tabpanel-achievements" aria-labelledby="tab-achievements" className="space-y-5 animate-scale-in">
            <h2 className="title-md text-[var(--brand-text)]">Your Badges</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {(allBadges as any[]).map((badge: any) => {
                const earned = (userBadges as any[]).find((ub: any) => ub.badgeId === badge.id);
                const isUnlocked = !!earned;

                return (
                  <div
                    key={badge.id}
                    className={`relative rounded-2xl p-5 text-center transition-all duration-500 ${
                      isUnlocked
                        ? "glass glow-cyan"
                        : "surface-2 opacity-50"
                    }`}
                    style={{
                      border: isUnlocked
                        ? "1px solid rgba(139, 249, 245, 0.15)"
                        : "1px solid rgba(255, 255, 255, 0.04)",
                    }}
                  >
                    {!isUnlocked && (
                      <div className="absolute inset-0 rounded-2xl flex items-center justify-center z-10 bg-[var(--surface-0)]/50 backdrop-blur-sm">
                        <Lock className="w-5 h-5 text-[var(--brand-text-secondary)]" />
                      </div>
                    )}
                    <div
                      className={`w-14 h-14 mx-auto mb-3 rounded-2xl flex items-center justify-center text-2xl ${
                        isUnlocked ? "animate-float" : ""
                      }`}
                      style={{
                        background: isUnlocked
                          ? "linear-gradient(135deg, rgba(139, 249, 245, 0.2), rgba(168, 85, 247, 0.2))"
                          : "rgba(255, 255, 255, 0.04)",
                      }}
                    >
                      {badge.iconUrl || "🏆"}
                    </div>
                    <h3 className="text-sm font-semibold text-[var(--brand-text)] mb-1">
                      {badge.name}
                    </h3>
                    <p className="text-[10px] text-[var(--brand-text-secondary)] mb-2 line-clamp-2">
                      {badge.description || "Achievement unlocked!"}
                    </p>
                    {earned && (
                      <p className="text-[10px] text-[var(--brand-cyan)]">
                        {format(new Date(earned.earnedAt), "MMM d, yyyy")}
                      </p>
                    )}
                  </div>
                );
              })}

              {(userBadges as any[]).filter((ub: any) => !(allBadges as any[]).find((b: any) => b.id === ub.badgeId)).map((userBadge: any) => (
                <div
                  key={userBadge.badgeId}
                  className="glass glow-cyan rounded-2xl p-5 text-center"
                  style={{ border: "1px solid rgba(139, 249, 245, 0.15)" }}
                >
                  <div
                    className="w-14 h-14 mx-auto mb-3 rounded-2xl flex items-center justify-center text-2xl animate-float"
                    style={{ background: "linear-gradient(135deg, rgba(139, 249, 245, 0.2), rgba(168, 85, 247, 0.2))" }}
                  >
                    🏆
                  </div>
                  <h3 className="text-sm font-semibold text-[var(--brand-text)] mb-1">
                    Badge {userBadge.badgeId}
                  </h3>
                  <p className="text-[10px] text-[var(--brand-text-secondary)] mb-2">Achievement unlocked!</p>
                  <p className="text-[10px] text-[var(--brand-cyan)]">
                    {format(new Date(userBadge.earnedAt), "MMM d, yyyy")}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "discord" && (
          <div role="tabpanel" id="tabpanel-discord" aria-labelledby="tab-discord" className="space-y-5 animate-scale-in">
            <div className="glass-strong rounded-2xl overflow-hidden">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-[#5865F2]/15 flex items-center justify-center">
                      <SiDiscord className="w-6 h-6 text-[#7289DA]" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-[var(--brand-text)]">Discord Integration</h3>
                      <p className="caption">Share your vocal journey with the community</p>
                    </div>
                  </div>
                  {discordConnection && (
                    <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-[#5865F2]/12 text-[#7289DA] border border-[#7289DA]/20">
                      <CheckCircle className="w-3 h-3" />
                      Connected
                    </span>
                  )}
                </div>

                {!discordConnection ? (
                  <div className="text-center py-10">
                    <div className="w-20 h-20 mx-auto mb-5 rounded-3xl bg-[#5865F2]/10 flex items-center justify-center animate-breathe">
                      <Bot className="w-10 h-10 text-[#7289DA]/60" />
                    </div>
                    <h3 className="title-md text-[var(--brand-text)] mb-2">
                      Connect Your Discord Account
                    </h3>
                    <p className="body-md text-[var(--brand-text-secondary)] mb-6 max-w-sm mx-auto">
                      Share achievements, progress, and practice sessions with your Discord community automatically.
                    </p>
                    <button
                      onClick={() => connectDiscordMutation.mutate()}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white transition-all hover:brightness-110 active:scale-[0.97]"
                      style={{ background: "linear-gradient(135deg, #7289DA, #5865F2)", boxShadow: "0 4px 20px rgba(114, 137, 218, 0.3)" }}
                    >
                      <SiDiscord className="w-4 h-4" />
                      Connect Discord
                    </button>
                  </div>
                ) : (
                  <div className="space-y-5">
                    <div className="flex items-center gap-4 p-4 rounded-xl" style={{ background: "rgba(114, 137, 218, 0.06)", border: "1px solid rgba(114, 137, 218, 0.12)" }}>
                      <Avatar className="w-10 h-10 border-2 border-[#7289DA]/30">
                        <AvatarImage src={discordConnection.avatar ? `https://cdn.discordapp.com/avatars/${discordConnection.discordId}/${discordConnection.avatar}.png` : undefined} />
                        <AvatarFallback className="bg-[#5865F2] text-white text-sm font-bold">
                          {discordConnection.username[0].toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <p className="font-medium text-[var(--brand-text)]">
                          {discordConnection.username}
                          {discordConnection.discriminator && <span className="text-[var(--brand-text-secondary)]">#{discordConnection.discriminator}</span>}
                        </p>
                        <p className="text-xs text-[var(--brand-text-secondary)]">ID: {discordConnection.discordId}</p>
                      </div>
                      <button
                        onClick={() => disconnectDiscordMutation.mutate()}
                        className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-[var(--brand-pink)] hover:bg-[var(--brand-pink)]/10 transition-colors"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        Disconnect
                      </button>
                    </div>

                    <div>
                      <Label className="text-[var(--brand-text)] text-sm font-medium mb-2 block">Select Server</Label>
                      <Select
                        value={shareSettings.selectedServerId?.toString() || ""}
                        onValueChange={(value) => {
                          const newSettings = { ...shareSettings, selectedServerId: value ? parseInt(value) : null };
                          setShareSettings(newSettings);
                          updateSettingsMutation.mutate(newSettings);
                        }}
                      >
                        <SelectTrigger className="bg-[var(--surface-2)] border-white/6 text-[var(--brand-text)] rounded-xl">
                          <SelectValue placeholder="Choose a server to share to" />
                        </SelectTrigger>
                        <SelectContent className="bg-[var(--surface-2)] border-white/6">
                          {servers.map((server) => (
                            <SelectItem key={server.id} value={server.id.toString()}>
                              <div className="flex items-center space-x-2">
                                {server.icon && (
                                  <img 
                                    src={`https://cdn.discordapp.com/icons/${server.serverId}/${server.icon}.png`} 
                                    alt={server.name}
                                    className="w-4 h-4 rounded-full"
                                  />
                                )}
                                <span>{server.name}</span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-3">
                      <h4 className="text-sm font-semibold text-[var(--brand-text)]">Share Settings</h4>
                      
                      {[
                        { id: "share-achievements", label: "Share Achievements", desc: "Post when you unlock new badges", key: "shareAchievements" as const, icon: Trophy, color: "var(--floor-3)" },
                        { id: "share-progress", label: "Share Floor Progress", desc: "Post when you advance to a new floor", key: "shareProgress" as const, icon: Sparkles, color: "var(--brand-cyan)" },
                        { id: "share-sessions", label: "Share Practice Sessions", desc: "Post summaries after practice sessions", key: "shareSessions" as const, icon: Star, color: "var(--brand-orange)" },
                      ].map((setting) => (
                        <div key={setting.id} className="flex items-center justify-between p-4 rounded-xl surface-2 border border-white/4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `${setting.color}12` }}>
                              <setting.icon className="w-4 h-4" style={{ color: setting.color }} />
                            </div>
                            <div>
                              <Label htmlFor={setting.id} className="text-[var(--brand-text)] text-sm cursor-pointer">
                                {setting.label}
                              </Label>
                              <p className="text-[10px] text-[var(--brand-text-secondary)]">{setting.desc}</p>
                            </div>
                          </div>
                          <Switch
                            id={setting.id}
                            checked={shareSettings[setting.key]}
                            onCheckedChange={(checked) => {
                              const newSettings = { ...shareSettings, [setting.key]: checked };
                              setShareSettings(newSettings);
                              updateSettingsMutation.mutate(newSettings);
                            }}
                          />
                        </div>
                      ))}
                    </div>

                    {shareSettings.selectedServerId && (
                      <div className="p-4 rounded-xl flex items-start gap-3" style={{ background: "rgba(139, 249, 245, 0.04)", border: "1px solid rgba(139, 249, 245, 0.08)" }}>
                        <Share2 className="w-4 h-4 text-[var(--brand-cyan)] mt-0.5 shrink-0" />
                        <p className="text-xs text-[var(--brand-text-secondary)]">
                          Your VocaLift activity will be automatically shared to the selected Discord server based on your preferences.
                        </p>
                      </div>
                    )}

                    <div className="pt-4 border-t border-white/5">
                      <h4 className="text-sm font-semibold text-[var(--brand-text)] mb-3">Test Integration</h4>
                      <div className="grid grid-cols-3 gap-2">
                        {["achievement", "progress", "session"].map((type) => (
                          <button
                            key={type}
                            onClick={() => testShareMutation.mutate(type)}
                            disabled={!shareSettings.selectedServerId || testShareMutation.isPending}
                            className="btn-secondary py-2.5 rounded-xl text-xs font-medium capitalize disabled:opacity-40"
                          >
                            Test {type}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      <Dialog open={reportDialog.open} onOpenChange={(open) => setReportDialog({ ...reportDialog, open })}>
        <DialogContent className="surface-2 border-white/6 rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-[var(--brand-text)]">Report Content</DialogTitle>
            <DialogDescription className="text-[var(--brand-text-secondary)]">
              Help us maintain a positive community
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="reason" className="text-[var(--brand-text)]">Reason</Label>
              <Select value={reportReason} onValueChange={setReportReason}>
                <SelectTrigger className="bg-[var(--surface-3)] border-white/6 text-[var(--brand-text)] rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-[var(--surface-3)] border-white/6">
                  <SelectItem value="spam">Spam</SelectItem>
                  <SelectItem value="harassment">Harassment</SelectItem>
                  <SelectItem value="inappropriate">Inappropriate Content</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="description" className="text-[var(--brand-text)]">Additional Details</Label>
              <Textarea
                id="description"
                value={reportDescription}
                onChange={(e) => setReportDescription(e.target.value)}
                placeholder="Please provide more context..."
                className="bg-[var(--surface-3)] border-white/6 text-[var(--brand-text)] rounded-xl"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setReportDialog({ open: false })}
              className="border-white/6 text-[var(--brand-text-secondary)] hover:bg-white/5 rounded-xl"
            >
              Cancel
            </Button>
            <button
              onClick={() => reportContentMutation.mutate()}
              disabled={reportContentMutation.isPending}
              className="btn-primary px-4 py-2 rounded-xl text-sm font-semibold"
              style={{ background: "linear-gradient(135deg, var(--brand-pink), var(--brand-orange))" }}
            >
              Submit Report
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={createGroupDialog} onOpenChange={setCreateGroupDialog}>
        <DialogContent className="surface-2 border-white/6 rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-[var(--brand-text)]">Create a New Group</DialogTitle>
            <DialogDescription className="text-[var(--brand-text-secondary)]">
              Start a vocal community for singers with similar interests
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="group-name" className="text-[var(--brand-text)]">Group Name</Label>
              <Input
                id="group-name"
                value={newGroupForm.name}
                onChange={(e) => setNewGroupForm({ ...newGroupForm, name: e.target.value })}
                placeholder="e.g., Mixed Voice Masters"
                className="bg-[var(--surface-3)] border-white/6 text-[var(--brand-text)] rounded-xl"
              />
            </div>
            <div>
              <Label htmlFor="group-description" className="text-[var(--brand-text)]">Description</Label>
              <Textarea
                id="group-description"
                value={newGroupForm.description}
                onChange={(e) => setNewGroupForm({ ...newGroupForm, description: e.target.value })}
                placeholder="What is this group about?"
                className="bg-[var(--surface-3)] border-white/6 text-[var(--brand-text)] rounded-xl"
              />
            </div>
            <div className="flex items-center space-x-3">
              <Switch
                id="group-private"
                checked={newGroupForm.isPrivate}
                onCheckedChange={(checked) => setNewGroupForm({ ...newGroupForm, isPrivate: checked })}
              />
              <Label htmlFor="group-private" className="text-[var(--brand-text)] cursor-pointer text-sm">
                Make this group private
              </Label>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setCreateGroupDialog(false)}
              className="border-white/6 text-[var(--brand-text-secondary)] hover:bg-white/5 rounded-xl"
            >
              Cancel
            </Button>
            <button
              onClick={() => createGroupMutation.mutate()}
              disabled={!newGroupForm.name || !newGroupForm.description || createGroupMutation.isPending}
              className="btn-primary px-4 py-2 rounded-xl text-sm font-semibold disabled:opacity-40"
            >
              Create Group
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}