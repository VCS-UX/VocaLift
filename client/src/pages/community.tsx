import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Users, Trophy, Target, MessageSquare, Heart, TrendingUp, Star, MoreVertical, Flag, Bot, CheckCircle, ExternalLink, Settings, Share2, XCircle, Edit, Send } from "lucide-react";
import { format } from "date-fns";
import { apiRequest } from "@/lib/queryClient";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { Plus } from "lucide-react";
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

// Comments section component
function CommentsSection({ postId }: { postId: number }) {
  const { data: comments = [] } = useQuery<any[]>({
    queryKey: [`/api/posts/${postId}/comments`],
  });

  if (comments.length === 0) {
    return <p className="text-[#718F94] text-sm">No comments yet. Be the first to comment!</p>;
  }

  return (
    <div className="space-y-2">
      {comments.map((comment: any) => (
        <div key={comment.id} className="bg-[#3A3A3A]/30 rounded-lg p-3">
          <div className="flex items-start gap-2">
            <Avatar className="w-8 h-8">
              <AvatarFallback className="bg-[#718F94] text-[#3A3A3A] text-xs">
                U{comment.userId}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-[#F3F6F6]">
                  User {comment.userId}
                </span>
                <span className="text-xs text-[#718F94]">
                  {format(new Date(comment.createdAt), "MMM d, h:mm a")}
                </span>
              </div>
              <p className="text-sm text-[#F3F6F6] mt-1">{comment.content}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Community() {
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
  const userId = 1; // TODO: Get from auth context
  
  // Discord state
  const [shareSettings, setShareSettings] = useState({
    shareAchievements: true,
    shareProgress: true,
    shareSessions: false,
    selectedServerId: null as number | null
  });

  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<any>(null);
  const [editContent, setEditContent] = useState("");
  const [showCommentsFor, setShowCommentsFor] = useState<number | null>(null);
  const [newComment, setNewComment] = useState("");

  // Fetch groups
  const { data: groups = [] } = useQuery({
    queryKey: ["/api/groups"],
  });

  // Fetch user's groups
  const { data: userGroups = [] } = useQuery({
    queryKey: [`/api/users/${userId}/groups`],
  });

  // Fetch challenges
  const { data: challenges = [] } = useQuery({
    queryKey: ["/api/challenges"],
  });

  // Fetch user's challenges
  const { data: userChallenges = [] } = useQuery({
    queryKey: [`/api/users/${userId}/challenges`],
  });

  // Fetch posts for selected group
  const { data: posts = [] } = useQuery({
    queryKey: ["/api/posts", selectedGroupId, userId],
    queryFn: async () => {
      const url = selectedGroupId 
        ? `/api/posts?groupId=${selectedGroupId}&userId=${userId}` 
        : `/api/posts?userId=${userId}`;
      const res = await apiRequest("GET", url);
      return res.json();
    },
  });

  // Fetch user's badges
  const { data: userBadges = [] } = useQuery({
    queryKey: [`/api/users/${userId}/badges`],
  });

  // Fetch all badges
  const { data: allBadges = [] } = useQuery({
    queryKey: ["/api/badges"],
  });

  // Discord queries
  const { data: discordConnection, isLoading: connectionLoading } = useQuery<DiscordConnection>({
    queryKey: [`/api/discord/connection/${userId}`],
  });

  const { data: servers = [] } = useQuery<DiscordServer[]>({
    queryKey: ["/api/discord/servers"],
    enabled: !!discordConnection,
  });

  const { data: discordSettings } = useQuery<DiscordShareSettings>({
    queryKey: [`/api/discord/settings/${userId}`],
  });

  // Update share settings when they load
  useEffect(() => {
    if (discordSettings) {
      setShareSettings({
        shareAchievements: discordSettings.shareAchievements,
        shareProgress: discordSettings.shareProgress,
        shareSessions: discordSettings.shareSessions,
        selectedServerId: discordSettings.selectedServerId,
      });
    }
  }, [discordSettings]);

  // Join group mutation
  const joinGroupMutation = useMutation({
    mutationFn: async (groupId: number) => {
      const res = await apiRequest("POST", `/api/groups/${groupId}/join`, { userId });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/groups"] });
      queryClient.invalidateQueries({ queryKey: [`/api/users/${userId}/groups`] });
      toast({
        title: "Joined group!",
        description: "You are now a member of this group.",
      });
    },
    onError: () => {
      toast({
        title: "Failed to join group",
        description: "Please try again later.",
        variant: "destructive",
      });
    },
  });



  // Create post mutation
  const createPostMutation = useMutation({
    mutationFn: async (content: string) => {
      const res = await apiRequest("POST", "/api/posts", {
        userId,
        groupId: selectedGroupId,
        content,
        type: "text",
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts", selectedGroupId] });
      setNewPostContent("");
    },
  });

  const updatePostMutation = useMutation({
    mutationFn: async ({ id, content }: { id: number; content: string }) => {
      const response = await apiRequest("PATCH", `/api/posts/${id}`, { content, userId });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      setEditDialogOpen(false);
      setEditingPost(null);
      toast({
        title: "Post updated",
        description: "Your post has been successfully updated.",
      });
    },
    onError: () => {
      toast({
        title: "Failed to update post",
        description: "Please try again later.",
        variant: "destructive",
      });
    },
  });

  const likePostMutation = useMutation({
    mutationFn: async (postId: number) => {
      await apiRequest("POST", `/api/posts/${postId}/like`, { userId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts", selectedGroupId, userId] });
    },
  });

  const unlikePostMutation = useMutation({
    mutationFn: async (postId: number) => {
      await apiRequest("POST", `/api/posts/${postId}/unlike`, { userId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts", selectedGroupId, userId] });
    },
  });

  const createCommentMutation = useMutation({
    mutationFn: async ({ postId, content }: { postId: number; content: string }) => {
      return await apiRequest("POST", "/api/comments", {
        postId,
        userId,
        content,
      });
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [`/api/posts/${variables.postId}/comments`] });
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      setNewComment("");
      toast({
        title: "Comment posted!",
        description: "Your comment has been added.",
      });
    },
  });

  // Join challenge mutation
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
        reporterId: userId,
        postId: reportDialog.postId,
        commentId: reportDialog.commentId,
        reason: reportReason,
        description: reportDescription,
      });
    },
    onSuccess: () => {
      toast({ title: "Report submitted successfully" });
      setReportDialog({ open: false });
      setReportReason("spam");
      setReportDescription("");
    },
    onError: () => {
      toast({ 
        title: "Failed to submit report", 
        description: "Please try again later",
        variant: "destructive" 
      });
    }
  });

  const createGroupMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/groups", {
        ...newGroupForm,
        creatorId: userId,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/groups"] });
      toast({ title: "Group created successfully!" });
      setCreateGroupDialog(false);
      setNewGroupForm({
        name: "",
        description: "",
        tags: [],
        isPrivate: false,
        maxMembers: 100
      });
    },
    onError: () => {
      toast({ 
        title: "Failed to create group", 
        description: "Please check your input and try again",
        variant: "destructive" 
      });
    }
  });

  // Discord mutations
  const connectDiscordMutation = useMutation({
    mutationFn: async () => {
      window.location.href = "/api/discord/auth";
    },
  });

  const disconnectDiscordMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", `/api/discord/connection/${userId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/discord/connection/${userId}`] });
      toast({ title: "Discord disconnected successfully" });
    },
  });

  const updateSettingsMutation = useMutation({
    mutationFn: async (newSettings: typeof shareSettings) => {
      await apiRequest("PUT", `/api/discord/settings/${userId}`, newSettings);
    },
    onSuccess: () => {
      toast({ title: "Share settings updated" });
    },
  });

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
        description: "Make sure Discord is connected and a server is selected",
        variant: "destructive" 
      });
    },
  });

  const isUserInGroup = (groupId: number) => {
    return userGroups.some((group: any) => group.id === groupId);
  };

  const getUserChallengeProgress = (challengeId: number) => {
    const participant = userChallenges.find((p: any) => p.challengeId === challengeId);
    return participant?.progress || 0;
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#F3F6F6] mb-2">Community</h1>
        <p className="text-[#718F94]">Connect with fellow singers and challenge yourself</p>
      </div>

      <Tabs defaultValue="groups" className="space-y-6">
        <TabsList className="w-full h-auto p-1 bg-[#3A3A3A]/50 border border-[#718F94]/20 flex flex-nowrap overflow-x-auto scrollbar-thin scrollbar-thumb-[#718F94] scrollbar-track-transparent">
          <TabsTrigger value="groups" className="flex-shrink-0 data-[state=active]:bg-[#8BF9F5]/20 data-[state=active]:text-[#8BF9F5] flex items-center px-3 py-2 text-sm">
            <Users className="w-4 h-4 sm:mr-2" />
            <span className="hidden sm:inline">Groups</span>
          </TabsTrigger>
          <TabsTrigger value="feed" className="flex-shrink-0 data-[state=active]:bg-[#8BF9F5]/20 data-[state=active]:text-[#8BF9F5] flex items-center px-3 py-2 text-sm">
            <MessageSquare className="w-4 h-4 sm:mr-2" />
            <span className="hidden sm:inline">Feed</span>
          </TabsTrigger>
          <TabsTrigger value="challenges" className="flex-shrink-0 data-[state=active]:bg-[#8BF9F5]/20 data-[state=active]:text-[#8BF9F5] flex items-center px-3 py-2 text-sm">
            <Target className="w-4 h-4 sm:mr-2" />
            <span className="hidden sm:inline">Challenges</span>
          </TabsTrigger>
          <TabsTrigger value="achievements" className="flex-shrink-0 data-[state=active]:bg-[#8BF9F5]/20 data-[state=active]:text-[#8BF9F5] flex items-center px-3 py-2 text-sm">
            <Trophy className="w-4 h-4 sm:mr-2" />
            <span className="hidden sm:inline">Achievements</span>
          </TabsTrigger>
          <TabsTrigger value="discord" className="flex-shrink-0 data-[state=active]:bg-[#7289DA]/20 data-[state=active]:text-[#7289DA] flex items-center px-3 py-2 text-sm">
            <SiDiscord className="w-4 h-4 sm:mr-2" />
            <span className="hidden sm:inline">Discord</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="groups" className="space-y-4">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-semibold text-[#F3F6F6]">Vocal Groups</h2>
            <Button
              onClick={() => setCreateGroupDialog(true)}
              className="bg-gradient-to-r from-[#8BF9F5] to-[#718F94] text-[#3A3A3A] hover:opacity-90"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Group
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {groups.map((group: any) => (
              <Card key={group.id} className="bg-[#3A3A3A]/50 border-[#718F94]/20 hover:border-[#8BF9F5]/50 transition-colors">
                <CardHeader>
                  <CardTitle className="text-[#F3F6F6]">{group.name}</CardTitle>
                  <CardDescription className="text-[#718F94] line-clamp-2">
                    {group.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-2">
                      <Users className="w-4 h-4 text-[#718F94]" />
                      <span className="text-sm text-[#718F94]">{group.memberCount} members</span>
                    </div>
                    {group.tags && group.tags.length > 0 && (
                      <Badge variant="outline" className="border-[#718F94]/50 text-[#8BF9F5]">
                        {group.tags[0]}
                      </Badge>
                    )}
                  </div>
                  {isUserInGroup(group.id) ? (
                    <Link href={`/group/${group.id}`}>
                      <Button
                        variant="outline"
                        className="w-full border-[#8BF9F5] text-[#8BF9F5] hover:bg-[#8BF9F5]/10"
                      >
                        View Group
                      </Button>
                    </Link>
                  ) : (
                    <Button
                      className="w-full bg-gradient-to-r from-[#8BF9F5] to-[#718F94] text-[#3A3A3A] hover:opacity-90"
                      onClick={() => joinGroupMutation.mutate(group.id)}
                      disabled={joinGroupMutation.isPending}
                    >
                      Join Group
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="feed" className="space-y-4">
          {selectedGroupId && (
            <Card className="bg-[#3A3A3A]/50 border-[#718F94]/20 mb-6">
              <CardHeader>
                <CardTitle className="text-[#F3F6F6]">Create a Post</CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea
                  placeholder="Share your vocal journey..."
                  value={newPostContent}
                  onChange={(e) => setNewPostContent(e.target.value)}
                  className="mb-4 bg-[#3A3A3A] border-[#718F94]/20 text-[#F3F6F6] placeholder:text-[#718F94]/50"
                />
                <Button
                  className="bg-gradient-to-r from-[#8BF9F5] to-[#718F94] text-[#3A3A3A] hover:opacity-90"
                  onClick={() => createPostMutation.mutate(newPostContent)}
                  disabled={!newPostContent || createPostMutation.isPending}
                >
                  Post
                </Button>
              </CardContent>
            </Card>
          )}

          <div className="space-y-4">
            {posts.map((post: any) => (
              <Card key={post.id} className="bg-[#3A3A3A]/50 border-[#718F94]/20">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Avatar>
                        <AvatarFallback className="bg-[#718F94] text-[#3A3A3A]">
                          {post.userId === 1 ? "DU" : "U"}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-medium text-[#F3F6F6]">
                          {post.userId === 1 ? "Demo User" : `User ${post.userId}`}
                        </p>
                        <p className="text-xs text-[#718F94]">
                          {format(new Date(post.createdAt), "MMM d, yyyy")}
                        </p>
                      </div>
                    </div>
                    {post.userId === userId && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="text-[#718F94]">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="bg-[#3A3A3A] border-[#718F94]/20">
                          <DropdownMenuItem
                            className="text-[#F3F6F6] hover:bg-[#718F94]/10 cursor-pointer"
                            onClick={() => {
                              setEditingPost(post);
                              setEditContent(post.content);
                              setEditDialogOpen(true);
                            }}
                          >
                            <Edit className="w-4 h-4 mr-2" />
                            Edit
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-[#F3F6F6] mb-4">{post.content}</p>
                  <div className="flex items-center space-x-4">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        if (post.isLikedByUser) {
                          unlikePostMutation.mutate(post.id);
                        } else {
                          likePostMutation.mutate(post.id);
                        }
                      }}
                      className={`${post.isLikedByUser ? 'text-[#EF476F]' : 'text-[#718F94]'} hover:text-[#EF476F]`}
                    >
                      <Heart className={`w-4 h-4 mr-1 ${post.isLikedByUser ? 'fill-current' : ''}`} />
                      {post.likesCount || 0}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowCommentsFor(showCommentsFor === post.id ? null : post.id)}
                      className="text-[#718F94] hover:text-[#8BF9F5]"
                    >
                      <MessageSquare className="w-4 h-4 mr-1" />
                      {post.commentsCount || 0}
                    </Button>
                  </div>
                  
                  {/* Comments Section */}
                  {showCommentsFor === post.id && (
                    <div className="mt-4 space-y-3">
                      <div className="flex gap-2">
                        <Input
                          placeholder="Add a comment..."
                          value={newComment}
                          onChange={(e) => setNewComment(e.target.value)}
                          className="bg-[#3A3A3A] border-[#718F94]/20 text-[#F3F6F6] placeholder:text-[#718F94]/50"
                          onKeyPress={(e) => {
                            if (e.key === 'Enter' && newComment.trim()) {
                              createCommentMutation.mutate({ postId: post.id, content: newComment });
                            }
                          }}
                        />
                        <Button
                          size="sm"
                          onClick={() => createCommentMutation.mutate({ postId: post.id, content: newComment })}
                          disabled={!newComment.trim() || createCommentMutation.isPending}
                          className="bg-gradient-to-r from-[#8BF9F5] to-[#718F94] text-[#3A3A3A] hover:opacity-90"
                        >
                          <Send className="w-4 h-4" />
                        </Button>
                      </div>
                      
                      {/* Display existing comments */}
                      <CommentsSection postId={post.id} />
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="challenges" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {challenges.map((challenge: any) => {
              const progress = getUserChallengeProgress(challenge.id);
              const isJoined = userChallenges.some((p: any) => p.challengeId === challenge.id);
              const daysLeft = Math.ceil((new Date(challenge.endDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));

              return (
                <Card key={challenge.id} className="bg-[#3A3A3A]/50 border-[#718F94]/20">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-[#F3F6F6]">{challenge.title}</CardTitle>
                        <CardDescription className="text-[#718F94]">{challenge.description}</CardDescription>
                      </div>
                      <Badge className="bg-[#FFA266]/20 text-[#FFA266] border-[#FFA266]/50">
                        {challenge.rewardPoints} pts
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex justify-between text-sm">
                        <span className="text-[#718F94]">{challenge.participantCount} participants</span>
                        <span className="text-[#718F94]">{daysLeft} days left</span>
                      </div>
                      
                      {isJoined && (
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="text-[#F3F6F6]">Your Progress</span>
                            <span className="text-[#8BF9F5]">{progress}%</span>
                          </div>
                          <Progress value={progress} className="h-2" />
                        </div>
                      )}

                      {!isJoined && (
                        <Button
                          className="w-full bg-gradient-to-r from-[#8BF9F5] to-[#718F94] text-[#3A3A3A] hover:opacity-90"
                          onClick={() => joinChallengeMutation.mutate(challenge.id)}
                          disabled={joinChallengeMutation.isPending}
                        >
                          Join Challenge
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="achievements" className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {userBadges.map((userBadge: any) => {
              const badge = allBadges.find((b: any) => b.id === userBadge.badgeId);
              return (
                <Card key={userBadge.badgeId} className="bg-[#3A3A3A]/50 border-[#718F94]/20 text-center">
                  <CardContent className="pt-6">
                    <div className="w-16 h-16 mx-auto mb-3 bg-gradient-to-br from-[#8BF9F5] to-[#718F94] rounded-full flex items-center justify-center text-2xl">
                      {badge?.iconUrl || "🏆"}
                    </div>
                    <h3 className="font-medium text-[#F3F6F6] mb-1">{badge?.name || `Badge ${userBadge.badgeId}`}</h3>
                    <p className="text-xs text-[#718F94] mb-2">
                      {badge?.description || "Achievement unlocked!"}
                    </p>
                    <p className="text-xs text-[#718F94]/60">
                      Earned {format(new Date(userBadge.earnedAt), "MMM d, yyyy")}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="discord" className="space-y-4">
          <Card className="bg-[#3A3A3A]/50 border-[#718F94]/20">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <SiDiscord className="w-8 h-8 text-[#7289DA]" />
                  <div>
                    <CardTitle className="text-[#F3F6F6]">Discord Integration</CardTitle>
                    <CardDescription className="text-[#718F94]">
                      Share your vocal journey with the Discord community
                    </CardDescription>
                  </div>
                </div>
                {discordConnection && (
                  <Badge className="bg-[#7289DA]/20 text-[#7289DA] border-[#7289DA]/50">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    Connected
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {!discordConnection ? (
                <div className="text-center py-8">
                  <Bot className="w-16 h-16 text-[#718F94] mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-[#F3F6F6] mb-2">
                    Connect Your Discord Account
                  </h3>
                  <p className="text-[#718F94] mb-6 max-w-md mx-auto">
                    Share your achievements, progress, and practice sessions with your Discord community automatically.
                  </p>
                  <Button
                    onClick={() => connectDiscordMutation.mutate()}
                    className="bg-[#7289DA] hover:bg-[#7289DA]/90 text-white"
                  >
                    <SiDiscord className="w-4 h-4 mr-2" />
                    Connect Discord
                  </Button>
                </div>
              ) : (
                <>
                  <div className="flex items-center space-x-4 p-4 bg-[#7289DA]/10 rounded-lg">
                    <Avatar>
                      <AvatarImage src={discordConnection.avatar ? `https://cdn.discordapp.com/avatars/${discordConnection.discordId}/${discordConnection.avatar}.png` : undefined} />
                      <AvatarFallback className="bg-[#7289DA] text-white">
                        {discordConnection.username[0].toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <p className="font-medium text-[#F3F6F6]">
                        {discordConnection.username}
                        {discordConnection.discriminator && `#${discordConnection.discriminator}`}
                      </p>
                      <p className="text-sm text-[#718F94]">Discord ID: {discordConnection.discordId}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => disconnectDiscordMutation.mutate()}
                      className="text-[#EF476F] hover:text-[#EF476F]/80"
                    >
                      <XCircle className="w-4 h-4 mr-1" />
                      Disconnect
                    </Button>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <Label className="text-[#F3F6F6] mb-2">Select Server</Label>
                      <Select
                        value={shareSettings.selectedServerId?.toString() || ""}
                        onValueChange={(value) => {
                          const newSettings = { ...shareSettings, selectedServerId: value ? parseInt(value) : null };
                          setShareSettings(newSettings);
                          updateSettingsMutation.mutate(newSettings);
                        }}
                      >
                        <SelectTrigger className="bg-[#3A3A3A] border-[#718F94]/20 text-[#F3F6F6]">
                          <SelectValue placeholder="Choose a server to share to" />
                        </SelectTrigger>
                        <SelectContent className="bg-[#3A3A3A] border-[#718F94]/20">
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
                      <h4 className="text-sm font-medium text-[#F3F6F6]">Share Settings</h4>
                      
                      <div className="flex items-center justify-between p-3 bg-[#3A3A3A] rounded-lg">
                        <div className="space-y-1">
                          <Label htmlFor="share-achievements" className="text-[#F3F6F6] cursor-pointer">
                            Share Achievements
                          </Label>
                          <p className="text-xs text-[#718F94]">Post when you unlock new badges</p>
                        </div>
                        <Switch
                          id="share-achievements"
                          checked={shareSettings.shareAchievements}
                          onCheckedChange={(checked) => {
                            const newSettings = { ...shareSettings, shareAchievements: checked };
                            setShareSettings(newSettings);
                            updateSettingsMutation.mutate(newSettings);
                          }}
                        />
                      </div>

                      <div className="flex items-center justify-between p-3 bg-[#3A3A3A] rounded-lg">
                        <div className="space-y-1">
                          <Label htmlFor="share-progress" className="text-[#F3F6F6] cursor-pointer">
                            Share Floor Progress
                          </Label>
                          <p className="text-xs text-[#718F94]">Post when you advance to a new floor</p>
                        </div>
                        <Switch
                          id="share-progress"
                          checked={shareSettings.shareProgress}
                          onCheckedChange={(checked) => {
                            const newSettings = { ...shareSettings, shareProgress: checked };
                            setShareSettings(newSettings);
                            updateSettingsMutation.mutate(newSettings);
                          }}
                        />
                      </div>

                      <div className="flex items-center justify-between p-3 bg-[#3A3A3A] rounded-lg">
                        <div className="space-y-1">
                          <Label htmlFor="share-sessions" className="text-[#F3F6F6] cursor-pointer">
                            Share Practice Sessions
                          </Label>
                          <p className="text-xs text-[#718F94]">Post summaries after practice sessions</p>
                        </div>
                        <Switch
                          id="share-sessions"
                          checked={shareSettings.shareSessions}
                          onCheckedChange={(checked) => {
                            const newSettings = { ...shareSettings, shareSessions: checked };
                            setShareSettings(newSettings);
                            updateSettingsMutation.mutate(newSettings);
                          }}
                        />
                      </div>
                    </div>

                    {shareSettings.selectedServerId && (
                      <Alert className="bg-[#3A3A3A] border-[#718F94]/20">
                        <Share2 className="h-4 w-4 text-[#8BF9F5]" />
                        <AlertDescription className="text-[#718F94]">
                          Your VocaLift activity will be automatically shared to the selected Discord server based on your preferences.
                        </AlertDescription>
                      </Alert>
                    )}

                    <div className="pt-4 border-t border-[#718F94]/20">
                      <h4 className="text-sm font-medium text-[#F3F6F6] mb-3">Test Integration</h4>
                      <div className="grid grid-cols-3 gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => testShareMutation.mutate('achievement')}
                          disabled={!shareSettings.selectedServerId || testShareMutation.isPending}
                          className="border-[#718F94]/20 text-[#8BF9F5] hover:bg-[#8BF9F5]/10"
                        >
                          Test Achievement
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => testShareMutation.mutate('progress')}
                          disabled={!shareSettings.selectedServerId || testShareMutation.isPending}
                          className="border-[#718F94]/20 text-[#8BF9F5] hover:bg-[#8BF9F5]/10"
                        >
                          Test Progress
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => testShareMutation.mutate('session')}
                          disabled={!shareSettings.selectedServerId || testShareMutation.isPending}
                          className="border-[#718F94]/20 text-[#8BF9F5] hover:bg-[#8BF9F5]/10"
                        >
                          Test Session
                        </Button>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Report Dialog */}
      <Dialog open={reportDialog.open} onOpenChange={(open) => setReportDialog({ ...reportDialog, open })}>
        <DialogContent className="bg-[#3A3A3A] border-[#718F94]/20">
          <DialogHeader>
            <DialogTitle className="text-[#F3F6F6]">Report Content</DialogTitle>
            <DialogDescription className="text-[#718F94]">
              Help us maintain a positive community
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="reason" className="text-[#F3F6F6]">Reason</Label>
              <Select value={reportReason} onValueChange={setReportReason}>
                <SelectTrigger className="bg-[#3A3A3A] border-[#718F94]/20 text-[#F3F6F6]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-[#3A3A3A] border-[#718F94]/20">
                  <SelectItem value="spam">Spam</SelectItem>
                  <SelectItem value="harassment">Harassment</SelectItem>
                  <SelectItem value="inappropriate">Inappropriate Content</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="description" className="text-[#F3F6F6]">Additional Details</Label>
              <Textarea
                id="description"
                value={reportDescription}
                onChange={(e) => setReportDescription(e.target.value)}
                placeholder="Please provide more context..."
                className="bg-[#3A3A3A] border-[#718F94]/20 text-[#F3F6F6]"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setReportDialog({ open: false })}
              className="border-[#718F94]/20 text-[#718F94] hover:bg-[#718F94]/10"
            >
              Cancel
            </Button>
            <Button
              onClick={() => reportContentMutation.mutate()}
              disabled={reportContentMutation.isPending}
              className="bg-gradient-to-r from-[#EF476F] to-[#FFA266] text-[#3A3A3A] hover:opacity-90"
            >
              Submit Report
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Group Dialog */}
      <Dialog open={createGroupDialog} onOpenChange={setCreateGroupDialog}>
        <DialogContent className="bg-[#3A3A3A] border-[#718F94]/20">
          <DialogHeader>
            <DialogTitle className="text-[#F3F6F6]">Create a New Group</DialogTitle>
            <DialogDescription className="text-[#718F94]">
              Start a vocal community for singers with similar interests
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="group-name" className="text-[#F3F6F6]">Group Name</Label>
              <Input
                id="group-name"
                value={newGroupForm.name}
                onChange={(e) => setNewGroupForm({ ...newGroupForm, name: e.target.value })}
                placeholder="e.g., Mixed Voice Masters"
                className="bg-[#3A3A3A] border-[#718F94]/20 text-[#F3F6F6]"
              />
            </div>
            <div>
              <Label htmlFor="group-description" className="text-[#F3F6F6]">Description</Label>
              <Textarea
                id="group-description"
                value={newGroupForm.description}
                onChange={(e) => setNewGroupForm({ ...newGroupForm, description: e.target.value })}
                placeholder="What is this group about?"
                className="bg-[#3A3A3A] border-[#718F94]/20 text-[#F3F6F6]"
              />
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="group-private"
                checked={newGroupForm.isPrivate}
                onChange={(e) => setNewGroupForm({ ...newGroupForm, isPrivate: e.target.checked })}
                className="rounded border-[#718F94]/20"
              />
              <Label htmlFor="group-private" className="text-[#F3F6F6] cursor-pointer">
                Make this group private
              </Label>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setCreateGroupDialog(false)}
              className="border-[#718F94]/20 text-[#718F94] hover:bg-[#718F94]/10"
            >
              Cancel
            </Button>
            <Button
              onClick={() => createGroupMutation.mutate(newGroupForm)}
              disabled={!newGroupForm.name || !newGroupForm.description || createGroupMutation.isPending}
              className="bg-gradient-to-r from-[#8BF9F5] to-[#718F94] text-[#3A3A3A] hover:opacity-90"
            >
              Create Group
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Post Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="bg-[#3A3A3A] border-[#718F94]/20">
          <DialogHeader>
            <DialogTitle className="text-[#F3F6F6]">Edit Post</DialogTitle>
            <DialogDescription className="text-[#718F94]">
              Make changes to your post
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="edit-content" className="text-[#F3F6F6]">Content</Label>
              <Textarea
                id="edit-content"
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                placeholder="Update your post..."
                className="bg-[#3A3A3A] border-[#718F94]/20 text-[#F3F6F6] min-h-[100px]"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setEditDialogOpen(false)}
              className="border-[#718F94]/20 text-[#718F94] hover:bg-[#718F94]/10"
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (editingPost) {
                  updatePostMutation.mutate({ id: editingPost.id, content: editContent });
                }
              }}
              disabled={!editContent || updatePostMutation.isPending}
              className="bg-gradient-to-r from-[#8BF9F5] to-[#718F94] text-[#3A3A3A] hover:opacity-90"
            >
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}