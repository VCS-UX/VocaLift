import type { Express } from "express";
import { createServer, type Server } from "http";
import { z } from "zod";
import { storage } from "./storage";
import { 
  insertSessionSchema, insertVideoAnalysisSchema, insertCourseSchema, insertLessonSchema,
  insertGroupSchema, insertPostSchema, insertCommentSchema, insertChallengeSchema
} from "@shared/schema";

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
  
  app.get("/api/users/:userId/groups", async (req, res) => {
    const userId = parseInt(req.params.userId);
    const groups = await storage.getUserGroups(userId);
    res.json(groups);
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
      const postData = insertPostSchema.parse(req.body);
      const post = await storage.createPost(postData);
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

  const httpServer = createServer(app);
  return httpServer;
}
