import { useState, useRef } from "react";
import { useParams, Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Users, Heart, MessageSquare, Upload, Video, Image, Lock, Crown, Star, ArrowLeft, Send, Edit, MoreVertical } from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// Subscription tiers
const TIERS = {
  dreamer: { name: "Dreamer", price: 0, color: "bg-[#718F94]" },
  innovator: { name: "Innovator", price: 99, color: "bg-[#8BF9F5]" },
  pioneer: { name: "Pioneer", price: 399, color: "bg-[#FFA266]", badge: "✨" }
};

// Comments section component
function CommentsSection({ postId }: { postId: number }) {
  const { data: comments = [] } = useQuery({
    queryKey: [`/api/posts/${postId}/comments`],
  });

  if (comments.length === 0) {
    return <p className="text-[#718F94] text-sm mt-2">No comments yet. Be the first to comment!</p>;
  }

  return (
    <div className="space-y-2 mt-3">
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

export default function GroupDetail() {
  const { id } = useParams();
  const groupId = parseInt(id as string);
  const [newPostContent, setNewPostContent] = useState("");
  const [selectedMedia, setSelectedMedia] = useState<File | null>(null);
  const [mediaPreview, setMediaPreview] = useState<string | null>(null);
  const [upgradeDialog, setUpgradeDialog] = useState(false);
  const [commentingOnPost, setCommentingOnPost] = useState<number | null>(null);
  const [newCommentContent, setNewCommentContent] = useState("");
  const [showCommentsFor, setShowCommentsFor] = useState<number | null>(null);
  const [editingPost, setEditingPost] = useState<number | null>(null);
  const [editPostContent, setEditPostContent] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const userId = 1; // TODO: Get from auth context
  const userTier = "dreamer"; // TODO: Get from user data

  // Fetch group details
  const { data: group, isLoading: groupLoading } = useQuery({
    queryKey: ["/api/groups", groupId],
    queryFn: async () => {
      const res = await apiRequest("GET", `/api/groups/${groupId}`);
      return res.json();
    },
  });

  // Fetch group posts
  const { data: posts = [] } = useQuery({
    queryKey: ["/api/posts", groupId, userId],
    queryFn: async () => {
      const res = await apiRequest("GET", `/api/posts?groupId=${groupId}&userId=${userId}`);
      return res.json();
    },
  });

  // Check if user is member
  const { data: membership } = useQuery({
    queryKey: [`/api/groups/${groupId}/members/${userId}`],
    queryFn: async () => {
      const res = await apiRequest("GET", `/api/groups/${groupId}/members/${userId}`);
      return res.json();
    },
  });

  // Join group mutation
  const joinGroupMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", `/api/groups/${groupId}/join`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/groups/${groupId}/members/${userId}`] });
      queryClient.invalidateQueries({ queryKey: ["/api/groups", groupId] });
      toast({
        title: "Joined group!",
        description: "You are now a member of this group.",
      });
    },
  });

  // Create post mutation
  const createPostMutation = useMutation({
    mutationFn: async () => {
      // For now, send as JSON since file upload is not implemented on backend
      const postData = {
        userId: userId,
        groupId: groupId,
        content: newPostContent,
        mediaUrl: null,
        mediaType: null
      };
      
      if (selectedMedia) {
        // Check if it's Pioneer-only content
        if (selectedMedia.type.startsWith("video/") && userTier !== "pioneer") {
          setUpgradeDialog(true);
          throw new Error("Video uploads require Pioneer tier");
        }
        // TODO: Implement file upload
        toast({
          title: "File upload coming soon",
          description: "Media uploads will be available in the next update.",
        });
      }

      return await apiRequest("POST", "/api/posts", postData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts", groupId] });
      setNewPostContent("");
      setSelectedMedia(null);
      setMediaPreview(null);
      toast({
        title: "Post created!",
        description: "Your post has been shared with the group.",
      });
    },
    onError: (error: any) => {
      if (!error.message.includes("Pioneer tier")) {
        toast({
          title: "Error",
          description: error.message,
          variant: "destructive",
        });
      }
    },
  });

  // Update post mutation
  const updatePostMutation = useMutation({
    mutationFn: async ({ id, content }: { id: number; content: string }) => {
      const response = await apiRequest("PATCH", `/api/posts/${id}`, { content, userId });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts", groupId] });
      setEditingPost(null);
      setEditPostContent("");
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

  // Like post mutation
  const likePostMutation = useMutation({
    mutationFn: async (postId: number) => {
      await apiRequest("POST", `/api/posts/${postId}/like`, { userId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts", groupId, userId] });
    },
  });

  // Unlike post mutation
  const unlikePostMutation = useMutation({
    mutationFn: async (postId: number) => {
      await apiRequest("POST", `/api/posts/${postId}/unlike`, { userId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts", groupId, userId] });
    },
  });

  // Fetch comments for a specific post
  const { data: comments = [] } = useQuery({
    queryKey: [`/api/posts/${showCommentsFor}/comments`],
    enabled: !!showCommentsFor,
    queryFn: async () => {
      const res = await apiRequest("GET", `/api/posts/${showCommentsFor}/comments`);
      return res.json();
    },
  });

  // Create comment mutation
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
      queryClient.invalidateQueries({ queryKey: ["/api/posts", groupId] });
      setNewCommentContent("");
      setCommentingOnPost(null);
      toast({
        title: "Comment posted!",
        description: "Your comment has been added.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error posting comment",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleMediaSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Check file size (60s video roughly 30MB)
      if (file.size > 30 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: "Please select a file under 30MB",
          variant: "destructive",
        });
        return;
      }

      setSelectedMedia(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setMediaPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  if (groupLoading) {
    return (
      <div className="min-h-screen bg-[#3A3A3A] p-8 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-[#8BF9F5] border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!group) {
    return (
      <div className="min-h-screen bg-[#3A3A3A] p-8">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-2xl font-bold text-[#F3F6F6] mb-4">Group not found</h1>
          <Link href="/community">
            <Button variant="outline">Back to Community</Button>
          </Link>
        </div>
      </div>
    );
  }

  const isMember = !!membership;
  const isPioneerGroup = group.name?.includes("Nick Cooper");

  return (
    <div className="min-h-screen bg-[#3A3A3A] p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Back button */}
        <Link href="/community">
          <Button variant="ghost" className="text-[#718F94] hover:text-[#8BF9F5]">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Community
          </Button>
        </Link>

        {/* Group header */}
        <Card className="bg-[#3A3A3A]/50 border-[#718F94]/20">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <h1 className="text-3xl font-bold text-[#F3F6F6]">{group.name}</h1>
                  {isPioneerGroup && (
                    <Badge className="bg-gradient-to-r from-[#FFA266] to-[#EF476F] text-white">
                      Pioneer Only ✨
                    </Badge>
                  )}
                  {group.isPrivate && <Lock className="w-5 h-5 text-[#718F94]" />}
                </div>
                <CardDescription className="text-[#718F94]">{group.description}</CardDescription>
                <div className="flex items-center gap-4 text-sm text-[#718F94]">
                  <span className="flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    {group.memberCount || 0} members
                  </span>
                  <span>Created {format(new Date(group.createdAt), "MMM d, yyyy")}</span>
                </div>
              </div>
              
              {!isMember && (
                <Button
                  onClick={() => {
                    if (isPioneerGroup && userTier !== "pioneer") {
                      setUpgradeDialog(true);
                    } else {
                      joinGroupMutation.mutate();
                    }
                  }}
                  disabled={joinGroupMutation.isPending}
                  className="bg-gradient-to-r from-[#8BF9F5] to-[#718F94] text-[#3A3A3A] hover:opacity-90"
                >
                  Join Group
                </Button>
              )}
            </div>
          </CardHeader>
        </Card>

        {/* Content tabs */}
        <Tabs defaultValue="posts" className="space-y-4">
          <TabsList className="w-full h-auto p-1 bg-[#3A3A3A]/50 border border-[#718F94]/20 flex flex-nowrap overflow-x-auto scrollbar-thin scrollbar-thumb-[#718F94] scrollbar-track-transparent">
            <TabsTrigger value="posts" className="flex-shrink-0 data-[state=active]:bg-[#8BF9F5]/20 data-[state=active]:text-[#8BF9F5] px-3 py-2 text-sm">Posts</TabsTrigger>
            <TabsTrigger value="media" className="flex-shrink-0 data-[state=active]:bg-[#8BF9F5]/20 data-[state=active]:text-[#8BF9F5] px-3 py-2 text-sm">Media</TabsTrigger>
            <TabsTrigger value="members" className="flex-shrink-0 data-[state=active]:bg-[#8BF9F5]/20 data-[state=active]:text-[#8BF9F5] px-3 py-2 text-sm">Members</TabsTrigger>
          </TabsList>

          <TabsContent value="posts" className="space-y-4">
            {/* Create post */}
            {isMember && (
              <Card className="bg-[#3A3A3A]/50 border-[#718F94]/20">
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    <Textarea
                      placeholder="Share something with the group..."
                      value={newPostContent}
                      onChange={(e) => setNewPostContent(e.target.value)}
                      className="bg-[#3A3A3A] border-[#718F94]/20 text-[#F3F6F6] min-h-[100px]"
                    />
                    
                    {mediaPreview && (
                      <div className="relative">
                        {selectedMedia?.type.startsWith("image/") ? (
                          <img src={mediaPreview} alt="Preview" className="rounded-lg max-h-64 object-cover" />
                        ) : (
                          <video src={mediaPreview} className="rounded-lg max-h-64" controls />
                        )}
                        <Button
                          size="sm"
                          variant="destructive"
                          className="absolute top-2 right-2"
                          onClick={() => {
                            setSelectedMedia(null);
                            setMediaPreview(null);
                          }}
                        >
                          Remove
                        </Button>
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      <div className="flex gap-2">
                        <Input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*,video/*"
                          onChange={handleMediaSelect}
                          className="hidden"
                        />
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => fileInputRef.current?.click()}
                          className="border-[#718F94]/20 text-[#718F94]"
                        >
                          <Image className="w-4 h-4 mr-2" />
                          Image
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            if (userTier !== "pioneer") {
                              setUpgradeDialog(true);
                            } else {
                              fileInputRef.current?.click();
                            }
                          }}
                          className="border-[#718F94]/20 text-[#718F94]"
                        >
                          <Video className="w-4 h-4 mr-2" />
                          Video {userTier !== "pioneer" && <Crown className="w-3 h-3 ml-1 text-[#FFA266]" />}
                        </Button>
                      </div>
                      <Button
                        onClick={() => createPostMutation.mutate()}
                        disabled={!newPostContent || createPostMutation.isPending}
                        className="bg-gradient-to-r from-[#8BF9F5] to-[#718F94] text-[#3A3A3A] hover:opacity-90"
                      >
                        Post
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Posts feed */}
            {posts.map((post: any) => (
              <Card key={post.id} className="bg-[#3A3A3A]/50 border-[#718F94]/20">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-3">
                    <Avatar className="w-10 h-10">
                      <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${post.userId}`} />
                      <AvatarFallback>U{post.userId}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-[#F3F6F6]">User {post.userId}</span>
                          {post.userId === 1 && (
                            <Badge className={TIERS[userTier as keyof typeof TIERS].color}>
                              {TIERS[userTier as keyof typeof TIERS].name}
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-[#718F94]">
                            {format(new Date(post.createdAt), "MMM d, h:mm a")}
                          </span>
                          {post.userId === userId && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setEditingPost(post.id);
                                setEditPostContent(post.content);
                              }}
                              className="text-[#718F94] hover:text-[#8BF9F5] h-8 w-8 p-0"
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                      {editingPost === post.id ? (
                        <div className="space-y-2">
                          <Textarea
                            value={editPostContent}
                            onChange={(e) => setEditPostContent(e.target.value)}
                            className="bg-[#3A3A3A] border-[#718F94]/20 text-[#F3F6F6] placeholder:text-[#718F94]/50"
                          />
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => updatePostMutation.mutate({ id: post.id, content: editPostContent })}
                              disabled={!editPostContent || updatePostMutation.isPending}
                              className="bg-gradient-to-r from-[#8BF9F5] to-[#718F94] text-[#3A3A3A] hover:opacity-90"
                            >
                              Save
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setEditingPost(null);
                                setEditPostContent("");
                              }}
                              className="border-[#718F94]/20 text-[#718F94] hover:bg-[#718F94]/10"
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <p className="text-[#F3F6F6]">{post.content}</p>
                      )}
                      
                      {post.mediaUrl && (
                        <div className="mt-3">
                          {post.mediaType === "image" ? (
                            <img src={post.mediaUrl} alt="Post media" className="rounded-lg max-h-96 object-cover" />
                          ) : post.mediaType === "video" ? (
                            <video src={post.mediaUrl} className="rounded-lg max-h-96 w-full" controls />
                          ) : null}
                        </div>
                      )}

                      <div className="flex items-center gap-4 pt-2">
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
                          onClick={() => {
                            if (showCommentsFor === post.id) {
                              setShowCommentsFor(null);
                            } else {
                              setShowCommentsFor(post.id);
                              setCommentingOnPost(post.id);
                            }
                          }}
                          className="text-[#718F94] hover:text-[#8BF9F5]"
                        >
                          <MessageSquare className="w-4 h-4 mr-1" />
                          {post.commentsCount || 0}
                        </Button>
                      </div>
                      
                      {/* Comments Section */}
                      {showCommentsFor === post.id && (
                        <CommentsSection postId={post.id} />
                      )}
                      
                      {/* Comment Input */}
                      {commentingOnPost === post.id && (
                        <div className="flex gap-2 mt-2">
                          <Input
                            placeholder="Add a comment..."
                            value={newCommentContent}
                            onChange={(e) => setNewCommentContent(e.target.value)}
                            onKeyPress={(e) => {
                              if (e.key === 'Enter' && newCommentContent.trim()) {
                                createCommentMutation.mutate({ postId: post.id, content: newCommentContent });
                              }
                            }}
                            className="bg-[#3A3A3A] border-[#718F94]/20 text-[#F3F6F6] placeholder:text-[#718F94]/50"
                          />
                          <Button
                            size="sm"
                            onClick={() => createCommentMutation.mutate({ postId: post.id, content: newCommentContent })}
                            disabled={!newCommentContent.trim() || createCommentMutation.isPending}
                            className="bg-gradient-to-r from-[#8BF9F5] to-[#718F94] text-[#3A3A3A] hover:opacity-90"
                          >
                            <Send className="w-4 h-4" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="media" className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {posts
              .filter((post: any) => post.mediaUrl)
              .map((post: any) => (
                <div key={post.id} className="relative group">
                  {post.mediaType === "image" ? (
                    <img
                      src={post.mediaUrl}
                      alt="Media"
                      className="w-full aspect-square object-cover rounded-lg"
                    />
                  ) : (
                    <video
                      src={post.mediaUrl}
                      className="w-full aspect-square object-cover rounded-lg"
                    />
                  )}
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center">
                    <div className="text-white text-center">
                      <div className="flex items-center gap-2 text-sm">
                        <Heart className="w-4 h-4" />
                        {post.likesCount || 0}
                        <MessageSquare className="w-4 h-4 ml-2" />
                        {post.commentsCount || 0}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
          </TabsContent>

          <TabsContent value="members">
            <Card className="bg-[#3A3A3A]/50 border-[#718F94]/20">
              <CardContent className="pt-6">
                <p className="text-[#718F94]">Member list coming soon...</p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Upgrade dialog */}
        <Dialog open={upgradeDialog} onOpenChange={setUpgradeDialog}>
          <DialogContent className="bg-[#3A3A3A] border-[#718F94]/20">
            <DialogHeader>
              <DialogTitle className="text-[#F3F6F6] text-xl">Upgrade to Pioneer</DialogTitle>
              <DialogDescription className="text-[#718F94] space-y-4">
                <p>This feature requires a Pioneer subscription.</p>
                <div className="bg-gradient-to-br from-[#FFA266]/20 to-[#EF476F]/20 p-6 rounded-lg space-y-3">
                  <h3 className="text-[#F3F6F6] font-semibold text-lg flex items-center gap-2">
                    Pioneer Tier <span className="text-2xl">✨</span>
                  </h3>
                  <p className="text-[#F3F6F6] text-2xl font-bold">$399/month</p>
                  <ul className="space-y-2 text-[#F3F6F6]">
                    <li className="flex items-center gap-2">
                      <Star className="w-4 h-4 text-[#FFA266]" />
                      Upload 60-second videos
                    </li>
                    <li className="flex items-center gap-2">
                      <Star className="w-4 h-4 text-[#FFA266]" />
                      Weekly group calls with Nick Cooper
                    </li>
                    <li className="flex items-center gap-2">
                      <Star className="w-4 h-4 text-[#FFA266]" />
                      Exclusive Pioneer-only groups
                    </li>
                    <li className="flex items-center gap-2">
                      <Star className="w-4 h-4 text-[#FFA266]" />
                      Priority support and feedback
                    </li>
                  </ul>
                </div>
              </DialogDescription>
            </DialogHeader>
            <div className="flex gap-3 mt-4">
              <Button
                onClick={() => setUpgradeDialog(false)}
                variant="outline"
                className="flex-1"
              >
                Maybe Later
              </Button>
              <Button
                onClick={() => {
                  // TODO: Implement Stripe subscription
                  toast({
                    title: "Coming soon!",
                    description: "Subscription upgrades will be available shortly.",
                  });
                }}
                className="flex-1 bg-gradient-to-r from-[#FFA266] to-[#EF476F] text-white hover:opacity-90"
              >
                Upgrade Now
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}