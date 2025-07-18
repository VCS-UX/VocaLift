import type { Express } from "express";
import { createServer, type Server } from "http";
import { z } from "zod";
import { storage } from "./storage";
import { insertSessionSchema, insertVideoAnalysisSchema, insertCourseSchema, insertLessonSchema } from "@shared/schema";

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

  const httpServer = createServer(app);
  return httpServer;
}
