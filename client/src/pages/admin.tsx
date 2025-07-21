import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { 
  Users, 
  Shield, 
  AlertCircle, 
  Ban, 
  CheckCircle,
  MessageSquare,
  Flag,
  Megaphone,
  TrendingUp,
  UserCheck,
  UserX
} from "lucide-react";
import { format } from "date-fns";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export default function AdminDashboard() {
  const { toast } = useToast();
  const [selectedReportId, setSelectedReportId] = useState<number | null>(null);
  const [banReason, setBanReason] = useState("");
  const [banDuration, setBanDuration] = useState<number>(0);
  const [announcementForm, setAnnouncementForm] = useState({
    title: "",
    content: "",
    priority: "normal"
  });

  // Fetch data
  const { data: userStats } = useQuery<{ totalUsers: number; activeUsers: number; newUsersToday: number }>({ 
    queryKey: ["/api/admin/stats/users"] 
  });
  const { data: groupStats } = useQuery<{ totalGroups: number; totalPosts: number; activeGroups: number }>({ 
    queryKey: ["/api/admin/stats/groups"] 
  });
  const { data: reports = [] } = useQuery<any[]>({ 
    queryKey: ["/api/admin/reports"] 
  });
  const { data: moderationActions = [] } = useQuery<any[]>({ 
    queryKey: ["/api/admin/moderation-actions"] 
  });
  const { data: announcements = [] } = useQuery<any[]>({ 
    queryKey: ["/api/admin/announcements"] 
  });

  // Mutations
  const updateReportMutation = useMutation({
    mutationFn: async ({ reportId, status }: { reportId: number; status: string }) => 
      apiRequest(`/api/admin/reports/${reportId}`, "PATCH", { status, resolvedBy: 1 }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/reports"] });
      toast({ title: "Report updated successfully" });
    }
  });

  const banUserMutation = useMutation({
    mutationFn: async ({ userId, reason, duration }: { userId: number; reason: string; duration?: number }) =>
      apiRequest(`/api/admin/users/${userId}/ban`, "POST", { reason, duration }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats/users"] });
      toast({ title: "User banned successfully" });
    }
  });

  const unbanUserMutation = useMutation({
    mutationFn: async (userId: number) =>
      apiRequest(`/api/admin/users/${userId}/unban`, "POST"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats/users"] });
      toast({ title: "User unbanned successfully" });
    }
  });

  const deletePostMutation = useMutation({
    mutationFn: async (postId: number) =>
      apiRequest(`/api/admin/posts/${postId}`, "DELETE"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/reports"] });
      toast({ title: "Post deleted successfully" });
    }
  });

  const createAnnouncementMutation = useMutation({
    mutationFn: async (data: typeof announcementForm) =>
      apiRequest("/api/admin/announcements", "POST", { ...data, authorId: 1, isActive: true }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/announcements"] });
      toast({ title: "Announcement created successfully" });
      setAnnouncementForm({ title: "", content: "", priority: "normal" });
    }
  });

  const promoteUserMutation = useMutation({
    mutationFn: async (userId: number) =>
      apiRequest(`/api/admin/users/${userId}/promote`, "POST"),
    onSuccess: () => {
      toast({ title: "User promoted to moderator" });
    }
  });

  const demoteUserMutation = useMutation({
    mutationFn: async (userId: number) =>
      apiRequest(`/api/admin/users/${userId}/demote`, "POST"),
    onSuccess: () => {
      toast({ title: "User demoted from moderator" });
    }
  });

  return (
    <div className="min-h-screen bg-[#3A3A3A] text-[#F3F6F6] p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <h1 className="text-4xl font-bold flex items-center gap-3">
            <Shield className="w-10 h-10 text-[#8BF9F5]" />
            Admin Dashboard
          </h1>
          <Badge variant="outline" className="text-[#8BF9F5] border-[#8BF9F5]">
            Administrator
          </Badge>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="bg-[#3A3A3A]/60 border-[#718F94] backdrop-blur-md">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-[#718F94]">Total Users</CardTitle>
              <Users className="h-4 w-4 text-[#8BF9F5]" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-[#F3F6F6]">{userStats?.totalUsers || 0}</div>
              <p className="text-xs text-[#718F94]">
                +{userStats?.newUsersToday || 0} today
              </p>
            </CardContent>
          </Card>

          <Card className="bg-[#3A3A3A]/60 border-[#718F94] backdrop-blur-md">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-[#718F94]">Active Users</CardTitle>
              <UserCheck className="h-4 w-4 text-[#8BF9F5]" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-[#F3F6F6]">{userStats?.activeUsers || 0}</div>
              <p className="text-xs text-[#718F94]">Currently active</p>
            </CardContent>
          </Card>

          <Card className="bg-[#3A3A3A]/60 border-[#718F94] backdrop-blur-md">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-[#718F94]">Total Groups</CardTitle>
              <MessageSquare className="h-4 w-4 text-[#8BF9F5]" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-[#F3F6F6]">{groupStats?.totalGroups || 0}</div>
              <p className="text-xs text-[#718F94]">{groupStats?.activeGroups || 0} active</p>
            </CardContent>
          </Card>

          <Card className="bg-[#3A3A3A]/60 border-[#718F94] backdrop-blur-md">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-[#718F94]">Total Posts</CardTitle>
              <TrendingUp className="h-4 w-4 text-[#8BF9F5]" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-[#F3F6F6]">{groupStats?.totalPosts || 0}</div>
              <p className="text-xs text-[#718F94]">Community posts</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="reports" className="space-y-4">
          <TabsList className="grid w-full grid-cols-4 bg-[#3A3A3A]/60">
            <TabsTrigger value="reports">Reports</TabsTrigger>
            <TabsTrigger value="moderation">Moderation</TabsTrigger>
            <TabsTrigger value="announcements">Announcements</TabsTrigger>
            <TabsTrigger value="users">User Management</TabsTrigger>
          </TabsList>

          {/* Reports Tab */}
          <TabsContent value="reports" className="space-y-4">
            <Card className="bg-[#3A3A3A]/60 border-[#718F94]">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Flag className="w-5 h-5 text-[#EF476F]" />
                  Content Reports
                </CardTitle>
                <CardDescription className="text-[#718F94]">
                  Review and manage reported content
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[400px]">
                  <div className="space-y-4">
                    {reports?.map((report: any) => (
                      <div key={report.id} className="p-4 rounded-lg bg-[#3A3A3A]/40 border border-[#718F94]/20">
                        <div className="flex items-start justify-between">
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <Badge 
                                variant={report.status === "pending" ? "destructive" : "default"}
                                className={report.status === "pending" ? "bg-[#EF476F]/20 text-[#EF476F]" : ""}
                              >
                                {report.status}
                              </Badge>
                              <span className="text-sm text-[#718F94]">
                                {format(new Date(report.createdAt), "MMM d, yyyy")}
                              </span>
                            </div>
                            <p className="text-sm">
                              <span className="text-[#718F94]">Reason:</span> {report.reason}
                            </p>
                            {report.description && (
                              <p className="text-sm text-[#718F94]">{report.description}</p>
                            )}
                          </div>
                          <div className="flex gap-2">
                            {report.status === "pending" && (
                              <>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="text-[#8BF9F5]"
                                  onClick={() => updateReportMutation.mutate({ 
                                    reportId: report.id, 
                                    status: "resolved" 
                                  })}
                                >
                                  <CheckCircle className="w-4 h-4" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="text-[#EF476F]"
                                  onClick={() => updateReportMutation.mutate({ 
                                    reportId: report.id, 
                                    status: "dismissed" 
                                  })}
                                >
                                  <Ban className="w-4 h-4" />
                                </Button>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Moderation Tab */}
          <TabsContent value="moderation" className="space-y-4">
            <Card className="bg-[#3A3A3A]/60 border-[#718F94]">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-[#8BF9F5]" />
                  Moderation Actions
                </CardTitle>
                <CardDescription className="text-[#718F94]">
                  View recent moderation activities
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[400px]">
                  <div className="space-y-4">
                    {moderationActions?.map((action: any) => (
                      <div key={action.id} className="p-4 rounded-lg bg-[#3A3A3A]/40 border border-[#718F94]/20">
                        <div className="flex items-center justify-between">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <Badge variant="outline" className="text-[#FFA266] border-[#FFA266]">
                                {action.action}
                              </Badge>
                              <span className="text-sm text-[#718F94]">
                                {format(new Date(action.createdAt), "MMM d, yyyy h:mm a")}
                              </span>
                            </div>
                            <p className="text-sm text-[#718F94]">{action.reason}</p>
                          </div>
                          {action.expiresAt && (
                            <span className="text-xs text-[#718F94]">
                              Expires: {format(new Date(action.expiresAt), "MMM d, yyyy")}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Announcements Tab */}
          <TabsContent value="announcements" className="space-y-4">
            <Card className="bg-[#3A3A3A]/60 border-[#718F94]">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Megaphone className="w-5 h-5 text-[#FFA266]" />
                  Create Announcement
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Title</Label>
                  <Input
                    id="title"
                    value={announcementForm.title}
                    onChange={(e) => setAnnouncementForm({ ...announcementForm, title: e.target.value })}
                    className="bg-[#3A3A3A]/60 border-[#718F94]"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="content">Content</Label>
                  <Textarea
                    id="content"
                    value={announcementForm.content}
                    onChange={(e) => setAnnouncementForm({ ...announcementForm, content: e.target.value })}
                    className="bg-[#3A3A3A]/60 border-[#718F94] min-h-[100px]"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="priority">Priority</Label>
                  <Select
                    value={announcementForm.priority}
                    onValueChange={(value) => setAnnouncementForm({ ...announcementForm, priority: value })}
                  >
                    <SelectTrigger className="bg-[#3A3A3A]/60 border-[#718F94]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="normal">Normal</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="urgent">Urgent</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button
                  onClick={() => createAnnouncementMutation.mutate(announcementForm)}
                  disabled={!announcementForm.title || !announcementForm.content}
                  className="w-full bg-gradient-to-r from-[#8BF9F5] to-[#FFA266] text-[#3A3A3A] hover:opacity-90"
                >
                  Create Announcement
                </Button>
              </CardContent>
            </Card>

            <Card className="bg-[#3A3A3A]/60 border-[#718F94]">
              <CardHeader>
                <CardTitle>Active Announcements</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[300px]">
                  <div className="space-y-4">
                    {announcements?.filter((a: any) => a.isActive).map((announcement: any) => (
                      <div key={announcement.id} className="p-4 rounded-lg bg-[#3A3A3A]/40 border border-[#718F94]/20">
                        <div className="flex items-start justify-between">
                          <div className="space-y-1">
                            <h4 className="font-semibold">{announcement.title}</h4>
                            <p className="text-sm text-[#718F94]">{announcement.content}</p>
                            <Badge variant="outline" className={
                              announcement.priority === "urgent" ? "text-[#EF476F] border-[#EF476F]" :
                              announcement.priority === "high" ? "text-[#FFA266] border-[#FFA266]" :
                              "text-[#8BF9F5] border-[#8BF9F5]"
                            }>
                              {announcement.priority}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          {/* User Management Tab */}
          <TabsContent value="users" className="space-y-4">
            <Card className="bg-[#3A3A3A]/60 border-[#718F94]">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-[#8BF9F5]" />
                  User Management
                </CardTitle>
                <CardDescription className="text-[#718F94]">
                  Manage user roles and permissions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button className="w-full bg-[#EF476F] hover:bg-[#EF476F]/90">
                        Ban User
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="bg-[#3A3A3A] border-[#718F94]">
                      <DialogHeader>
                        <DialogTitle>Ban User</DialogTitle>
                        <DialogDescription className="text-[#718F94]">
                          Enter the user ID and reason for banning
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label>User ID</Label>
                          <Input 
                            type="number"
                            placeholder="Enter user ID"
                            className="bg-[#3A3A3A]/60 border-[#718F94]"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Reason</Label>
                          <Textarea
                            value={banReason}
                            onChange={(e) => setBanReason(e.target.value)}
                            placeholder="Reason for ban"
                            className="bg-[#3A3A3A]/60 border-[#718F94]"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Duration (hours, 0 for permanent)</Label>
                          <Input
                            type="number"
                            value={banDuration}
                            onChange={(e) => setBanDuration(parseInt(e.target.value) || 0)}
                            className="bg-[#3A3A3A]/60 border-[#718F94]"
                          />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button variant="destructive" onClick={() => {
                          // TODO: Get actual user ID from input
                          banUserMutation.mutate({ userId: 1, reason: banReason, duration: banDuration });
                        }}>
                          Ban User
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>

                  <div className="grid grid-cols-2 gap-4">
                    <Button 
                      variant="outline" 
                      className="border-[#8BF9F5] text-[#8BF9F5]"
                      onClick={() => promoteUserMutation.mutate(1)}
                    >
                      Promote to Moderator
                    </Button>
                    <Button 
                      variant="outline" 
                      className="border-[#FFA266] text-[#FFA266]"
                      onClick={() => demoteUserMutation.mutate(1)}
                    >
                      Demote from Moderator
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}