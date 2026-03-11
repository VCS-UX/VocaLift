import { useState, useRef } from "react";
import { useParams, Link } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Users, Heart, MessageSquare, Video, Image, Lock, Crown, Star, ArrowLeft, Send, Sparkles, X, Play } from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const TIERS = {
  dreamer: { name: "Dreamer", price: 0, color: "bg-[var(--brand-muted)]" },
  innovator: { name: "Innovator", price: 99, color: "bg-[var(--brand-cyan)]" },
  pioneer: { name: "Pioneer", price: 399, color: "bg-gradient-to-r from-[var(--brand-orange)] to-[var(--brand-pink)]", badge: "✨" }
};

export default function GroupDetail() {
  const { id } = useParams();
  const groupId = parseInt(id as string);
  const [newPostContent, setNewPostContent] = useState("");
  const [selectedMedia, setSelectedMedia] = useState<File | null>(null);
  const [mediaPreview, setMediaPreview] = useState<string | null>(null);
  const [upgradeDialog, setUpgradeDialog] = useState(false);
  const [activeTab, setActiveTab] = useState("posts");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const userId = 1;
  const userTier = "dreamer";

  const { data: group, isLoading: groupLoading } = useQuery({
    queryKey: ["/api/groups", groupId],
    queryFn: async () => {
      const res = await apiRequest("GET", `/api/groups/${groupId}`);
      return res.json();
    },
  });

  const { data: posts = [] } = useQuery({
    queryKey: ["/api/posts", groupId],
    queryFn: async () => {
      const res = await apiRequest("GET", `/api/posts?groupId=${groupId}`);
      return res.json();
    },
  });

  const { data: membership } = useQuery({
    queryKey: [`/api/groups/${groupId}/members/${userId}`],
    queryFn: async () => {
      const res = await apiRequest("GET", `/api/groups/${groupId}/members/${userId}`);
      return res.json();
    },
  });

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

  const createPostMutation = useMutation({
    mutationFn: async () => {
      const formData = new FormData();
      formData.append("content", newPostContent);
      formData.append("groupId", groupId.toString());
      
      if (selectedMedia) {
        if (selectedMedia.type.startsWith("video/") && userTier !== "pioneer") {
          setUpgradeDialog(true);
          throw new Error("Video uploads require Pioneer tier");
        }
        formData.append("media", selectedMedia);
      }

      const res = await fetch("/api/posts", {
        method: "POST",
        body: formData,
      });
      
      if (!res.ok) throw new Error("Failed to create post");
      return res.json();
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

  const likePostMutation = useMutation({
    mutationFn: async (postId: number) => {
      await apiRequest("POST", `/api/posts/${postId}/like`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts", groupId] });
    },
  });

  const handleMediaSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 30 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: "Please select a file under 30MB",
          variant: "destructive",
        });
        return;
      }

      setSelectedMedia(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setMediaPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  if (groupLoading) {
    return (
      <div className="min-h-screen surface-0 flex items-center justify-center">
        <div className="relative">
          <div className="w-12 h-12 rounded-full border-2 border-[var(--brand-cyan)]/30 border-t-[var(--brand-cyan)] animate-spin" />
          <div className="absolute inset-0 w-12 h-12 rounded-full animate-pulse-ring border border-[var(--brand-cyan)]/20" />
        </div>
      </div>
    );
  }

  if (!group) {
    return (
      <div className="min-h-screen surface-0 flex items-center justify-center px-4">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 rounded-full surface-2 flex items-center justify-center mx-auto mb-6">
            <Users className="w-8 h-8 text-[var(--brand-text-secondary)]" />
          </div>
          <h1 className="title-lg text-[var(--brand-text)]">Group not found</h1>
          <p className="body-md text-[var(--brand-text-secondary)]">This group may have been removed or doesn't exist.</p>
          <Link href="/community">
            <Button className="btn-secondary mt-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Community
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const isMember = !!membership;
  const isPioneerGroup = group.name?.includes("Nick Cooper");
  const mediaPosts = posts.filter((post: any) => post.mediaUrl);

  const tabs = [
    { id: "posts", label: "Posts", count: posts.length },
    { id: "media", label: "Media", count: mediaPosts.length },
    { id: "members", label: "Members", count: group.memberCount || 0 },
  ];

  return (
    <div className="min-h-screen surface-0 pb-24">
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 h-[280px]">
          {isPioneerGroup ? (
            <div className="w-full h-full bg-gradient-to-br from-[var(--brand-orange)]/20 via-[var(--brand-pink)]/15 to-[var(--brand-orange)]/10 animate-gradient-shift" style={{ backgroundSize: '200% 200%' }} />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[var(--brand-cyan)]/15 via-[var(--surface-2)] to-[var(--brand-pink)]/10" />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[var(--surface-0)]" />
          <div className="absolute inset-0 gradient-mesh opacity-50" />
        </div>

        <div className="relative mobile-container pt-6 pb-8">
          <Link href="/community">
            <button aria-label="Back to Community" className="flex items-center gap-2 text-[var(--brand-text-secondary)] hover:text-[var(--brand-cyan)] transition-colors duration-300 mb-8 group">
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform duration-300" />
              <span className="body-md">Community</span>
            </button>
          </Link>

          <div className="space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 space-y-3">
                <div className="flex items-center gap-3 flex-wrap">
                  <h1 className="title-xl text-[var(--brand-text)]">{group.name}</h1>
                  {isPioneerGroup && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r from-[var(--brand-orange)] to-[var(--brand-pink)] text-white shadow-lg shadow-[var(--brand-orange)]/20">
                      <Sparkles className="w-3 h-3" />
                      Pioneer
                    </span>
                  )}
                  {group.isPrivate && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium surface-3 text-[var(--brand-text-secondary)] border border-white/6">
                      <Lock className="w-3 h-3" />
                      Private
                    </span>
                  )}
                </div>
                <p className="body-md text-[var(--brand-text-secondary)] max-w-lg">{group.description}</p>
                <div className="flex items-center gap-5 pt-1">
                  <span className="flex items-center gap-2 text-sm text-[var(--brand-text-secondary)]">
                    <div className="flex -space-x-2">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="w-6 h-6 rounded-full surface-3 border-2 border-[var(--surface-0)] flex items-center justify-center">
                          <span className="text-[8px] text-[var(--brand-text-secondary)]">{i}</span>
                        </div>
                      ))}
                    </div>
                    <span className="font-medium">{group.memberCount || 0} members</span>
                  </span>
                  <span className="text-sm text-[var(--brand-text-secondary)]">
                    Created {format(new Date(group.createdAt), "MMM d, yyyy")}
                  </span>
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
                  className="btn-primary px-6 py-2.5 text-sm shrink-0"
                  aria-label={`Join ${group.name} group`}
                >
                  Join Group
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="mobile-container -mt-2">
        <nav aria-label="Group content tabs" role="tablist" className="glass-subtle p-1 flex gap-1 mb-6">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              role="tab"
              aria-selected={activeTab === tab.id}
              aria-controls={`tabpanel-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-2.5 px-4 rounded-xl text-sm font-medium transition-all duration-300 ${
                activeTab === tab.id
                  ? "surface-2 text-[var(--brand-text)] shadow-lg"
                  : "text-[var(--brand-text-secondary)] hover:text-[var(--brand-text)]"
              }`}
            >
              {tab.label}
              {tab.count > 0 && (
                <span className={`ml-1.5 text-xs ${activeTab === tab.id ? "text-[var(--brand-cyan)]" : "text-[var(--brand-text-secondary)]"}`}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </nav>

        {activeTab === "posts" && (
          <div id="tabpanel-posts" role="tabpanel" aria-label="Posts" className="space-y-4 animate-slide-up">
            {isMember && (
              <div className="glass rounded-2xl p-5 space-y-4">
                <div className="flex items-start gap-3">
                  <Avatar className="w-9 h-9 ring-2 ring-white/6">
                    <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${userId}`} />
                    <AvatarFallback className="surface-3 text-xs">U</AvatarFallback>
                  </Avatar>
                  <Textarea
                    placeholder="Share something with the group..."
                    value={newPostContent}
                    onChange={(e) => setNewPostContent(e.target.value)}
                    className="flex-1 bg-transparent border-none text-[var(--brand-text)] placeholder:text-[var(--brand-muted)] resize-none min-h-[60px] focus-visible:ring-0 p-0 text-[15px]"
                  />
                </div>

                {mediaPreview && (
                  <div className="relative rounded-xl overflow-hidden">
                    {selectedMedia?.type.startsWith("image/") ? (
                      <img src={mediaPreview} alt="Preview" className="w-full max-h-64 object-cover rounded-xl" />
                    ) : (
                      <video src={mediaPreview} className="w-full max-h-64 rounded-xl" controls />
                    )}
                    <button
                      aria-label="Remove selected media"
                      className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/60 backdrop-blur-sm flex items-center justify-center hover:bg-black/80 transition-colors"
                      onClick={() => {
                        setSelectedMedia(null);
                        setMediaPreview(null);
                      }}
                    >
                      <X className="w-4 h-4 text-white" />
                    </button>
                  </div>
                )}

                <div className="flex items-center justify-between pt-1 border-t border-white/6">
                  <TooltipProvider>
                    <div className="flex gap-1 pt-3">
                      <Input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*,video/*"
                        onChange={handleMediaSelect}
                        className="hidden"
                        aria-label="Upload media file"
                      />
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            onClick={() => fileInputRef.current?.click()}
                            aria-label="Upload image"
                            className="w-9 h-9 rounded-xl flex items-center justify-center text-[var(--brand-text-secondary)] hover:text-[var(--brand-cyan)] hover:bg-[var(--brand-cyan)]/10 transition-all duration-200"
                          >
                            <Image className="w-[18px] h-[18px]" />
                          </button>
                        </TooltipTrigger>
                        <TooltipContent side="bottom" className="surface-3 text-[var(--brand-text)] border-white/6 text-xs">
                          Add image
                        </TooltipContent>
                      </Tooltip>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <button
                            onClick={() => {
                              if (userTier !== "pioneer") {
                                setUpgradeDialog(true);
                              } else {
                                fileInputRef.current?.click();
                              }
                            }}
                            aria-label={userTier !== "pioneer" ? "Upload video (Pioneer tier required)" : "Upload video"}
                            className="w-9 h-9 rounded-xl flex items-center justify-center text-[var(--brand-text-secondary)] hover:text-[var(--brand-cyan)] hover:bg-[var(--brand-cyan)]/10 transition-all duration-200 relative"
                          >
                            <Video className="w-[18px] h-[18px]" />
                            {userTier !== "pioneer" && (
                              <Crown className="w-2.5 h-2.5 text-[var(--brand-orange)] absolute -top-0.5 -right-0.5" />
                            )}
                          </button>
                        </TooltipTrigger>
                        <TooltipContent side="bottom" className="surface-3 text-[var(--brand-text)] border-white/6 text-xs">
                          {userTier !== "pioneer" ? "Video (Pioneer only)" : "Add video"}
                        </TooltipContent>
                      </Tooltip>
                    </div>
                  </TooltipProvider>
                  <Button
                    onClick={() => createPostMutation.mutate()}
                    disabled={!newPostContent || createPostMutation.isPending}
                    className="btn-primary px-5 py-2 text-sm mt-3 disabled:opacity-30"
                  >
                    <Send className="w-4 h-4 mr-2" />
                    Post
                  </Button>
                </div>
              </div>
            )}

            {posts.length === 0 && (
              <div className="text-center py-16">
                <div className="w-14 h-14 rounded-2xl surface-2 flex items-center justify-center mx-auto mb-4">
                  <MessageSquare className="w-7 h-7 text-[var(--brand-text-secondary)]" />
                </div>
                <p className="body-md text-[var(--brand-text-secondary)]">No posts yet. Be the first to share!</p>
              </div>
            )}

            {posts.map((post: any, index: number) => (
              <div
                key={post.id}
                className="glass rounded-2xl p-5 transition-all duration-300 hover:border-white/10"
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <div className="flex items-start gap-3">
                  <Avatar className="w-10 h-10 ring-2 ring-white/6">
                    <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${post.userId}`} />
                    <AvatarFallback className="surface-3 text-xs">U{post.userId}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[var(--brand-text)] text-[15px]">User {post.userId}</span>
                        {post.userId === 1 && (
                          <Badge className={`${TIERS[userTier as keyof typeof TIERS].color} text-white text-[10px] px-2 py-0.5 rounded-full`}>
                            {TIERS[userTier as keyof typeof TIERS].name}
                          </Badge>
                        )}
                      </div>
                      <span className="text-xs text-[var(--brand-text-secondary)]">
                        {format(new Date(post.createdAt), "MMM d, h:mm a")}
                      </span>
                    </div>
                    <p className="text-[var(--brand-text)] text-[15px] leading-relaxed">{post.content}</p>

                    {post.mediaUrl && (
                      <div className="mt-3 rounded-xl overflow-hidden">
                        {post.mediaType === "image" ? (
                          <img src={post.mediaUrl} alt="Post media" className="w-full max-h-[400px] object-cover rounded-xl" />
                        ) : post.mediaType === "video" ? (
                          <video src={post.mediaUrl} className="w-full max-h-[400px] rounded-xl" controls />
                        ) : null}
                      </div>
                    )}

                    <div className="flex items-center gap-1 pt-2">
                      <button
                        onClick={() => likePostMutation.mutate(post.id)}
                        aria-label={`Like post, ${post.likesCount || 0} likes`}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm text-[var(--brand-text-secondary)] hover:text-[var(--brand-pink)] hover:bg-[var(--brand-pink)]/10 transition-all duration-200 active:scale-95"
                      >
                        <Heart className="w-4 h-4" />
                        <span>{post.likesCount || 0}</span>
                      </button>
                      <button aria-label={`Comments, ${post.commentsCount || 0} comments`} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm text-[var(--brand-text-secondary)] hover:text-[var(--brand-cyan)] hover:bg-[var(--brand-cyan)]/10 transition-all duration-200 active:scale-95">
                        <MessageSquare className="w-4 h-4" />
                        <span>{post.commentsCount || 0}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === "media" && (
          <div id="tabpanel-media" role="tabpanel" aria-label="Media" className="animate-slide-up">
            {mediaPosts.length === 0 ? (
              <div className="text-center py-16">
                <div className="w-14 h-14 rounded-2xl surface-2 flex items-center justify-center mx-auto mb-4">
                  <Image className="w-7 h-7 text-[var(--brand-text-secondary)]" />
                </div>
                <p className="body-md text-[var(--brand-text-secondary)]">No media shared yet.</p>
              </div>
            ) : (
              <div className="columns-2 md:columns-3 gap-3 space-y-3">
                {mediaPosts.map((post: any) => (
                  <div key={post.id} className="relative group break-inside-avoid rounded-xl overflow-hidden">
                    {post.mediaType === "image" ? (
                      <img
                        src={post.mediaUrl}
                        alt="Media"
                        className="w-full object-cover rounded-xl transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="relative">
                        <video
                          src={post.mediaUrl}
                          className="w-full object-cover rounded-xl"
                        />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                            <Play className="w-5 h-5 text-white ml-0.5" />
                          </div>
                        </div>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 rounded-xl flex items-end p-3">
                      <div className="flex items-center gap-4 text-white/90 text-sm">
                        <span className="flex items-center gap-1">
                          <Heart className="w-3.5 h-3.5" />
                          {post.likesCount || 0}
                        </span>
                        <span className="flex items-center gap-1">
                          <MessageSquare className="w-3.5 h-3.5" />
                          {post.commentsCount || 0}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "members" && (
          <div id="tabpanel-members" role="tabpanel" aria-label="Members" className="animate-slide-up">
            <div className="glass rounded-2xl p-8 text-center">
              <div className="w-14 h-14 rounded-2xl surface-2 flex items-center justify-center mx-auto mb-4">
                <Users className="w-7 h-7 text-[var(--brand-text-secondary)]" />
              </div>
              <p className="body-md text-[var(--brand-text-secondary)]">Member list coming soon...</p>
            </div>
          </div>
        )}
      </div>

      <Dialog open={upgradeDialog} onOpenChange={setUpgradeDialog}>
        <DialogContent className="surface-1 border-0 rounded-3xl overflow-hidden max-w-md p-0">
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-br from-[var(--brand-orange)]/20 via-transparent to-[var(--brand-pink)]/20" />
            <div className="absolute -top-20 -right-20 w-40 h-40 rounded-full bg-[var(--brand-orange)]/10 blur-3xl" />
            <div className="absolute -bottom-20 -left-20 w-40 h-40 rounded-full bg-[var(--brand-pink)]/10 blur-3xl" />

            <div className="relative p-8 space-y-6">
              <DialogHeader className="space-y-3">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[var(--brand-orange)] to-[var(--brand-pink)] flex items-center justify-center mx-auto shadow-lg shadow-[var(--brand-orange)]/20">
                  <Crown className="w-8 h-8 text-white" />
                </div>
                <DialogTitle className="text-[var(--brand-text)] title-lg text-center">
                  Upgrade to Pioneer
                </DialogTitle>
                <DialogDescription className="text-[var(--brand-text-secondary)] text-center body-md">
                  Unlock premium features and join an exclusive community
                </DialogDescription>
              </DialogHeader>

              <div className="rounded-2xl p-1 bg-gradient-to-br from-[var(--brand-orange)]/40 to-[var(--brand-pink)]/40 animate-gradient-shift" style={{ backgroundSize: '200% 200%' }}>
                <div className="surface-2 rounded-[14px] p-6 space-y-4">
                  <div className="flex items-baseline justify-between">
                    <span className="text-gradient-warm text-lg font-bold">Pioneer</span>
                    <div className="text-right">
                      <span className="text-2xl font-bold text-[var(--brand-text)]">$399</span>
                      <span className="text-sm text-[var(--brand-text-secondary)]">/mo</span>
                    </div>
                  </div>
                  <div className="space-y-3">
                    {[
                      "Upload 60-second videos",
                      "Weekly group calls with Nick Cooper",
                      "Exclusive Pioneer-only groups",
                      "Priority support and feedback",
                    ].map((feature, i) => (
                      <div key={i} className="flex items-center gap-3">
                        <div className="w-5 h-5 rounded-full bg-[var(--brand-orange)]/15 flex items-center justify-center shrink-0">
                          <Star className="w-3 h-3 text-[var(--brand-orange)]" />
                        </div>
                        <span className="text-sm text-[var(--brand-text)]">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  onClick={() => setUpgradeDialog(false)}
                  className="flex-1 btn-secondary py-3"
                >
                  Maybe Later
                </Button>
                <Button
                  onClick={() => {
                    toast({
                      title: "Coming soon!",
                      description: "Subscription upgrades will be available shortly.",
                    });
                  }}
                  className="flex-1 bg-gradient-to-r from-[var(--brand-orange)] to-[var(--brand-pink)] text-white hover:opacity-90 py-3 rounded-xl font-semibold shadow-lg shadow-[var(--brand-orange)]/20 transition-all duration-300 hover:shadow-xl hover:shadow-[var(--brand-orange)]/30 active:scale-[0.97]"
                >
                  <Sparkles className="w-4 h-4 mr-2" />
                  Upgrade Now
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}