import { 
  users, sessions, courses, lessons, userProgress, floorProgress, achievements, videoAnalysis,
  groups, groupMembers, posts, postLikes, comments, challenges, challengeParticipants,
  badges, userBadges, streaks, reports, moderationActions, announcements,
  discordConnections, discordServers, discordShareSettings,
  type User, type InsertUser, type Session, type InsertSession, type Course, type InsertCourse,
  type Lesson, type InsertLesson, type UserProgress, type InsertUserProgress, 
  type FloorProgress, type InsertFloorProgress, type Achievement, type InsertAchievement,
  type VideoAnalysis, type InsertVideoAnalysis, type Group, type InsertGroup,
  type GroupMember, type InsertGroupMember, type Post, type InsertPost,
  type PostLike, type InsertPostLike, type Comment, type InsertComment,
  type Challenge, type InsertChallenge, type ChallengeParticipant, type InsertChallengeParticipant,
  type Badge, type InsertBadge, type UserBadge, type InsertUserBadge,
  type Streak, type InsertStreak, type Report, type InsertReport,
  type ModerationAction, type InsertModerationAction, type Announcement, type InsertAnnouncement,
  type DiscordConnection, type InsertDiscordConnection, type DiscordServer, type InsertDiscordServer,
  type DiscordShareSettings, type InsertDiscordShareSettings
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, count, avg, sum, sql, gte } from "drizzle-orm";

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
  
  // Community - Groups
  getGroups(): Promise<Group[]>;
  getGroup(id: number): Promise<Group | undefined>;
  getGroupByInviteCode(code: string): Promise<Group | undefined>;
  generateInviteCode(groupId: number): Promise<string>;
  createGroup(group: InsertGroup): Promise<Group>;
  joinGroup(groupId: number, userId: number): Promise<GroupMember>;
  leaveGroup(groupId: number, userId: number): Promise<void>;
  getGroupMembers(groupId: number): Promise<GroupMember[]>;
  getGroupMember(groupId: number, userId: number): Promise<GroupMember | undefined>;
  getUserGroups(userId: number): Promise<Group[]>;
  
  // Community - Posts
  getPosts(groupId?: number): Promise<Post[]>;
  getPost(id: number): Promise<Post | undefined>;
  createPost(post: InsertPost): Promise<Post>;
  deletePost(id: number): Promise<void>;
  likePost(postId: number, userId: number): Promise<void>;
  unlikePost(postId: number, userId: number): Promise<void>;
  
  // Community - Comments
  getComments(postId: number): Promise<Comment[]>;
  createComment(comment: InsertComment): Promise<Comment>;
  
  // Challenges
  getActiveChallenges(): Promise<Challenge[]>;
  getChallenge(id: number): Promise<Challenge | undefined>;
  createChallenge(challenge: InsertChallenge): Promise<Challenge>;
  joinChallenge(challengeId: number, userId: number): Promise<ChallengeParticipant>;
  updateChallengeProgress(challengeId: number, userId: number, progress: number): Promise<void>;
  getUserChallenges(userId: number): Promise<ChallengeParticipant[]>;
  
  // Badges & Gamification
  getBadges(): Promise<Badge[]>;
  createBadge(badge: InsertBadge): Promise<Badge>;
  getUserBadges(userId: number): Promise<UserBadge[]>;
  awardBadge(userId: number, badgeId: number): Promise<UserBadge>;
  getUserStreak(userId: number): Promise<Streak | undefined>;
  updateStreak(userId: number): Promise<Streak>;
  
  // Admin/Moderation operations
  getReports(status?: string): Promise<Report[]>;
  createReport(report: InsertReport): Promise<Report>;
  updateReportStatus(reportId: number, status: string, resolvedBy: number): Promise<Report>;
  createModerationAction(action: InsertModerationAction): Promise<ModerationAction>;
  getModerationActions(targetUserId?: number): Promise<ModerationAction[]>;
  getAnnouncements(active?: boolean): Promise<Announcement[]>;
  createAnnouncement(announcement: InsertAnnouncement): Promise<Announcement>;
  updateAnnouncement(id: number, updates: Partial<Announcement>): Promise<Announcement>;
  getUserStats(): Promise<{ totalUsers: number; activeUsers: number; newUsersToday: number }>;
  getGroupStats(): Promise<{ totalGroups: number; totalPosts: number; activeGroups: number }>;
  banUser(userId: number, reason: string, duration?: number): Promise<void>;
  unbanUser(userId: number): Promise<void>;
  deletePost(postId: number): Promise<void>;
  deleteComment(commentId: number): Promise<void>;
  promoteToModerator(userId: number): Promise<void>;
  demoteFromModerator(userId: number): Promise<void>;

  // Discord operations
  createDiscordConnection(connection: InsertDiscordConnection): Promise<DiscordConnection>;
  getDiscordConnection(userId: number): Promise<DiscordConnection | undefined>;
  updateDiscordConnection(userId: number, updates: Partial<InsertDiscordConnection>): Promise<DiscordConnection>;
  deleteDiscordConnection(userId: number): Promise<void>;
  
  createDiscordServer(server: InsertDiscordServer): Promise<DiscordServer>;
  getDiscordServers(): Promise<DiscordServer[]>;
  getDiscordServer(serverId: string): Promise<DiscordServer | undefined>;
  
  createDiscordShareSettings(settings: InsertDiscordShareSettings): Promise<DiscordShareSettings>;
  getDiscordShareSettings(userId: number): Promise<DiscordShareSettings | undefined>;
  updateDiscordShareSettings(userId: number, updates: Partial<InsertDiscordShareSettings>): Promise<DiscordShareSettings>;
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
  
  // Community storage
  private groups: Map<number, Group> = new Map();
  private groupMembers: Map<string, GroupMember> = new Map(); // key: `${groupId}-${userId}`
  private posts: Map<number, Post> = new Map();
  private postLikes: Map<string, PostLike> = new Map(); // key: `${postId}-${userId}`
  private comments: Map<number, Comment> = new Map();
  private challenges: Map<number, Challenge> = new Map();
  private challengeParticipants: Map<string, ChallengeParticipant> = new Map(); // key: `${challengeId}-${userId}`
  private badges: Map<number, Badge> = new Map();
  private userBadges: Map<string, UserBadge> = new Map(); // key: `${userId}-${badgeId}`
  private streaks: Map<number, Streak> = new Map(); // key: userId

  private currentUserId = 1;
  private currentSessionId = 1;
  private currentCourseId = 1;
  private currentLessonId = 1;
  private currentProgressId = 1;
  private currentFloorProgressId = 1;
  private currentAchievementId = 1;
  private currentVideoAnalysisId = 1;
  private currentGroupId = 1;
  private currentPostId = 1;
  private currentCommentId = 1;
  private currentChallengeId = 1;
  private currentBadgeId = 1;
  private currentUserBadgeId = 1;
  private currentStreakId = 1;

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
    
    // Initialize badges
    const badges: Badge[] = [
      {
        id: 1,
        name: "First Note",
        description: "Complete your first vocal exercise",
        imageUrl: "/assets/badge-first-note.svg",
        iconUrl: "/assets/badge-first-note.svg",
        category: "beginner",
        requirement: "Complete 1 vocal exercise",
        points: 10,
      },
      {
        id: 2,
        name: "Pitch Perfect",
        description: "Achieve 95% accuracy in pitch matching",
        imageUrl: "/assets/badge-pitch-perfect.svg",
        iconUrl: "/assets/badge-pitch-perfect.svg",
        category: "skill",
        requirement: "Achieve 95% pitch accuracy",
        points: 50,
      },
      {
        id: 3,
        name: "Streak Master",
        description: "Practice for 30 days in a row",
        imageUrl: "/assets/badge-streak-master.svg",
        iconUrl: "/assets/badge-streak-master.svg",
        category: "dedication",
        requirement: "30-day practice streak",
        points: 100,
      },
      {
        id: 4,
        name: "Floor Climber",
        description: "Unlock all 5 vocal floors",
        imageUrl: "/assets/badge-floor-climber.svg",
        iconUrl: "/assets/badge-floor-climber.svg",
        category: "achievement",
        requirement: "Unlock all floors",
        points: 200,
      },
    ];
    badges.forEach(badge => this.badges.set(badge.id, badge));
    
    // Award some badges to demo user
    this.awardBadge(1, 1); // First Note
    this.awardBadge(2, 2); // Pitch Perfect
    
    // Create sample groups
    const sampleGroups: Group[] = [
      {
        id: 1,
        name: "Beginners Unite",
        description: "A supportive community for vocal beginners",
        imageUrl: "/assets/group-beginners.svg",
        creatorId: 1,
        isPrivate: false,
        maxMembers: 100,
        memberCount: 45,
        createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
      },
      {
        id: 2,
        name: "Mixed Voice Masters",
        description: "Advanced techniques for mastering mixed voice",
        imageUrl: "/assets/group-mixed-voice.svg",
        creatorId: 999,
        isPrivate: false,
        maxMembers: 100,
        memberCount: 23,
        createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000), // 15 days ago
      },
      {
        id: 3,
        name: "Daily Practice Club",
        description: "Stay motivated with daily practice challenges",
        imageUrl: "/assets/group-daily-practice.svg",
        creatorId: 998,
        isPrivate: false,
        maxMembers: 100,
        memberCount: 67,
        createdAt: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000), // 45 days ago
      },
    ];
    sampleGroups.forEach(group => {
      this.groups.set(group.id, group);
      this.currentGroupId = Math.max(this.currentGroupId, group.id + 1);
    });
    
    // Add demo user to first group
    this.joinGroup(1, 1);
    
    // Create sample challenges
    const sampleChallenges: Challenge[] = [
      {
        id: 1,
        title: "30-Day Vocal Journey",
        description: "Practice every day for 30 days and unlock exclusive content",
        type: "streak",
        targetMetric: "practice_time",
        targetValue: 30,
        rewardPoints: 500,
        startDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000), // Started 10 days ago
        endDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000), // Ends in 20 days
        participantCount: 128,
        createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
      },
      {
        id: 2,
        title: "Pitch Accuracy Challenge",
        description: "Achieve 90% or higher pitch accuracy in 10 different exercises",
        type: "accuracy",
        targetMetric: "pitch_accuracy",
        targetValue: 10,
        rewardPoints: 300,
        startDate: new Date(),
        endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // Ends in 7 days
        participantCount: 84,
        createdAt: new Date(),
      },
    ];
    sampleChallenges.forEach(challenge => {
      this.challenges.set(challenge.id, challenge);
      this.currentChallengeId = Math.max(this.currentChallengeId, challenge.id + 1);
    });
    
    // Join demo user to first challenge
    this.joinChallenge(1, 1);
    this.updateChallengeProgress(1, 1, 33); // 10 days of 30 day challenge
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
  
  // Community - Groups
  async getGroups(): Promise<Group[]> {
    return Array.from(this.groups.values());
  }
  
  async getGroup(id: number): Promise<Group | undefined> {
    return this.groups.get(id);
  }

  async getGroupByInviteCode(code: string): Promise<Group | undefined> {
    return Array.from(this.groups.values()).find(g => g.inviteCode === code);
  }

  async generateInviteCode(groupId: number): Promise<string> {
    const group = this.groups.get(groupId);
    if (group?.inviteCode) return group.inviteCode;
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
    let code = '';
    for (let i = 0; i < 8; i++) code += chars.charAt(Math.floor(Math.random() * chars.length));
    if (group) group.inviteCode = code;
    return code;
  }
  
  async createGroup(insertGroup: InsertGroup): Promise<Group> {
    const group: Group = {
      ...insertGroup,
      id: this.currentGroupId++,
      memberCount: 1,
      createdAt: new Date(),
    };
    this.groups.set(group.id, group);
    
    // Add creator as member
    const member: GroupMember = {
      groupId: group.id,
      userId: insertGroup.createdBy,
      role: 'admin',
      joinedAt: new Date(),
    };
    this.groupMembers.set(`${group.id}-${insertGroup.createdBy}`, member);
    
    return group;
  }
  
  async joinGroup(groupId: number, userId: number): Promise<GroupMember> {
    const member: GroupMember = {
      groupId,
      userId,
      role: 'member',
      joinedAt: new Date(),
    };
    this.groupMembers.set(`${groupId}-${userId}`, member);
    
    // Update member count
    const group = this.groups.get(groupId);
    if (group) {
      group.memberCount++;
    }
    
    return member;
  }
  
  async leaveGroup(groupId: number, userId: number): Promise<void> {
    this.groupMembers.delete(`${groupId}-${userId}`);
    
    // Update member count
    const group = this.groups.get(groupId);
    if (group) {
      group.memberCount--;
    }
  }
  
  async getGroupMembers(groupId: number): Promise<GroupMember[]> {
    return Array.from(this.groupMembers.values())
      .filter(member => member.groupId === groupId);
  }

  async getGroupMember(groupId: number, userId: number): Promise<GroupMember | undefined> {
    return this.groupMembers.get(`${groupId}-${userId}`);
  }
  
  async getUserGroups(userId: number): Promise<Group[]> {
    const userGroupIds = Array.from(this.groupMembers.values())
      .filter(member => member.userId === userId)
      .map(member => member.groupId);
    
    return Array.from(this.groups.values())
      .filter(group => userGroupIds.includes(group.id));
  }
  
  // Community - Posts
  async getPosts(groupId?: number): Promise<Post[]> {
    const posts = Array.from(this.posts.values());
    return groupId ? posts.filter(post => post.groupId === groupId) : posts;
  }
  
  async getPost(id: number): Promise<Post | undefined> {
    return this.posts.get(id);
  }
  
  async createPost(insertPost: InsertPost): Promise<Post> {
    const post: Post = {
      ...insertPost,
      id: this.currentPostId++,
      likesCount: 0,
      commentsCount: 0,
      createdAt: new Date(),
    };
    this.posts.set(post.id, post);
    return post;
  }
  
  async deletePost(id: number): Promise<void> {
    this.posts.delete(id);
    
    // Delete related likes
    Array.from(this.postLikes.keys())
      .filter(key => key.startsWith(`${id}-`))
      .forEach(key => this.postLikes.delete(key));
    
    // Delete related comments
    Array.from(this.comments.values())
      .filter(comment => comment.postId === id)
      .forEach(comment => this.comments.delete(comment.id));
  }
  
  async likePost(postId: number, userId: number): Promise<void> {
    const like: PostLike = {
      postId,
      userId,
      createdAt: new Date(),
    };
    this.postLikes.set(`${postId}-${userId}`, like);
    
    // Update likes count
    const post = this.posts.get(postId);
    if (post) {
      post.likesCount++;
    }
  }
  
  async unlikePost(postId: number, userId: number): Promise<void> {
    this.postLikes.delete(`${postId}-${userId}`);
    
    // Update likes count
    const post = this.posts.get(postId);
    if (post) {
      post.likesCount--;
    }
  }
  
  // Community - Comments
  async getComments(postId: number): Promise<Comment[]> {
    return Array.from(this.comments.values())
      .filter(comment => comment.postId === postId);
  }
  
  async createComment(insertComment: InsertComment): Promise<Comment> {
    const comment: Comment = {
      ...insertComment,
      id: this.currentCommentId++,
      createdAt: new Date(),
    };
    this.comments.set(comment.id, comment);
    
    // Update comments count
    const post = this.posts.get(comment.postId);
    if (post) {
      post.commentsCount++;
    }
    
    return comment;
  }
  
  // Challenges
  async getActiveChallenges(): Promise<Challenge[]> {
    const now = new Date();
    return Array.from(this.challenges.values())
      .filter(challenge => challenge.endDate > now);
  }
  
  async getChallenge(id: number): Promise<Challenge | undefined> {
    return this.challenges.get(id);
  }
  
  async createChallenge(insertChallenge: InsertChallenge): Promise<Challenge> {
    const challenge: Challenge = {
      ...insertChallenge,
      id: this.currentChallengeId++,
      participantCount: 0,
      createdAt: new Date(),
    };
    this.challenges.set(challenge.id, challenge);
    return challenge;
  }
  
  async joinChallenge(challengeId: number, userId: number): Promise<ChallengeParticipant> {
    const participant: ChallengeParticipant = {
      challengeId,
      userId,
      progress: 0,
      joinedAt: new Date(),
    };
    this.challengeParticipants.set(`${challengeId}-${userId}`, participant);
    
    // Update participant count
    const challenge = this.challenges.get(challengeId);
    if (challenge) {
      challenge.participantCount++;
    }
    
    return participant;
  }
  
  async updateChallengeProgress(challengeId: number, userId: number, progress: number): Promise<void> {
    const participant = this.challengeParticipants.get(`${challengeId}-${userId}`);
    if (participant) {
      participant.progress = progress;
      if (progress >= 100 && !participant.completedAt) {
        participant.completedAt = new Date();
      }
    }
  }
  
  async getUserChallenges(userId: number): Promise<ChallengeParticipant[]> {
    return Array.from(this.challengeParticipants.values())
      .filter(participant => participant.userId === userId);
  }
  
  // Badges & Gamification
  async getBadges(): Promise<Badge[]> {
    return Array.from(this.badges.values());
  }
  
  async createBadge(insertBadge: InsertBadge): Promise<Badge> {
    const badge: Badge = {
      ...insertBadge,
      id: this.currentBadgeId++,
      createdAt: new Date(),
    };
    this.badges.set(badge.id, badge);
    return badge;
  }
  
  async getUserBadges(userId: number): Promise<UserBadge[]> {
    return Array.from(this.userBadges.values())
      .filter(userBadge => userBadge.userId === userId);
  }
  
  async awardBadge(userId: number, badgeId: number): Promise<UserBadge> {
    const userBadge: UserBadge = {
      id: this.currentUserBadgeId++,
      userId,
      badgeId,
      earnedAt: new Date(),
    };
    this.userBadges.set(`${userId}-${badgeId}`, userBadge);
    return userBadge;
  }
  
  async getUserStreak(userId: number): Promise<Streak | undefined> {
    return this.streaks.get(userId);
  }
  
  async updateStreak(userId: number): Promise<Streak> {
    const existingStreak = this.streaks.get(userId);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (existingStreak) {
      const lastPractice = existingStreak.lastPracticeDate ? new Date(existingStreak.lastPracticeDate) : today;
      lastPractice.setHours(0, 0, 0, 0);
      
      const dayDiff = Math.floor((today.getTime() - lastPractice.getTime()) / (1000 * 60 * 60 * 24));
      
      if (dayDiff === 0) {
        // Already practiced today
        return existingStreak;
      } else if (dayDiff === 1) {
        // Practiced yesterday, continue streak
        existingStreak.currentStreak = (existingStreak.currentStreak || 0) + 1;
        existingStreak.longestStreak = Math.max(existingStreak.longestStreak || 0, existingStreak.currentStreak);
        existingStreak.lastPracticeDate = today.toISOString().split('T')[0];
      } else {
        // Broke streak
        existingStreak.currentStreak = 1;
        existingStreak.lastPracticeDate = today.toISOString().split('T')[0];
      }
      
      return existingStreak;
    } else {
      // First practice
      const streak: Streak = {
        id: this.currentStreakId++,
        userId,
        currentStreak: 1,
        longestStreak: 1,
        lastPracticeDate: today.toISOString().split('T')[0],
        updatedAt: new Date(),
      };
      this.streaks.set(userId, streak);
      return streak;
    }
  }

  // Admin/Moderation operations - Not implemented in MemStorage
  async getReports(status?: string): Promise<Report[]> {
    throw new Error('Not implemented in MemStorage');
  }

  async createReport(report: InsertReport): Promise<Report> {
    throw new Error('Not implemented in MemStorage');
  }

  async updateReportStatus(reportId: number, status: string, resolvedBy: number): Promise<Report> {
    throw new Error('Not implemented in MemStorage');
  }

  async createModerationAction(action: InsertModerationAction): Promise<ModerationAction> {
    throw new Error('Not implemented in MemStorage');
  }

  async getModerationActions(targetUserId?: number): Promise<ModerationAction[]> {
    throw new Error('Not implemented in MemStorage');
  }

  async getAnnouncements(active?: boolean): Promise<Announcement[]> {
    throw new Error('Not implemented in MemStorage');
  }

  async createAnnouncement(announcement: InsertAnnouncement): Promise<Announcement> {
    throw new Error('Not implemented in MemStorage');
  }

  async updateAnnouncement(id: number, updates: Partial<Announcement>): Promise<Announcement> {
    throw new Error('Not implemented in MemStorage');
  }

  async getUserStats(): Promise<{ totalUsers: number; activeUsers: number; newUsersToday: number }> {
    throw new Error('Not implemented in MemStorage');
  }

  async getGroupStats(): Promise<{ totalGroups: number; totalPosts: number; activeGroups: number }> {
    throw new Error('Not implemented in MemStorage');
  }

  async banUser(userId: number, reason: string, duration?: number): Promise<void> {
    throw new Error('Not implemented in MemStorage');
  }

  async unbanUser(userId: number): Promise<void> {
    throw new Error('Not implemented in MemStorage');
  }

  async deletePost(postId: number): Promise<void> {
    throw new Error('Not implemented in MemStorage');
  }

  async deleteComment(commentId: number): Promise<void> {
    throw new Error('Not implemented in MemStorage');
  }

  async promoteToModerator(userId: number): Promise<void> {
    throw new Error('Not implemented in MemStorage');
  }

  async demoteFromModerator(userId: number): Promise<void> {
    throw new Error('Not implemented in MemStorage');
  }

  // Discord operations - Not implemented in MemStorage
  async createDiscordConnection(connection: InsertDiscordConnection): Promise<DiscordConnection> {
    throw new Error('Not implemented in MemStorage');
  }

  async getDiscordConnection(userId: number): Promise<DiscordConnection | undefined> {
    throw new Error('Not implemented in MemStorage');
  }

  async updateDiscordConnection(userId: number, updates: Partial<InsertDiscordConnection>): Promise<DiscordConnection> {
    throw new Error('Not implemented in MemStorage');
  }

  async deleteDiscordConnection(userId: number): Promise<void> {
    throw new Error('Not implemented in MemStorage');
  }

  async createDiscordServer(server: InsertDiscordServer): Promise<DiscordServer> {
    throw new Error('Not implemented in MemStorage');
  }

  async getDiscordServers(): Promise<DiscordServer[]> {
    throw new Error('Not implemented in MemStorage');
  }

  async getDiscordServer(serverId: string): Promise<DiscordServer | undefined> {
    throw new Error('Not implemented in MemStorage');
  }

  async createDiscordShareSettings(settings: InsertDiscordShareSettings): Promise<DiscordShareSettings> {
    throw new Error('Not implemented in MemStorage');
  }

  async getDiscordShareSettings(userId: number): Promise<DiscordShareSettings | undefined> {
    throw new Error('Not implemented in MemStorage');
  }

  async updateDiscordShareSettings(userId: number, updates: Partial<InsertDiscordShareSettings>): Promise<DiscordShareSettings> {
    throw new Error('Not implemented in MemStorage');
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
  
  // Community - Groups
  async getGroups(): Promise<Group[]> {
    return await db.select().from(groups).orderBy(desc(groups.memberCount));
  }
  
  async getGroup(id: number): Promise<Group | undefined> {
    const [group] = await db.select().from(groups).where(eq(groups.id, id));
    return group || undefined;
  }

  async getGroupByInviteCode(code: string): Promise<Group | undefined> {
    const [group] = await db.select().from(groups).where(eq(groups.inviteCode, code));
    return group || undefined;
  }

  async generateInviteCode(groupId: number): Promise<string> {
    const existing = await this.getGroup(groupId);
    if (existing?.inviteCode) return existing.inviteCode;

    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
    let code = '';
    for (let i = 0; i < 8; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }

    await db.update(groups).set({ inviteCode: code }).where(eq(groups.id, groupId));
    return code;
  }
  
  async createGroup(insertGroup: InsertGroup): Promise<Group> {
    const [group] = await db.insert(groups).values(insertGroup).returning();
    
    // Add creator as member
    await db.insert(groupMembers).values({
      groupId: group.id,
      userId: insertGroup.creatorId,
      role: 'admin',
    });
    
    return group;
  }
  
  async joinGroup(groupId: number, userId: number): Promise<GroupMember> {
    const [member] = await db.insert(groupMembers).values({
      groupId,
      userId,
      role: 'member',
    }).returning();
    
    // Update member count
    await db.update(groups)
      .set({ memberCount: sql`${groups.memberCount} + 1` })
      .where(eq(groups.id, groupId));
    
    return member;
  }
  
  async leaveGroup(groupId: number, userId: number): Promise<void> {
    await db.delete(groupMembers)
      .where(and(
        eq(groupMembers.groupId, groupId),
        eq(groupMembers.userId, userId)
      ));
    
    // Update member count
    await db.update(groups)
      .set({ memberCount: sql`${groups.memberCount} - 1` })
      .where(eq(groups.id, groupId));
  }
  
  async getGroupMembers(groupId: number): Promise<GroupMember[]> {
    return await db.select().from(groupMembers).where(eq(groupMembers.groupId, groupId));
  }

  async getGroupMember(groupId: number, userId: number): Promise<GroupMember | undefined> {
    const [member] = await db.select().from(groupMembers)
      .where(and(
        eq(groupMembers.groupId, groupId),
        eq(groupMembers.userId, userId)
      ));
    return member || undefined;
  }
  
  async getUserGroups(userId: number): Promise<Group[]> {
    const userGroupMemberships = await db.select().from(groupMembers).where(eq(groupMembers.userId, userId));
    const groupIds = userGroupMemberships.map(m => m.groupId);
    
    if (groupIds.length === 0) return [];
    
    return await db.select().from(groups).where(eq(groups.id, groupIds[0])); // TODO: Use IN clause when available
  }
  
  // Community - Posts
  async getPosts(groupId?: number): Promise<Post[]> {
    if (groupId) {
      return await db.select().from(posts).where(eq(posts.groupId, groupId)).orderBy(desc(posts.createdAt));
    }
    return await db.select().from(posts).orderBy(desc(posts.createdAt));
  }
  
  async getPost(id: number): Promise<Post | undefined> {
    const [post] = await db.select().from(posts).where(eq(posts.id, id));
    return post || undefined;
  }
  
  async createPost(insertPost: InsertPost): Promise<Post> {
    const [post] = await db.insert(posts).values(insertPost).returning();
    return post;
  }
  
  async deletePost(id: number): Promise<void> {
    await db.delete(posts).where(eq(posts.id, id));
    await db.delete(postLikes).where(eq(postLikes.postId, id));
    await db.delete(comments).where(eq(comments.postId, id));
  }
  
  async likePost(postId: number, userId: number): Promise<void> {
    await db.insert(postLikes).values({ postId, userId });
    await db.update(posts)
      .set({ likesCount: sql`${posts.likesCount} + 1` })
      .where(eq(posts.id, postId));
  }
  
  async unlikePost(postId: number, userId: number): Promise<void> {
    await db.delete(postLikes)
      .where(and(
        eq(postLikes.postId, postId),
        eq(postLikes.userId, userId)
      ));
    await db.update(posts)
      .set({ likesCount: sql`${posts.likesCount} - 1` })
      .where(eq(posts.id, postId));
  }
  
  // Community - Comments
  async getComments(postId: number): Promise<Comment[]> {
    return await db.select().from(comments).where(eq(comments.postId, postId)).orderBy(comments.createdAt);
  }
  
  async createComment(insertComment: InsertComment): Promise<Comment> {
    const [comment] = await db.insert(comments).values(insertComment).returning();
    
    // Update comment count
    await db.update(posts)
      .set({ commentsCount: sql`${posts.commentsCount} + 1` })
      .where(eq(posts.id, comment.postId));
    
    return comment;
  }
  
  // Challenges
  async getActiveChallenges(): Promise<Challenge[]> {
    const now = new Date();
    return await db.select().from(challenges)
      .where(gte(challenges.endDate, now))
      .orderBy(desc(challenges.participantCount));
  }
  
  async getChallenge(id: number): Promise<Challenge | undefined> {
    const [challenge] = await db.select().from(challenges).where(eq(challenges.id, id));
    return challenge || undefined;
  }
  
  async createChallenge(insertChallenge: InsertChallenge): Promise<Challenge> {
    const [challenge] = await db.insert(challenges).values(insertChallenge).returning();
    return challenge;
  }
  
  async joinChallenge(challengeId: number, userId: number): Promise<ChallengeParticipant> {
    const [participant] = await db.insert(challengeParticipants).values({
      challengeId,
      userId,
      progress: 0,
    }).returning();
    
    // Update participant count
    await db.update(challenges)
      .set({ participantCount: sql`${challenges.participantCount} + 1` })
      .where(eq(challenges.id, challengeId));
    
    return participant;
  }
  
  async updateChallengeProgress(challengeId: number, userId: number, progress: number): Promise<void> {
    await db.update(challengeParticipants)
      .set({ 
        progress,
        completedAt: progress >= 100 ? new Date() : null
      })
      .where(and(
        eq(challengeParticipants.challengeId, challengeId),
        eq(challengeParticipants.userId, userId)
      ));
  }
  
  async getUserChallenges(userId: number): Promise<ChallengeParticipant[]> {
    return await db.select().from(challengeParticipants).where(eq(challengeParticipants.userId, userId));
  }
  
  // Badges & Gamification
  async getBadges(): Promise<Badge[]> {
    return await db.select().from(badges);
  }
  
  async createBadge(insertBadge: InsertBadge): Promise<Badge> {
    const [badge] = await db.insert(badges).values(insertBadge).returning();
    return badge;
  }
  
  async getUserBadges(userId: number): Promise<UserBadge[]> {
    return await db.select().from(userBadges).where(eq(userBadges.userId, userId));
  }
  
  async awardBadge(userId: number, badgeId: number): Promise<UserBadge> {
    const [userBadge] = await db.insert(userBadges).values({
      userId,
      badgeId,
    }).returning();
    return userBadge;
  }
  
  async getUserStreak(userId: number): Promise<Streak | undefined> {
    const [streak] = await db.select().from(streaks).where(eq(streaks.userId, userId));
    return streak || undefined;
  }
  
  async updateStreak(userId: number): Promise<Streak> {
    const existingStreak = await this.getUserStreak(userId);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (existingStreak) {
      const lastPractice = existingStreak.lastPracticeDate ? new Date(existingStreak.lastPracticeDate) : today;
      lastPractice.setHours(0, 0, 0, 0);
      
      const dayDiff = Math.floor((today.getTime() - lastPractice.getTime()) / (1000 * 60 * 60 * 24));
      
      if (dayDiff === 0) {
        // Already practiced today
        return existingStreak;
      } else if (dayDiff === 1) {
        // Practiced yesterday, continue streak
        const [updatedStreak] = await db.update(streaks)
          .set({
            currentStreak: (existingStreak.currentStreak || 0) + 1,
            longestStreak: Math.max(existingStreak.longestStreak || 0, (existingStreak.currentStreak || 0) + 1),
            lastPracticeDate: today.toISOString().split('T')[0],
          })
          .where(eq(streaks.userId, userId))
          .returning();
        return updatedStreak;
      } else {
        // Broke streak
        const [updatedStreak] = await db.update(streaks)
          .set({
            currentStreak: 1,
            lastPracticeDate: today.toISOString().split('T')[0],
          })
          .where(eq(streaks.userId, userId))
          .returning();
        return updatedStreak;
      }
    } else {
      // First practice
      const [streak] = await db.insert(streaks).values({
        userId,
        currentStreak: 1,
        longestStreak: 1,
        lastPracticeDate: today.toISOString().split('T')[0],
      }).returning();
      return streak;
    }
  }
  
  // Admin/Moderation operations
  async getReports(status?: string): Promise<Report[]> {
    if (status) {
      return await db.select().from(reports).where(eq(reports.status, status)).orderBy(desc(reports.createdAt));
    }
    return await db.select().from(reports).orderBy(desc(reports.createdAt));
  }
  
  async createReport(report: InsertReport): Promise<Report> {
    const [newReport] = await db.insert(reports).values(report).returning();
    
    // Increment report count on the content
    if (report.postId) {
      await db.update(posts)
        .set({ reportCount: sql`${posts.reportCount} + 1` })
        .where(eq(posts.id, report.postId));
    }
    
    return newReport;
  }
  
  async updateReportStatus(reportId: number, status: string, resolvedBy: number): Promise<Report> {
    const [updated] = await db.update(reports)
      .set({ 
        status, 
        resolvedBy,
        resolvedAt: new Date()
      })
      .where(eq(reports.id, reportId))
      .returning();
    return updated;
  }
  
  async createModerationAction(action: InsertModerationAction): Promise<ModerationAction> {
    const [newAction] = await db.insert(moderationActions).values(action).returning();
    return newAction;
  }
  
  async getModerationActions(targetUserId?: number): Promise<ModerationAction[]> {
    if (targetUserId) {
      return await db.select().from(moderationActions).where(eq(moderationActions.targetUserId, targetUserId)).orderBy(desc(moderationActions.createdAt));
    }
    return await db.select().from(moderationActions).orderBy(desc(moderationActions.createdAt));
  }
  
  async getAnnouncements(active?: boolean): Promise<Announcement[]> {
    const query = db.select().from(announcements);
    if (active !== undefined) {
      return await query.where(eq(announcements.isActive, active)).orderBy(desc(announcements.createdAt));
    }
    return await query.orderBy(desc(announcements.createdAt));
  }
  
  async createAnnouncement(announcement: InsertAnnouncement): Promise<Announcement> {
    const [newAnnouncement] = await db.insert(announcements).values(announcement).returning();
    return newAnnouncement;
  }
  
  async updateAnnouncement(id: number, updates: Partial<Announcement>): Promise<Announcement> {
    const [updated] = await db.update(announcements)
      .set(updates)
      .where(eq(announcements.id, id))
      .returning();
    return updated;
  }
  
  async getUserStats(): Promise<{ totalUsers: number; activeUsers: number; newUsersToday: number }> {
    const totalResult = await db.select({ count: count() }).from(users);
    const activeResult = await db.select({ count: count() }).from(users).where(eq(users.isActive, true));
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const newTodayResult = await db.select({ count: count() }).from(users)
      .where(sql`${users.createdAt} >= ${today}`);
    
    return {
      totalUsers: totalResult[0]?.count ?? 0,
      activeUsers: activeResult[0]?.count ?? 0,
      newUsersToday: newTodayResult[0]?.count ?? 0,
    };
  }
  
  async getGroupStats(): Promise<{ totalGroups: number; totalPosts: number; activeGroups: number }> {
    const groupsResult = await db.select({ count: count() }).from(groups);
    const postsResult = await db.select({ count: count() }).from(posts);
    const activeGroupsResult = await db.select({ count: count() }).from(groups).where(eq(groups.isActive, true));
    
    return {
      totalGroups: groupsResult[0]?.count ?? 0,
      totalPosts: postsResult[0]?.count ?? 0,
      activeGroups: activeGroupsResult[0]?.count ?? 0,
    };
  }
  
  async banUser(userId: number, reason: string, duration?: number): Promise<void> {
    await db.update(users)
      .set({ isActive: false })
      .where(eq(users.id, userId));
    
    const expiresAt = duration ? new Date(Date.now() + duration * 60 * 60 * 1000) : null;
    
    await this.createModerationAction({
      moderatorId: 1, // TODO: Get from auth context
      targetUserId: userId,
      action: 'ban',
      reason,
      duration,
      expiresAt,
    });
  }
  
  async unbanUser(userId: number): Promise<void> {
    await db.update(users)
      .set({ isActive: true })
      .where(eq(users.id, userId));
    
    await this.createModerationAction({
      moderatorId: 1, // TODO: Get from auth context
      targetUserId: userId,
      action: 'restore',
      reason: 'User unbanned',
    });
  }
  
  async deletePost(postId: number): Promise<void> {
    await db.delete(posts).where(eq(posts.id, postId));
  }
  
  async deleteComment(commentId: number): Promise<void> {
    await db.delete(comments).where(eq(comments.id, commentId));
  }
  
  async promoteToModerator(userId: number): Promise<void> {
    await db.update(users)
      .set({ isModerator: true })
      .where(eq(users.id, userId));
  }
  
  async demoteFromModerator(userId: number): Promise<void> {
    await db.update(users)
      .set({ isModerator: false })
      .where(eq(users.id, userId));
  }

  // Discord Integration Operations
  async createDiscordConnection(connection: InsertDiscordConnection): Promise<DiscordConnection> {
    const [result] = await db
      .insert(discordConnections)
      .values(connection)
      .returning();
    return result;
  }

  async getDiscordConnection(userId: number): Promise<DiscordConnection | undefined> {
    const [connection] = await db
      .select()
      .from(discordConnections)
      .where(eq(discordConnections.userId, userId));
    return connection;
  }

  async updateDiscordConnection(userId: number, updates: Partial<InsertDiscordConnection>): Promise<DiscordConnection> {
    const [result] = await db
      .update(discordConnections)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(discordConnections.userId, userId))
      .returning();
    return result;
  }

  async deleteDiscordConnection(userId: number): Promise<void> {
    await db.delete(discordConnections).where(eq(discordConnections.userId, userId));
  }

  async createDiscordServer(server: InsertDiscordServer): Promise<DiscordServer> {
    const [result] = await db
      .insert(discordServers)
      .values(server)
      .returning();
    return result;
  }

  async getDiscordServers(): Promise<DiscordServer[]> {
    return db.select().from(discordServers).where(eq(discordServers.isActive, true));
  }

  async getDiscordServer(serverId: string): Promise<DiscordServer | undefined> {
    const [server] = await db
      .select()
      .from(discordServers)
      .where(eq(discordServers.serverId, serverId));
    return server;
  }

  async createDiscordShareSettings(settings: InsertDiscordShareSettings): Promise<DiscordShareSettings> {
    const [result] = await db
      .insert(discordShareSettings)
      .values(settings)
      .returning();
    return result;
  }

  async getDiscordShareSettings(userId: number): Promise<DiscordShareSettings | undefined> {
    const [settings] = await db
      .select()
      .from(discordShareSettings)
      .where(eq(discordShareSettings.userId, userId));
    return settings;
  }

  async updateDiscordShareSettings(userId: number, updates: Partial<InsertDiscordShareSettings>): Promise<DiscordShareSettings> {
    const existing = await this.getDiscordShareSettings(userId);
    
    if (existing) {
      const [result] = await db
        .update(discordShareSettings)
        .set({ ...updates, updatedAt: new Date() })
        .where(eq(discordShareSettings.userId, userId))
        .returning();
      return result;
    } else {
      return this.createDiscordShareSettings({ ...updates, userId } as InsertDiscordShareSettings);
    }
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
