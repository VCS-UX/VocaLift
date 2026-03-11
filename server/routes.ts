import type { Express } from "express";
import { createServer, type Server } from "http";
import { z } from "zod";
import { storage } from "./storage";
import { 
  insertSessionSchema, insertVideoAnalysisSchema, insertCourseSchema, insertLessonSchema,
  insertGroupSchema, insertPostSchema, insertCommentSchema, insertChallengeSchema
} from "@shared/schema";
import { discordIntegration } from "./discord-integration";

export async function registerRoutes(app: Express): Promise<Server> {
  // User routes
  app.get("/api/user/:id", async (req, res) => {
    const id = parseInt(req.params.id);
    const user = await storage.getUser(id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json(user);
  });

  app.patch("/api/user/:id", async (req, res) => {
    const id = parseInt(req.params.id);
    const updates = req.body;
    try {
      const user = await storage.updateUser(id, updates);
      res.json(user);
    } catch (error) {
      res.status(404).json({ message: "User not found" });
    }
  });

  // Session routes
  app.post("/api/sessions", async (req, res) => {
    try {
      const sessionData = insertSessionSchema.parse(req.body);
      const session = await storage.createSession(sessionData);
      
      // Share practice session to Discord if enabled
      await discordIntegration.sharePracticeSession(sessionData.userId, {
        duration: sessionData.duration,
        accuracy: sessionData.accuracyScore || 0,
        notesHit: sessionData.notesHit,
        floor: sessionData.floor
      });
      
      res.json(session);
    } catch (error) {
      res.status(400).json({ message: "Invalid session data" });
    }
  });

  app.get("/api/sessions/:userId", async (req, res) => {
    const userId = parseInt(req.params.userId);
    const sessions = await storage.getUserSessions(userId);
    res.json(sessions);
  });

  app.get("/api/sessions/:userId/stats", async (req, res) => {
    const userId = parseInt(req.params.userId);
    const stats = await storage.getSessionStats(userId);
    res.json(stats);
  });

  // Course routes
  app.get("/api/courses", async (req, res) => {
    const courses = await storage.getCourses();
    res.json(courses);
  });

  app.get("/api/courses/:id", async (req, res) => {
    const id = parseInt(req.params.id);
    const course = await storage.getCourse(id);
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }
    res.json(course);
  });

  app.get("/api/courses/floor/:floor", async (req, res) => {
    const floor = parseInt(req.params.floor);
    const courses = await storage.getCoursesForFloor(floor);
    res.json(courses);
  });

  app.post("/api/courses", async (req, res) => {
    try {
      const courseData = insertCourseSchema.parse(req.body);
      const course = await storage.createCourse(courseData);
      res.json(course);
    } catch (error) {
      res.status(400).json({ message: "Invalid course data" });
    }
  });

  // Lesson routes
  app.get("/api/lessons/:courseId", async (req, res) => {
    const courseId = parseInt(req.params.courseId);
    const lessons = await storage.getLessons(courseId);
    res.json(lessons);
  });

  app.get("/api/lesson/:id", async (req, res) => {
    const id = parseInt(req.params.id);
    const lesson = await storage.getLesson(id);
    if (!lesson) {
      return res.status(404).json({ message: "Lesson not found" });
    }
    res.json(lesson);
  });

  app.patch("/api/lessons/:id", async (req, res) => {
    const id = parseInt(req.params.id);
    const updates = req.body;
    
    console.log("Updating lesson with id:", id);
    console.log("Updates received:", updates);
    
    try {
      const updatedLesson = await storage.updateLesson(id, updates);
      res.json(updatedLesson);
    } catch (error) {
      console.error("Error updating lesson:", error);
      res.status(500).json({ message: "Failed to update lesson", error: error.message });
    }
  });

  app.delete("/api/lessons/:id", async (req, res) => {
    const id = parseInt(req.params.id);
    
    try {
      await storage.deleteLesson(id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete lesson" });
    }
  });

  app.post("/api/lessons", async (req, res) => {
    try {
      const lessonData = insertLessonSchema.parse(req.body);
      const lesson = await storage.createLesson(lessonData);
      res.json(lesson);
    } catch (error) {
      res.status(400).json({ message: "Invalid lesson data" });
    }
  });

  // Progress routes
  app.get("/api/progress/:userId", async (req, res) => {
    const userId = parseInt(req.params.userId);
    const progress = await storage.getUserProgress(userId);
    res.json(progress);
  });

  app.get("/api/progress/:userId/course/:courseId", async (req, res) => {
    const userId = parseInt(req.params.userId);
    const courseId = parseInt(req.params.courseId);
    const progress = await storage.getUserProgressForCourse(userId, courseId);
    res.json(progress);
  });

  // Floor progress routes
  app.get("/api/floors/:userId", async (req, res) => {
    const userId = parseInt(req.params.userId);
    const floors = await storage.getFloorProgress(userId);
    res.json(floors);
  });

  app.get("/api/floors/:userId/:floor", async (req, res) => {
    const userId = parseInt(req.params.userId);
    const floor = parseInt(req.params.floor);
    const floorProgress = await storage.getFloorProgressForFloor(userId, floor);
    if (!floorProgress) {
      return res.status(404).json({ message: "Floor progress not found" });
    }
    res.json(floorProgress);
  });

  app.patch("/api/floors/:userId/:floor", async (req, res) => {
    const userId = parseInt(req.params.userId);
    const floor = parseInt(req.params.floor);
    const updates = req.body;
    try {
      const floorProgress = await storage.updateFloorProgress(userId, floor, updates);
      res.json(floorProgress);
    } catch (error) {
      res.status(404).json({ message: "Floor progress not found" });
    }
  });

  app.post("/api/floors/:userId/:floor/unlock", async (req, res) => {
    const userId = parseInt(req.params.userId);
    const floor = parseInt(req.params.floor);
    try {
      const floorProgress = await storage.unlockFloor(userId, floor);
      res.json(floorProgress);
    } catch (error) {
      res.status(404).json({ message: "Floor progress not found" });
    }
  });

  // Achievement routes
  app.get("/api/achievements/:userId", async (req, res) => {
    const userId = parseInt(req.params.userId);
    const achievements = await storage.getUserAchievements(userId);
    res.json(achievements);
  });

  // Video analysis routes
  app.get("/api/videos/:userId", async (req, res) => {
    const userId = parseInt(req.params.userId);
    const videos = await storage.getUserVideoAnalyses(userId);
    res.json(videos);
  });

  app.post("/api/videos", async (req, res) => {
    try {
      const videoData = insertVideoAnalysisSchema.parse(req.body);
      const video = await storage.createVideoAnalysis(videoData);
      res.json(video);
    } catch (error) {
      res.status(400).json({ message: "Invalid video analysis data" });
    }
  });

  // Analytics routes
  app.get("/api/analytics/:userId/range", async (req, res) => {
    const userId = parseInt(req.params.userId);
    const rangeData = await storage.getVocalRangeData(userId);
    res.json(rangeData);
  });

  // Leaderboard routes
  app.get("/api/leaderboard", async (req, res) => {
    const limit = parseInt(req.query.limit as string) || 10;
    const leaderboard = await storage.getLeaderboard(limit);
    res.json(leaderboard);
  });
  
  // Community - Groups routes
  app.get("/api/groups", async (req, res) => {
    const groups = await storage.getGroups();
    res.json(groups);
  });
  
  app.get("/api/groups/:id", async (req, res) => {
    const id = parseInt(req.params.id);
    const group = await storage.getGroup(id);
    if (!group) {
      return res.status(404).json({ message: "Group not found" });
    }
    res.json(group);
  });
  
  app.post("/api/groups", async (req, res) => {
    try {
      const groupData = insertGroupSchema.parse(req.body);
      const group = await storage.createGroup(groupData);
      res.json(group);
    } catch (error) {
      res.status(400).json({ message: "Invalid group data" });
    }
  });
  
  app.post("/api/groups/:id/join", async (req, res) => {
    const groupId = parseInt(req.params.id);
    const { userId } = req.body;
    try {
      const member = await storage.joinGroup(groupId, userId);
      res.json(member);
    } catch (error) {
      res.status(400).json({ message: "Failed to join group" });
    }
  });
  
  app.post("/api/groups/:id/leave", async (req, res) => {
    const groupId = parseInt(req.params.id);
    const { userId } = req.body;
    try {
      await storage.leaveGroup(groupId, userId);
      res.json({ success: true });
    } catch (error) {
      res.status(400).json({ message: "Failed to leave group" });
    }
  });
  
  app.get("/api/groups/:id/members", async (req, res) => {
    const groupId = parseInt(req.params.id);
    const members = await storage.getGroupMembers(groupId);
    res.json(members);
  });

  app.get("/api/groups/:groupId/members/:userId", async (req, res) => {
    const groupId = parseInt(req.params.groupId);
    const userId = parseInt(req.params.userId);
    const member = await storage.getGroupMember(groupId, userId);
    res.json(member);
  });
  
  app.get("/api/users/:userId/groups", async (req, res) => {
    const userId = parseInt(req.params.userId);
    const groups = await storage.getUserGroups(userId);
    res.json(groups);
  });

  app.post("/api/groups/:id/invite", async (req, res) => {
    const groupId = parseInt(req.params.id);
    try {
      const group = await storage.getGroup(groupId);
      if (!group) {
        return res.status(404).json({ message: "Group not found" });
      }
      const code = await storage.generateInviteCode(groupId);
      res.json({ code, groupId, groupName: group.name });
    } catch (error) {
      res.status(500).json({ message: "Failed to generate invite link" });
    }
  });

  app.get("/api/invite/:code", async (req, res) => {
    const code = req.params.code;
    try {
      const group = await storage.getGroupByInviteCode(code);
      if (!group) {
        return res.status(404).json({ message: "Invalid invite link" });
      }
      res.json(group);
    } catch (error) {
      res.status(500).json({ message: "Failed to look up invite" });
    }
  });

  app.post("/api/invite/:code/accept", async (req, res) => {
    const code = req.params.code;
    const { userId } = req.body;
    try {
      const group = await storage.getGroupByInviteCode(code);
      if (!group) {
        return res.status(404).json({ message: "Invalid invite link" });
      }
      const existing = await storage.getGroupMember(group.id, userId);
      if (existing) {
        return res.json({ alreadyMember: true, groupId: group.id });
      }
      const member = await storage.joinGroup(group.id, userId);
      res.json({ joined: true, groupId: group.id, member });
    } catch (error) {
      res.status(500).json({ message: "Failed to accept invite" });
    }
  });
  
  // Community - Posts routes
  app.get("/api/posts", async (req, res) => {
    const groupId = req.query.groupId ? parseInt(req.query.groupId as string) : undefined;
    const posts = await storage.getPosts(groupId);
    res.json(posts);
  });
  
  app.get("/api/posts/:id", async (req, res) => {
    const id = parseInt(req.params.id);
    const post = await storage.getPost(id);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }
    res.json(post);
  });
  
  app.post("/api/posts", async (req, res) => {
    try {
      // Handle both JSON and multipart form data
      let postData;
      if (req.headers['content-type']?.includes('multipart/form-data')) {
        // TODO: Add multer middleware for file uploads
        postData = {
          userId: parseInt(req.body.userId),
          groupId: req.body.groupId ? parseInt(req.body.groupId) : null,
          content: req.body.content,
          mediaUrl: null, // TODO: Process uploaded file
          mediaType: null
        };
      } else {
        postData = insertPostSchema.parse(req.body);
      }
      
      const post = await storage.createPost(postData);
      
      // Share to Discord if enabled
      if (postData.groupId) {
        const group = await storage.getGroup(postData.groupId);
        await discordIntegration.shareNewPost(post, group);
      } else {
        await discordIntegration.shareNewPost(post);
      }
      
      res.json(post);
    } catch (error) {
      res.status(400).json({ message: "Invalid post data" });
    }
  });
  
  app.delete("/api/posts/:id", async (req, res) => {
    const id = parseInt(req.params.id);
    try {
      await storage.deletePost(id);
      res.json({ success: true });
    } catch (error) {
      res.status(400).json({ message: "Failed to delete post" });
    }
  });
  
  app.post("/api/posts/:id/like", async (req, res) => {
    const postId = parseInt(req.params.id);
    const { userId } = req.body;
    try {
      await storage.likePost(postId, userId);
      res.json({ success: true });
    } catch (error) {
      res.status(400).json({ message: "Failed to like post" });
    }
  });
  
  app.post("/api/posts/:id/unlike", async (req, res) => {
    const postId = parseInt(req.params.id);
    const { userId } = req.body;
    try {
      await storage.unlikePost(postId, userId);
      res.json({ success: true });
    } catch (error) {
      res.status(400).json({ message: "Failed to unlike post" });
    }
  });
  
  // Community - Comments routes
  app.get("/api/posts/:postId/comments", async (req, res) => {
    const postId = parseInt(req.params.postId);
    const comments = await storage.getComments(postId);
    res.json(comments);
  });
  
  app.post("/api/comments", async (req, res) => {
    try {
      const commentData = insertCommentSchema.parse(req.body);
      const comment = await storage.createComment(commentData);
      
      // Notify post author via Discord
      const post = await storage.getPost(commentData.postId);
      if (post) {
        await discordIntegration.notifyComment(comment, post);
      }
      
      res.json(comment);
    } catch (error) {
      res.status(400).json({ message: "Invalid comment data" });
    }
  });
  
  // Challenges routes
  app.get("/api/challenges", async (req, res) => {
    const challenges = await storage.getActiveChallenges();
    res.json(challenges);
  });
  
  app.get("/api/challenges/:id", async (req, res) => {
    const id = parseInt(req.params.id);
    const challenge = await storage.getChallenge(id);
    if (!challenge) {
      return res.status(404).json({ message: "Challenge not found" });
    }
    res.json(challenge);
  });
  
  app.post("/api/challenges", async (req, res) => {
    try {
      const challengeData = insertChallengeSchema.parse(req.body);
      const challenge = await storage.createChallenge(challengeData);
      res.json(challenge);
    } catch (error) {
      res.status(400).json({ message: "Invalid challenge data" });
    }
  });
  
  app.post("/api/challenges/:id/join", async (req, res) => {
    const challengeId = parseInt(req.params.id);
    const { userId } = req.body;
    try {
      const participant = await storage.joinChallenge(challengeId, userId);
      
      // Share to Discord when joining challenge
      const challenge = await storage.getChallenge(challengeId);
      if (challenge) {
        await discordIntegration.shareChallengParticipation(userId, challenge);
      }
      
      res.json(participant);
    } catch (error) {
      res.status(400).json({ message: "Failed to join challenge" });
    }
  });
  
  app.patch("/api/challenges/:id/progress", async (req, res) => {
    const challengeId = parseInt(req.params.id);
    const { userId, progress } = req.body;
    try {
      await storage.updateChallengeProgress(challengeId, userId, progress);
      res.json({ success: true });
    } catch (error) {
      res.status(400).json({ message: "Failed to update challenge progress" });
    }
  });
  
  app.get("/api/users/:userId/challenges", async (req, res) => {
    const userId = parseInt(req.params.userId);
    const challenges = await storage.getUserChallenges(userId);
    res.json(challenges);
  });
  
  // Badges & Gamification routes
  app.get("/api/badges", async (req, res) => {
    const badges = await storage.getBadges();
    res.json(badges);
  });
  
  app.get("/api/users/:userId/badges", async (req, res) => {
    const userId = parseInt(req.params.userId);
    const badges = await storage.getUserBadges(userId);
    res.json(badges);
  });
  
  app.post("/api/users/:userId/badges/:badgeId", async (req, res) => {
    const userId = parseInt(req.params.userId);
    const badgeId = parseInt(req.params.badgeId);
    try {
      const userBadge = await storage.awardBadge(userId, badgeId);
      res.json(userBadge);
    } catch (error) {
      res.status(400).json({ message: "Failed to award badge" });
    }
  });
  
  app.get("/api/users/:userId/streak", async (req, res) => {
    const userId = parseInt(req.params.userId);
    const streak = await storage.getUserStreak(userId);
    res.json(streak || { userId, currentStreak: 0, longestStreak: 0, lastPracticeDate: null });
  });
  
  app.post("/api/users/:userId/streak", async (req, res) => {
    const userId = parseInt(req.params.userId);
    try {
      const streak = await storage.updateStreak(userId);
      res.json(streak);
    } catch (error) {
      res.status(400).json({ message: "Failed to update streak" });
    }
  });

  // Discord Integration Routes
  app.get("/api/discord/connection/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const connection = await storage.getDiscordConnection(userId);
      res.json(connection || null);
    } catch (error) {
      console.error("Error fetching Discord connection:", error);
      res.status(500).json({ message: "Failed to fetch Discord connection" });
    }
  });

  app.delete("/api/discord/connection/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      await storage.deleteDiscordConnection(userId);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting Discord connection:", error);
      res.status(500).json({ message: "Failed to delete Discord connection" });
    }
  });

  app.get("/api/discord/servers", async (req, res) => {
    try {
      const servers = await storage.getDiscordServers();
      res.json(servers);
    } catch (error) {
      console.error("Error fetching Discord servers:", error);
      res.status(500).json({ message: "Failed to fetch Discord servers" });
    }
  });

  app.get("/api/discord/settings/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const settings = await storage.getDiscordShareSettings(userId);
      res.json(settings || null);
    } catch (error) {
      console.error("Error fetching Discord settings:", error);
      res.status(500).json({ message: "Failed to fetch Discord settings" });
    }
  });

  app.put("/api/discord/settings/:userId", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const settings = await storage.updateDiscordShareSettings(userId, req.body);
      res.json(settings);
    } catch (error) {
      console.error("Error updating Discord settings:", error);
      res.status(500).json({ message: "Failed to update Discord settings" });
    }
  });

  app.post("/api/discord/test-share", async (req, res) => {
    try {
      const { userId, type } = req.body;
      
      // Test different share types
      switch (type) {
        case 'achievement':
          await discordIntegration.shareAchievement(userId, {
            id: 999,
            userId,
            title: "Test Achievement",
            description: "This is a test achievement share",
            icon: "🏆",
            type: "practice",
            shared: false,
            createdAt: new Date()
          });
          break;
          
        case 'session':
          await discordIntegration.sharePracticeSession(userId, {
            duration: 300,
            accuracy: 0.92,
            notesHit: 145,
            floor: 3
          });
          break;
          
        case 'progress':
          await discordIntegration.shareFloorCompletion(userId, 3, "Mixed Voice");
          break;
          
        default:
          return res.status(400).json({ message: "Invalid test type" });
      }
      
      res.json({ success: true, message: `Test ${type} share sent to Discord` });
    } catch (error) {
      console.error("Error sending test share:", error);
      res.status(500).json({ message: "Failed to send test share" });
    }
  });

  // Discord OAuth route (simplified for demo)
  app.get("/api/discord/auth", (req, res) => {
    // In a real implementation, this would redirect to Discord's OAuth page
    // For demo purposes, we'll just show a message
    res.send(`
      <html>
        <body style="background: #1a1a1a; color: white; font-family: sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh;">
          <div style="text-align: center;">
            <h2>Discord OAuth Integration</h2>
            <p>In a production environment, this would redirect to Discord's OAuth page.</p>
            <p>For this demo, Discord integration is simulated.</p>
            <a href="/discord" style="color: #8BF9F5;">Return to Discord settings</a>
          </div>
        </body>
      </html>
    `);
  });

  // Admin/Moderation Routes
  app.get("/api/admin/reports", async (req, res) => {
    try {
      const status = req.query.status as string | undefined;
      const reports = await storage.getReports(status);
      res.json(reports);
    } catch (error) {
      console.error('Error fetching reports:', error);
      res.status(500).json({ error: 'Failed to fetch reports' });
    }
  });

  app.post("/api/admin/reports", async (req, res) => {
    try {
      const report = await storage.createReport(req.body);
      res.json(report);
    } catch (error) {
      console.error('Error creating report:', error);
      res.status(500).json({ error: 'Failed to create report' });
    }
  });

  app.patch("/api/admin/reports/:reportId", async (req, res) => {
    try {
      const reportId = parseInt(req.params.reportId);
      const { status, resolvedBy } = req.body;
      const report = await storage.updateReportStatus(reportId, status, resolvedBy);
      res.json(report);
    } catch (error) {
      console.error('Error updating report:', error);
      res.status(500).json({ error: 'Failed to update report' });
    }
  });

  app.get("/api/admin/moderation-actions", async (req, res) => {
    try {
      const targetUserId = req.query.userId ? parseInt(req.query.userId as string) : undefined;
      const actions = await storage.getModerationActions(targetUserId);
      res.json(actions);
    } catch (error) {
      console.error('Error fetching moderation actions:', error);
      res.status(500).json({ error: 'Failed to fetch moderation actions' });
    }
  });

  app.post("/api/admin/moderation-actions", async (req, res) => {
    try {
      const action = await storage.createModerationAction(req.body);
      res.json(action);
    } catch (error) {
      console.error('Error creating moderation action:', error);
      res.status(500).json({ error: 'Failed to create moderation action' });
    }
  });

  app.get("/api/admin/announcements", async (req, res) => {
    try {
      const active = req.query.active === 'true' ? true : req.query.active === 'false' ? false : undefined;
      const announcements = await storage.getAnnouncements(active);
      res.json(announcements);
    } catch (error) {
      console.error('Error fetching announcements:', error);
      res.status(500).json({ error: 'Failed to fetch announcements' });
    }
  });

  app.post("/api/admin/announcements", async (req, res) => {
    try {
      const announcement = await storage.createAnnouncement(req.body);
      res.json(announcement);
    } catch (error) {
      console.error('Error creating announcement:', error);
      res.status(500).json({ error: 'Failed to create announcement' });
    }
  });

  app.patch("/api/admin/announcements/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const announcement = await storage.updateAnnouncement(id, req.body);
      res.json(announcement);
    } catch (error) {
      console.error('Error updating announcement:', error);
      res.status(500).json({ error: 'Failed to update announcement' });
    }
  });

  app.get("/api/admin/stats/users", async (req, res) => {
    try {
      const stats = await storage.getUserStats();
      res.json(stats);
    } catch (error) {
      console.error('Error fetching user stats:', error);
      res.status(500).json({ error: 'Failed to fetch user stats' });
    }
  });

  app.get("/api/admin/stats/groups", async (req, res) => {
    try {
      const stats = await storage.getGroupStats();
      res.json(stats);
    } catch (error) {
      console.error('Error fetching group stats:', error);
      res.status(500).json({ error: 'Failed to fetch group stats' });
    }
  });

  app.post("/api/admin/users/:userId/ban", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      const { reason, duration } = req.body;
      await storage.banUser(userId, reason, duration);
      res.json({ success: true });
    } catch (error) {
      console.error('Error banning user:', error);
      res.status(500).json({ error: 'Failed to ban user' });
    }
  });

  app.post("/api/admin/users/:userId/unban", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      await storage.unbanUser(userId);
      res.json({ success: true });
    } catch (error) {
      console.error('Error unbanning user:', error);
      res.status(500).json({ error: 'Failed to unban user' });
    }
  });

  app.delete("/api/admin/posts/:postId", async (req, res) => {
    try {
      const postId = parseInt(req.params.postId);
      await storage.deletePost(postId);
      res.json({ success: true });
    } catch (error) {
      console.error('Error deleting post:', error);
      res.status(500).json({ error: 'Failed to delete post' });
    }
  });

  app.delete("/api/admin/comments/:commentId", async (req, res) => {
    try {
      const commentId = parseInt(req.params.commentId);
      await storage.deleteComment(commentId);
      res.json({ success: true });
    } catch (error) {
      console.error('Error deleting comment:', error);
      res.status(500).json({ error: 'Failed to delete comment' });
    }
  });

  app.post("/api/admin/users/:userId/promote", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      await storage.promoteToModerator(userId);
      res.json({ success: true });
    } catch (error) {
      console.error('Error promoting user:', error);
      res.status(500).json({ error: 'Failed to promote user' });
    }
  });

  app.post("/api/admin/users/:userId/demote", async (req, res) => {
    try {
      const userId = parseInt(req.params.userId);
      await storage.demoteFromModerator(userId);
      res.json({ success: true });
    } catch (error) {
      console.error('Error demoting user:', error);
      res.status(500).json({ error: 'Failed to demote user' });
    }
  });

  // Seed data endpoint (for development)
  app.post("/api/seed-community", async (req, res) => {
    try {
      // Create mock groups
      const groups = [
        {
          name: "Mixed Voice Masters",
          description: "For singers working on their mix voice technique and Floor 3 exercises",
          tags: ["technique", "mix-voice", "floor-3"],
          creatorId: 1,
          memberCount: 45
        },
        {
          name: "Beginner Singers Unite",
          description: "A supportive community for those just starting their vocal journey",
          tags: ["beginners", "fundamentals", "support"],
          creatorId: 1,
          memberCount: 128
        },
        {
          name: "Head Voice Heroes",
          description: "Mastering the upper registers and Floor 4 techniques",
          tags: ["advanced", "head-voice", "floor-4"],
          creatorId: 1,
          memberCount: 32
        },
        {
          name: "Daily Practice Club",
          description: "Accountability group for consistent daily practice",
          tags: ["general", "practice", "accountability"],
          creatorId: 1,
          memberCount: 89
        },
        {
          name: "Rock & Pop Vocals",
          description: "Genre-specific techniques for contemporary singers",
          tags: ["genre", "rock", "pop", "contemporary"],
          creatorId: 1,
          memberCount: 67
        },
        {
          name: "Vocal Health & Wellness",
          description: "Tips and discussions about maintaining vocal health",
          tags: ["general", "health", "wellness"],
          creatorId: 1,
          memberCount: 156
        }
      ];

      const createdGroups = [];
      for (const group of groups) {
        const created = await storage.createGroup(group);
        createdGroups.push(created);
        // Auto-join user to first 3 groups
        if (createdGroups.length <= 3) {
          await storage.joinGroup(created.id, 1);
        }
      }

      // Create mock challenges
      const challenges = [
        {
          title: "30-Day Mix Voice Challenge",
          description: "Master your mix voice with daily exercises focusing on smooth transitions",
          type: "monthly",
          targetMetric: "floor_progress",
          targetValue: 30,
          startDate: new Date(),
          endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          rewardPoints: 500,
          participantCount: 28
        },
        {
          title: "Weekly High Notes",
          description: "Hit your highest notes safely with progressive exercises",
          type: "weekly",
          targetMetric: "pitch_accuracy",
          targetValue: 85,
          startDate: new Date(),
          endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          rewardPoints: 150,
          participantCount: 45
        },
        {
          title: "Vibrato Mastery",
          description: "Develop natural, controlled vibrato in 21 days",
          type: "monthly",
          targetMetric: "practice_time",
          targetValue: 21,
          startDate: new Date(),
          endDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000),
          rewardPoints: 300,
          participantCount: 19
        }
      ];

      for (const challenge of challenges) {
        await storage.createChallenge(challenge);
      }

      // Create sample posts for joined groups
      const samplePosts = [
        {
          userId: 1,
          groupId: createdGroups[0].id,
          content: "Just hit my first clean C5 in mixed voice! The elevator visualization really helped me find the right placement. Floor 3 feels so much more stable now! 🎉",
          likesCount: 12,
          commentsCount: 3
        },
        {
          userId: 1,
          groupId: createdGroups[1].id,
          content: "Day 15 of practice - finally understanding the difference between chest and head voice. This app's visual feedback is a game changer!",
          likesCount: 24,
          commentsCount: 7
        },
        {
          userId: 1,
          groupId: createdGroups[0].id,
          content: "Anyone else struggling with the transition around A4? Would love some tips on smoothing out that passaggio area.",
          likesCount: 8,
          commentsCount: 5
        }
      ];

      for (const post of samplePosts) {
        await storage.createPost(post);
      }

      // Create badges
      const badges = [
        {
          name: "Floor 1 Complete",
          description: "Mastered the fundamentals of Vocal Fry",
          iconUrl: "🎯",
          category: "achievement",
          requirement: "complete_floor_1",
          points: 100
        },
        {
          name: "Mix Voice Master",
          description: "Achieved smooth transitions in Floor 3",
          iconUrl: "🎵",
          category: "achievement",
          requirement: "complete_floor_3",
          points: 300
        },
        {
          name: "Community Leader",
          description: "Created 5 popular posts",
          iconUrl: "👥",
          category: "social",
          requirement: "popular_posts_5",
          points: 200
        },
        {
          name: "Practice Streak",
          description: "7 days of consecutive practice",
          iconUrl: "🔥",
          category: "practice",
          requirement: "practice_streak_7",
          points: 150
        },
        {
          name: "Challenge Champion",
          description: "Completed 3 challenges",
          iconUrl: "🏆",
          category: "special",
          requirement: "challenges_3",
          points: 250
        }
      ];

      const createdBadges = [];
      for (const badge of badges) {
        const created = await storage.createBadge(badge);
        createdBadges.push(created);
      }

      // Award some badges to the user
      await storage.awardBadge(1, createdBadges[0].id); // Floor 1 Complete
      await storage.awardBadge(1, createdBadges[3].id); // Practice Streak

      res.json({ 
        message: "Community seeded successfully",
        groups: createdGroups.length,
        challenges: challenges.length,
        posts: samplePosts.length,
        badges: createdBadges.length
      });
    } catch (error) {
      console.error("Error seeding community:", error);
      res.status(500).json({ message: "Failed to seed community data" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
