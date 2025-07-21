import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Users, Trophy, Target, MessageSquare, Heart, TrendingUp, Star, MoreVertical, Flag } from "lucide-react";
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

export default function Community() {
  const [selectedGroupId, setSelectedGroupId] = useState<number | null>(null);
  const [newPostContent, setNewPostContent] = useState("");
  const [reportDialog, setReportDialog] = useState<{ open: boolean; postId?: number; commentId?: number }>({ open: false });
  const [reportReason, setReportReason] = useState("spam");
  const [reportDescription, setReportDescription] = useState("");
  const { toast } = useToast();
  const userId = 1; // TODO: Get from auth context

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
    queryKey: ["/api/posts", selectedGroupId],
    queryFn: async () => {
      const url = selectedGroupId ? `/api/posts?groupId=${selectedGroupId}` : "/api/posts";
      const res = await apiRequest("GET", url);
      return res.json();
    },
  });

  // Fetch user's badges
  const { data: userBadges = [] } = useQuery({
    queryKey: [`/api/users/${userId}/badges`],
  });

  // Join group mutation
  const joinGroupMutation = useMutation({
    mutationFn: async (groupId: number) => {
      const res = await apiRequest("POST", `/api/groups/${groupId}/join`, { userId });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/groups"] });
      queryClient.invalidateQueries({ queryKey: [`/api/users/${userId}/groups`] });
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
        <TabsList className="grid w-full grid-cols-4 bg-[#3A3A3A]/50 border border-[#718F94]/20">
          <TabsTrigger value="groups" className="data-[state=active]:bg-[#8BF9F5]/20 data-[state=active]:text-[#8BF9F5]">
            <Users className="w-4 h-4 mr-2" />
            Groups
          </TabsTrigger>
          <TabsTrigger value="feed" className="data-[state=active]:bg-[#8BF9F5]/20 data-[state=active]:text-[#8BF9F5]">
            <MessageSquare className="w-4 h-4 mr-2" />
            Feed
          </TabsTrigger>
          <TabsTrigger value="challenges" className="data-[state=active]:bg-[#8BF9F5]/20 data-[state=active]:text-[#8BF9F5]">
            <Target className="w-4 h-4 mr-2" />
            Challenges
          </TabsTrigger>
          <TabsTrigger value="achievements" className="data-[state=active]:bg-[#8BF9F5]/20 data-[state=active]:text-[#8BF9F5]">
            <Trophy className="w-4 h-4 mr-2" />
            Achievements
          </TabsTrigger>
        </TabsList>

        <TabsContent value="groups" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {groups.map((group: any) => (
              <Card key={group.id} className="bg-[#3A3A3A]/50 border-[#718F94]/20 hover:border-[#8BF9F5]/50 transition-colors">
                <CardHeader>
                  <CardTitle className="text-[#F3F6F6]">{group.name}</CardTitle>
                  <CardDescription className="text-[#718F94]">{group.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-2">
                      <Users className="w-4 h-4 text-[#718F94]" />
                      <span className="text-sm text-[#718F94]">{group.memberCount} members</span>
                    </div>
                    <Badge variant="outline" className="border-[#718F94]/50 text-[#8BF9F5]">
                      {group.category}
                    </Badge>
                  </div>
                  {isUserInGroup(group.id) ? (
                    <Button
                      variant="outline"
                      className="w-full border-[#8BF9F5] text-[#8BF9F5] hover:bg-[#8BF9F5]/10"
                      onClick={() => setSelectedGroupId(group.id)}
                    >
                      View Group
                    </Button>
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
                </CardHeader>
                <CardContent>
                  <p className="text-[#F3F6F6] mb-4">{post.content}</p>
                  <div className="flex items-center space-x-4">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-[#718F94] hover:text-[#EF476F]"
                    >
                      <Heart className="w-4 h-4 mr-1" />
                      {post.likesCount}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-[#718F94] hover:text-[#8BF9F5]"
                    >
                      <MessageSquare className="w-4 h-4 mr-1" />
                      {post.commentsCount}
                    </Button>
                  </div>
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
            {userBadges.map((userBadge: any) => (
              <Card key={userBadge.badgeId} className="bg-[#3A3A3A]/50 border-[#718F94]/20 text-center">
                <CardContent className="pt-6">
                  <div className="w-16 h-16 mx-auto mb-3 bg-gradient-to-br from-[#8BF9F5] to-[#718F94] rounded-full flex items-center justify-center">
                    <Trophy className="w-8 h-8 text-[#3A3A3A]" />
                  </div>
                  <h3 className="font-medium text-[#F3F6F6] mb-1">Badge {userBadge.badgeId}</h3>
                  <p className="text-xs text-[#718F94]">
                    {format(new Date(userBadge.awardedAt), "MMM d, yyyy")}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}