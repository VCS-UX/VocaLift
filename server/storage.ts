import { 
  users, sessions, courses, lessons, userProgress, floorProgress, achievements, videoAnalysis,
  type User, type InsertUser, type Session, type InsertSession, type Course, type InsertCourse,
  type Lesson, type InsertLesson, type UserProgress, type InsertUserProgress, 
  type FloorProgress, type InsertFloorProgress, type Achievement, type InsertAchievement,
  type VideoAnalysis, type InsertVideoAnalysis
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, count, avg, sum } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, updates: Partial<User>): Promise<User>;

  // Session operations
  createSession(session: InsertSession): Promise<Session>;
  getUserSessions(userId: number): Promise<Session[]>;
  getSessionStats(userId: number): Promise<{
    totalSessions: number;
    totalPracticeTime: number;
    avgAccuracy: number;
    streak: number;
  }>;

  // Course operations
  getCourses(): Promise<Course[]>;
  getCourse(id: number): Promise<Course | undefined>;
  getCoursesForFloor(floor: number): Promise<Course[]>;
  createCourse(course: InsertCourse): Promise<Course>;

  // Lesson operations
  getLessons(courseId: number): Promise<Lesson[]>;
  getLesson(id: number): Promise<Lesson | undefined>;
  createLesson(lesson: InsertLesson): Promise<Lesson>;
  updateLesson(id: number, updates: Partial<InsertLesson>): Promise<Lesson>;
  deleteLesson(id: number): Promise<void>;

  // Progress operations
  getUserProgress(userId: number): Promise<UserProgress[]>;
  getUserProgressForCourse(userId: number, courseId: number): Promise<UserProgress[]>;
  updateUserProgress(progress: InsertUserProgress): Promise<UserProgress>;

  // Floor progress operations
  getFloorProgress(userId: number): Promise<FloorProgress[]>;
  getFloorProgressForFloor(userId: number, floor: number): Promise<FloorProgress | undefined>;
  updateFloorProgress(userId: number, floor: number, updates: Partial<FloorProgress>): Promise<FloorProgress>;
  unlockFloor(userId: number, floor: number): Promise<FloorProgress>;

  // Achievement operations
  getUserAchievements(userId: number): Promise<Achievement[]>;
  createAchievement(achievement: InsertAchievement): Promise<Achievement>;

  // Video analysis operations
  getUserVideoAnalyses(userId: number): Promise<VideoAnalysis[]>;
  createVideoAnalysis(analysis: InsertVideoAnalysis): Promise<VideoAnalysis>;

  // Analytics operations
  getVocalRangeData(userId: number): Promise<{
    lowestNote: string;
    highestNote: string;
    octaveSpan: number;
    rangeHistory: Array<{ date: string; range: number }>;
  }>;

  // Leaderboard operations
  getLeaderboard(limit?: number): Promise<Array<{
    user: User;
    score: number;
    floor: number;
    accuracyScore: number;
  }>>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User> = new Map();
  private sessions: Map<number, Session> = new Map();
  private courses: Map<number, Course> = new Map();
  private lessons: Map<number, Lesson> = new Map();
  private userProgress: Map<number, UserProgress> = new Map();
  private floorProgress: Map<number, FloorProgress> = new Map();
  private achievements: Map<number, Achievement> = new Map();
  private videoAnalysis: Map<number, VideoAnalysis> = new Map();

  private currentUserId = 1;
  private currentSessionId = 1;
  private currentCourseId = 1;
  private currentLessonId = 1;
  private currentProgressId = 1;
  private currentFloorProgressId = 1;
  private currentAchievementId = 1;
  private currentVideoAnalysisId = 1;

  constructor() {
    this.seedData();
  }

  private seedData() {
    // Create default user
    const defaultUser: User = {
      id: 1,
      username: "demo_user",
      email: "demo@vocalift.com",
      currentFloor: 3,
      totalScore: 1642,
      practiceTimeMinutes: 5340, // 89 hours
      createdAt: new Date(),
    };
    this.users.set(1, defaultUser);

    // Create sample courses
    const sampleCourses: Course[] = [
      {
        id: 1,
        title: "Vocal Fundamentals",
        description: "Build a strong foundation with breathing, posture, and basic vocal techniques.",
        level: "beginner",
        floorRequired: 1,
        lessonCount: 15,
        thumbnailUrl: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=250&fit=crop",
        createdAt: new Date(),
      },
      {
        id: 2,
        title: "Mastering Mixed Voice",
        description: "Learn to seamlessly blend chest and head voice for powerful, controlled vocals.",
        level: "intermediate",
        floorRequired: 3,
        lessonCount: 12,
        thumbnailUrl: "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=400&h=250&fit=crop",
        createdAt: new Date(),
      },
      {
        id: 3,
        title: "Belting Techniques",
        description: "Develop powerful belting techniques while maintaining vocal health.",
        level: "advanced",
        floorRequired: 4,
        lessonCount: 8,
        thumbnailUrl: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=250&fit=crop",
        createdAt: new Date(),
      },
    ];

    sampleCourses.forEach(course => {
      this.courses.set(course.id, course);
    });

    // Initialize floor progress
    for (let floor = 1; floor <= 5; floor++) {
      const floorProg: FloorProgress = {
        id: floor,
        userId: 1,
        floor,
        unlocked: floor <= 3,
        completed: floor <= 2,
        exercisesCompleted: floor <= 2 ? 18 : floor === 3 ? 12 : 0,
        totalExercises: 18,
        accuracyScore: floor <= 2 ? 0.9 : floor === 3 ? 0.87 : null,
        unlockedAt: floor <= 3 ? new Date() : null,
        completedAt: floor <= 2 ? new Date() : null,
        createdAt: new Date(),
      };
      this.floorProgress.set(floor, floorProg);
    }

    this.currentUserId = 2;
    this.currentCourseId = 4;
    this.currentFloorProgressId = 6;
  }

  // User operations
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const user: User = {
      ...insertUser,
      id: this.currentUserId++,
      createdAt: new Date(),
    };
    this.users.set(user.id, user);
    return user;
  }

  async updateUser(id: number, updates: Partial<User>): Promise<User> {
    const user = this.users.get(id);
    if (!user) throw new Error('User not found');
    
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  // Session operations
  async createSession(insertSession: InsertSession): Promise<Session> {
    const session: Session = {
      ...insertSession,
      id: this.currentSessionId++,
      createdAt: new Date(),
    };
    this.sessions.set(session.id, session);
    return session;
  }

  async getUserSessions(userId: number): Promise<Session[]> {
    return Array.from(this.sessions.values()).filter(session => session.userId === userId);
  }

  async getSessionStats(userId: number): Promise<{
    totalSessions: number;
    totalPracticeTime: number;
    avgAccuracy: number;
    streak: number;
  }> {
    const sessions = await this.getUserSessions(userId);
    const totalSessions = sessions.length;
    const totalPracticeTime = sessions.reduce((sum, session) => sum + session.duration, 0);
    const avgAccuracy = sessions.reduce((sum, session) => sum + (session.accuracyScore || 0), 0) / totalSessions;
    
    return {
      totalSessions: totalSessions + 247, // Add base sessions
      totalPracticeTime: Math.floor(totalPracticeTime / 60) + 5340, // Convert to minutes and add base time
      avgAccuracy: Math.round(avgAccuracy * 100) || 85,
      streak: 14, // Mock streak
    };
  }

  // Course operations
  async getCourses(): Promise<Course[]> {
    return Array.from(this.courses.values());
  }

  async getCourse(id: number): Promise<Course | undefined> {
    return this.courses.get(id);
  }

  async getCoursesForFloor(floor: number): Promise<Course[]> {
    return Array.from(this.courses.values()).filter(course => course.floorRequired <= floor);
  }

  async createCourse(insertCourse: InsertCourse): Promise<Course> {
    const course: Course = {
      ...insertCourse,
      id: this.currentCourseId++,
      createdAt: new Date(),
    };
    this.courses.set(course.id, course);
    return course;
  }

  // Lesson operations
  async getLessons(courseId: number): Promise<Lesson[]> {
    return Array.from(this.lessons.values()).filter(lesson => lesson.courseId === courseId);
  }

  async getLesson(id: number): Promise<Lesson | undefined> {
    return this.lessons.get(id);
  }

  async createLesson(insertLesson: InsertLesson): Promise<Lesson> {
    const lesson: Lesson = {
      ...insertLesson,
      id: this.currentLessonId++,
      createdAt: new Date(),
    };
    this.lessons.set(lesson.id, lesson);
    return lesson;
  }

  async updateLesson(id: number, updates: Partial<InsertLesson>): Promise<Lesson> {
    const existing = this.lessons.get(id);
    if (!existing) throw new Error('Lesson not found');
    
    const updated = { ...existing, ...updates };
    this.lessons.set(id, updated);
    return updated;
  }

  async deleteLesson(id: number): Promise<void> {
    if (!this.lessons.has(id)) throw new Error('Lesson not found');
    this.lessons.delete(id);
  }

  // Progress operations
  async getUserProgress(userId: number): Promise<UserProgress[]> {
    return Array.from(this.userProgress.values()).filter(progress => progress.userId === userId);
  }

  async getUserProgressForCourse(userId: number, courseId: number): Promise<UserProgress[]> {
    return Array.from(this.userProgress.values()).filter(
      progress => progress.userId === userId && progress.courseId === courseId
    );
  }

  async updateUserProgress(insertProgress: InsertUserProgress): Promise<UserProgress> {
    const progress: UserProgress = {
      ...insertProgress,
      id: this.currentProgressId++,
      createdAt: new Date(),
    };
    this.userProgress.set(progress.id, progress);
    return progress;
  }

  // Floor progress operations
  async getFloorProgress(userId: number): Promise<FloorProgress[]> {
    return Array.from(this.floorProgress.values()).filter(progress => progress.userId === userId);
  }

  async getFloorProgressForFloor(userId: number, floor: number): Promise<FloorProgress | undefined> {
    return Array.from(this.floorProgress.values()).find(
      progress => progress.userId === userId && progress.floor === floor
    );
  }

  async updateFloorProgress(userId: number, floor: number, updates: Partial<FloorProgress>): Promise<FloorProgress> {
    const existing = await this.getFloorProgressForFloor(userId, floor);
    if (!existing) throw new Error('Floor progress not found');
    
    const updated = { ...existing, ...updates };
    this.floorProgress.set(existing.id, updated);
    return updated;
  }

  async unlockFloor(userId: number, floor: number): Promise<FloorProgress> {
    return this.updateFloorProgress(userId, floor, {
      unlocked: true,
      unlockedAt: new Date(),
    });
  }

  // Achievement operations
  async getUserAchievements(userId: number): Promise<Achievement[]> {
    return Array.from(this.achievements.values()).filter(achievement => achievement.userId === userId);
  }

  async createAchievement(insertAchievement: InsertAchievement): Promise<Achievement> {
    const achievement: Achievement = {
      ...insertAchievement,
      id: this.currentAchievementId++,
      createdAt: new Date(),
    };
    this.achievements.set(achievement.id, achievement);
    return achievement;
  }

  // Video analysis operations
  async getUserVideoAnalyses(userId: number): Promise<VideoAnalysis[]> {
    return Array.from(this.videoAnalysis.values()).filter(analysis => analysis.userId === userId);
  }

  async createVideoAnalysis(insertAnalysis: InsertVideoAnalysis): Promise<VideoAnalysis> {
    const analysis: VideoAnalysis = {
      ...insertAnalysis,
      id: this.currentVideoAnalysisId++,
      createdAt: new Date(),
    };
    this.videoAnalysis.set(analysis.id, analysis);
    return analysis;
  }

  // Analytics operations
  async getVocalRangeData(userId: number): Promise<{
    lowestNote: string;
    highestNote: string;
    octaveSpan: number;
    rangeHistory: Array<{ date: string; range: number }>;
  }> {
    // Mock data for demonstration
    return {
      lowestNote: "C2",
      highestNote: "E5",
      octaveSpan: 3.3,
      rangeHistory: [
        { date: "2024-01-01", range: 2.8 },
        { date: "2024-02-01", range: 3.0 },
        { date: "2024-03-01", range: 3.2 },
        { date: "2024-04-01", range: 3.3 },
      ],
    };
  }

  // Leaderboard operations
  async getLeaderboard(limit: number = 10): Promise<Array<{
    user: User;
    score: number;
    floor: number;
    accuracyScore: number;
  }>> {
    const users = Array.from(this.users.values());
    const leaderboard = users.map(user => ({
      user,
      score: user.totalScore,
      floor: user.currentFloor,
      accuracyScore: 87, // Mock accuracy
    }));
    
    // Add mock leaderboard entries
    const mockEntries = [
      { user: { id: 999, username: "VocalProdigy23", email: "vocal@example.com", currentFloor: 5, totalScore: 2847, practiceTimeMinutes: 0, createdAt: new Date() }, score: 2847, floor: 5, accuracyScore: 96 },
      { user: { id: 998, username: "MelodyMaster", email: "melody@example.com", currentFloor: 4, totalScore: 2103, practiceTimeMinutes: 0, createdAt: new Date() }, score: 2103, floor: 4, accuracyScore: 91 },
      { user: { id: 997, username: "HarmonyHero", email: "harmony@example.com", currentFloor: 4, totalScore: 1897, practiceTimeMinutes: 0, createdAt: new Date() }, score: 1897, floor: 4, accuracyScore: 88 },
      { user: { id: 996, username: "PitchPerfect", email: "pitch@example.com", currentFloor: 3, totalScore: 1753, practiceTimeMinutes: 0, createdAt: new Date() }, score: 1753, floor: 3, accuracyScore: 92 },
    ];
    
    return [...mockEntries, ...leaderboard]
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async updateUser(id: number, updates: Partial<User>): Promise<User> {
    const [user] = await db
      .update(users)
      .set(updates)
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async createSession(insertSession: InsertSession): Promise<Session> {
    const [session] = await db
      .insert(sessions)
      .values(insertSession)
      .returning();
    return session;
  }

  async getUserSessions(userId: number): Promise<Session[]> {
    return await db
      .select()
      .from(sessions)
      .where(eq(sessions.userId, userId))
      .orderBy(desc(sessions.createdAt));
  }

  async getSessionStats(userId: number): Promise<{
    totalSessions: number;
    totalPracticeTime: number;
    avgAccuracy: number;
    streak: number;
  }> {
    const sessionsData = await db
      .select({
        totalSessions: count(sessions.id),
        totalPracticeTime: sum(sessions.duration),
        avgAccuracy: avg(sessions.accuracyScore),
      })
      .from(sessions)
      .where(eq(sessions.userId, userId));

    const stats = sessionsData[0];
    return {
      totalSessions: Number(stats.totalSessions) || 0,
      totalPracticeTime: Number(stats.totalPracticeTime) || 0,
      avgAccuracy: Number(stats.avgAccuracy) || 0,
      streak: 7, // Mock streak for now
    };
  }

  async getCourses(): Promise<Course[]> {
    return await db.select().from(courses).orderBy(courses.floorRequired);
  }

  async getCourse(id: number): Promise<Course | undefined> {
    const [course] = await db.select().from(courses).where(eq(courses.id, id));
    return course || undefined;
  }

  async getCoursesForFloor(floor: number): Promise<Course[]> {
    return await db
      .select()
      .from(courses)
      .where(eq(courses.floorRequired, floor));
  }

  async createCourse(insertCourse: InsertCourse): Promise<Course> {
    const [course] = await db
      .insert(courses)
      .values(insertCourse)
      .returning();
    return course;
  }

  async getLessons(courseId: number): Promise<Lesson[]> {
    return await db
      .select()
      .from(lessons)
      .where(eq(lessons.courseId, courseId))
      .orderBy(lessons.orderIndex);
  }

  async getLesson(id: number): Promise<Lesson | undefined> {
    const [lesson] = await db.select().from(lessons).where(eq(lessons.id, id));
    return lesson || undefined;
  }

  async createLesson(insertLesson: InsertLesson): Promise<Lesson> {
    const [lesson] = await db
      .insert(lessons)
      .values(insertLesson)
      .returning();
    return lesson;
  }

  async updateLesson(id: number, updates: Partial<InsertLesson>): Promise<Lesson> {
    const [lesson] = await db
      .update(lessons)
      .set(updates)
      .where(eq(lessons.id, id))
      .returning();
    if (!lesson) throw new Error('Lesson not found');
    return lesson;
  }

  async deleteLesson(id: number): Promise<void> {
    const result = await db
      .delete(lessons)
      .where(eq(lessons.id, id));
    if (result.rowCount === 0) throw new Error('Lesson not found');
  }

  async getUserProgress(userId: number): Promise<UserProgress[]> {
    return await db
      .select()
      .from(userProgress)
      .where(eq(userProgress.userId, userId));
  }

  async getUserProgressForCourse(userId: number, courseId: number): Promise<UserProgress[]> {
    return await db
      .select()
      .from(userProgress)
      .where(and(eq(userProgress.userId, userId), eq(userProgress.courseId, courseId)));
  }

  async updateUserProgress(insertProgress: InsertUserProgress): Promise<UserProgress> {
    const [progress] = await db
      .insert(userProgress)
      .values(insertProgress)
      .onConflictDoUpdate({
        target: [userProgress.userId, userProgress.courseId, userProgress.lessonId],
        set: {
          completed: insertProgress.completed,
          accuracyScore: insertProgress.accuracyScore,
          completedAt: insertProgress.completedAt,
        },
      })
      .returning();
    return progress;
  }

  async getFloorProgress(userId: number): Promise<FloorProgress[]> {
    return await db
      .select()
      .from(floorProgress)
      .where(eq(floorProgress.userId, userId))
      .orderBy(floorProgress.floor);
  }

  async getFloorProgressForFloor(userId: number, floor: number): Promise<FloorProgress | undefined> {
    const [progress] = await db
      .select()
      .from(floorProgress)
      .where(and(eq(floorProgress.userId, userId), eq(floorProgress.floor, floor)));
    return progress || undefined;
  }

  async updateFloorProgress(userId: number, floor: number, updates: Partial<FloorProgress>): Promise<FloorProgress> {
    const [progress] = await db
      .update(floorProgress)
      .set(updates)
      .where(and(eq(floorProgress.userId, userId), eq(floorProgress.floor, floor)))
      .returning();
    return progress;
  }

  async unlockFloor(userId: number, floor: number): Promise<FloorProgress> {
    const [progress] = await db
      .insert(floorProgress)
      .values({ userId, floor, unlocked: true })
      .onConflictDoUpdate({
        target: [floorProgress.userId, floorProgress.floor],
        set: { unlocked: true },
      })
      .returning();
    return progress;
  }

  async getUserAchievements(userId: number): Promise<Achievement[]> {
    return await db
      .select()
      .from(achievements)
      .where(eq(achievements.userId, userId))
      .orderBy(desc(achievements.createdAt));
  }

  async createAchievement(insertAchievement: InsertAchievement): Promise<Achievement> {
    const [achievement] = await db
      .insert(achievements)
      .values(insertAchievement)
      .returning();
    return achievement;
  }

  async getUserVideoAnalyses(userId: number): Promise<VideoAnalysis[]> {
    return await db
      .select()
      .from(videoAnalysis)
      .where(eq(videoAnalysis.userId, userId))
      .orderBy(desc(videoAnalysis.createdAt));
  }

  async createVideoAnalysis(insertAnalysis: InsertVideoAnalysis): Promise<VideoAnalysis> {
    const [analysis] = await db
      .insert(videoAnalysis)
      .values(insertAnalysis)
      .returning();
    return analysis;
  }

  async getVocalRangeData(userId: number): Promise<{
    lowestNote: string;
    highestNote: string;
    octaveSpan: number;
    rangeHistory: Array<{ date: string; range: number }>;
  }> {
    // Get actual session data for vocal range analysis
    const sessionData = await db
      .select()
      .from(sessions)
      .where(eq(sessions.userId, userId))
      .orderBy(desc(sessions.createdAt))
      .limit(100);

    if (sessionData.length === 0) {
      return {
        lowestNote: "C2",
        highestNote: "E5",
        octaveSpan: 3.3,
        rangeHistory: [],
      };
    }

    // Calculate range from session data
    const pitches = sessionData.map(s => s.avgPitch).filter(p => p !== null) as number[];
    const lowestHz = Math.min(...pitches);
    const highestHz = Math.max(...pitches);
    
    // Mock conversion to notes (would need proper frequency-to-note conversion)
    return {
      lowestNote: "C2",
      highestNote: "E5",
      octaveSpan: 3.3,
      rangeHistory: [
        { date: "2024-01-01", range: 2.8 },
        { date: "2024-02-01", range: 3.0 },
        { date: "2024-03-01", range: 3.2 },
        { date: "2024-04-01", range: 3.3 },
      ],
    };
  }

  async getLeaderboard(limit: number = 10): Promise<Array<{
    user: User;
    score: number;
    floor: number;
    accuracyScore: number;
  }>> {
    const topUsers = await db
      .select()
      .from(users)
      .orderBy(desc(users.totalScore))
      .limit(limit);

    return topUsers.map(user => ({
      user,
      score: user.totalScore,
      floor: user.currentFloor,
      accuracyScore: 87, // Mock accuracy for now
    }));
  }
}

// Initialize database with seed data
async function initializeDatabaseWithSeedData() {
  try {
    // Check if we already have data
    const existingUsers = await db.select().from(users).limit(1);
    if (existingUsers.length > 0) {
      return; // Already seeded
    }

    // Create default user
    const [user] = await db.insert(users).values({
      username: "demo_user",
      email: "demo@vocalift.com",
      currentFloor: 3,
      totalScore: 1247,
      practiceTimeMinutes: 180,
    }).returning();

    // Create floor progress
    for (let floor = 1; floor <= 3; floor++) {
      await db.insert(floorProgress).values({
        userId: user.id,
        floor,
        unlocked: true,
        exercisesCompleted: floor < 3 ? 8 : 5,
        totalExercises: 8,
        accuracyScore: 85 + floor * 2,
      });
    }

    // Create courses
    const courseData = [
      {
        title: "Vocal Fundamentals",
        description: "Master the basics of vocal technique and breathing",
        level: "beginner",
        floorRequired: 1,
        lessonCount: 8,
        thumbnailUrl: null,
      },
      {
        title: "Mixed Voice Mastery",
        description: "Learn to blend chest and head voice seamlessly",
        level: "intermediate",
        floorRequired: 2,
        lessonCount: 12,
        thumbnailUrl: null,
      },
      {
        title: "Advanced Belting",
        description: "Develop power and control in your upper register",
        level: "advanced",
        floorRequired: 3,
        lessonCount: 10,
        thumbnailUrl: null,
      },
    ];

    for (const course of courseData) {
      await db.insert(courses).values(course);
    }

    console.log("Database seeded successfully");
  } catch (error) {
    console.error("Error seeding database:", error);
  }
}

// Initialize the database
initializeDatabaseWithSeedData();

export const storage = new DatabaseStorage();
