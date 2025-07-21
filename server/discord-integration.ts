import { storage } from "./storage";
import type { User, Achievement, Post, Comment, Challenge, Group } from "@shared/schema";

interface DiscordWebhookPayload {
  content?: string;
  embeds?: Array<{
    title?: string;
    description?: string;
    color?: number;
    fields?: Array<{
      name: string;
      value: string;
      inline?: boolean;
    }>;
    author?: {
      name: string;
      icon_url?: string;
    };
    footer?: {
      text: string;
    };
    timestamp?: string;
  }>;
}

// VocaLift brand colors
const COLORS = {
  primary: 0x8bf9f5, // Cyan
  success: 0x10b981, // Green
  achievement: 0xffa266, // Orange
  progress: 0x718f94, // Teal/gray
  error: 0xef476f, // Pink/red
};

export class DiscordIntegration {
  // Send a message to Discord via webhook
  private async sendToDiscord(webhookUrl: string, payload: DiscordWebhookPayload): Promise<boolean> {
    try {
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      return response.ok;
    } catch (error) {
      console.error('Error sending to Discord:', error);
      return false;
    }
  }

  // Share when user completes a floor
  async shareFloorCompletion(userId: number, floor: number, floorName: string) {
    const connection = await storage.getDiscordConnection(userId);
    const settings = await storage.getDiscordShareSettings(userId);
    
    if (!connection || !settings?.shareProgress || !settings.selectedServerId) return;

    const server = await storage.getDiscordServer(settings.selectedServerId.toString());
    if (!server?.webhookUrl) return;

    const user = await storage.getUser(userId);
    if (!user) return;

    const payload: DiscordWebhookPayload = {
      embeds: [{
        title: "🎉 Floor Completed!",
        description: `**${user.username}** has mastered **Floor ${floor}: ${floorName}**!`,
        color: COLORS.success,
        fields: [
          {
            name: "Current Floor",
            value: `Floor ${floor}`,
            inline: true,
          },
          {
            name: "Total Score",
            value: user.totalScore.toString(),
            inline: true,
          }
        ],
        author: {
          name: user.username,
          icon_url: "https://vocalift.app/logo.png"
        },
        footer: {
          text: "VocaLift - Master Your Voice"
        },
        timestamp: new Date().toISOString()
      }]
    };

    await this.sendToDiscord(server.webhookUrl, payload);
  }

  // Share when user unlocks an achievement
  async shareAchievement(userId: number, achievement: Achievement) {
    const connection = await storage.getDiscordConnection(userId);
    const settings = await storage.getDiscordShareSettings(userId);
    
    if (!connection || !settings?.shareAchievements || !settings.selectedServerId) return;

    const server = await storage.getDiscordServer(settings.selectedServerId.toString());
    if (!server?.webhookUrl) return;

    const user = await storage.getUser(userId);
    if (!user) return;

    const payload: DiscordWebhookPayload = {
      embeds: [{
        title: "🏆 Achievement Unlocked!",
        description: `**${user.username}** earned: **${achievement.title}**`,
        color: COLORS.achievement,
        fields: [
          {
            name: "Description",
            value: achievement.description,
            inline: false,
          },
          {
            name: "Type",
            value: achievement.type,
            inline: true,
          },
          {
            name: "Icon",
            value: achievement.icon,
            inline: true,
          }
        ],
        author: {
          name: user.username,
          icon_url: "https://vocalift.app/logo.png"
        },
        footer: {
          text: "VocaLift - Vocal Training Platform"
        },
        timestamp: new Date().toISOString()
      }]
    };

    await this.sendToDiscord(server.webhookUrl, payload);
  }

  // Share practice session summary
  async sharePracticeSession(userId: number, sessionData: {
    duration: number;
    accuracy: number;
    notesHit: number;
    floor: number;
  }) {
    const connection = await storage.getDiscordConnection(userId);
    const settings = await storage.getDiscordShareSettings(userId);
    
    if (!connection || !settings?.shareSessions || !settings.selectedServerId) return;

    const server = await storage.getDiscordServer(settings.selectedServerId.toString());
    if (!server?.webhookUrl) return;

    const user = await storage.getUser(userId);
    if (!user) return;

    const minutes = Math.floor(sessionData.duration / 60);
    const seconds = sessionData.duration % 60;

    const payload: DiscordWebhookPayload = {
      embeds: [{
        title: "🎤 Practice Session Complete",
        description: `**${user.username}** just finished a vocal training session!`,
        color: COLORS.primary,
        fields: [
          {
            name: "Duration",
            value: `${minutes}m ${seconds}s`,
            inline: true,
          },
          {
            name: "Accuracy",
            value: `${Math.round(sessionData.accuracy * 100)}%`,
            inline: true,
          },
          {
            name: "Notes Hit",
            value: sessionData.notesHit.toString(),
            inline: true,
          },
          {
            name: "Floor",
            value: `Floor ${sessionData.floor}`,
            inline: true,
          }
        ],
        author: {
          name: user.username,
          icon_url: "https://vocalift.app/logo.png"
        },
        footer: {
          text: "VocaLift - Keep practicing!"
        },
        timestamp: new Date().toISOString()
      }]
    };

    await this.sendToDiscord(server.webhookUrl, payload);
  }

  // Share when user creates a new post in community
  async shareNewPost(post: Post, group?: Group) {
    const user = await storage.getUser(post.userId);
    if (!user) return;

    const connection = await storage.getDiscordConnection(post.userId);
    const settings = await storage.getDiscordShareSettings(post.userId);
    
    if (!connection || !settings?.selectedServerId) return;

    const server = await storage.getDiscordServer(settings.selectedServerId.toString());
    if (!server?.webhookUrl) return;

    const payload: DiscordWebhookPayload = {
      embeds: [{
        title: "📝 New Community Post",
        description: post.content.slice(0, 200) + (post.content.length > 200 ? "..." : ""),
        color: COLORS.primary,
        fields: [
          {
            name: "Author",
            value: user.username,
            inline: true,
          },
          {
            name: "Group",
            value: group?.name || "General",
            inline: true,
          }
        ],
        author: {
          name: user.username,
          icon_url: "https://vocalift.app/logo.png"
        },
        footer: {
          text: "VocaLift Community"
        },
        timestamp: new Date().toISOString()
      }]
    };

    await this.sendToDiscord(server.webhookUrl, payload);
  }

  // Share when user joins a challenge
  async shareChallengParticipation(userId: number, challenge: Challenge) {
    const connection = await storage.getDiscordConnection(userId);
    const settings = await storage.getDiscordShareSettings(userId);
    
    if (!connection || !settings?.shareProgress || !settings.selectedServerId) return;

    const server = await storage.getDiscordServer(settings.selectedServerId.toString());
    if (!server?.webhookUrl) return;

    const user = await storage.getUser(userId);
    if (!user) return;

    const payload: DiscordWebhookPayload = {
      embeds: [{
        title: "🎯 Joined a Challenge!",
        description: `**${user.username}** joined the challenge: **${challenge.title}**`,
        color: COLORS.progress,
        fields: [
          {
            name: "Challenge",
            value: challenge.description,
            inline: false,
          },
          {
            name: "Type",
            value: challenge.type,
            inline: true,
          },
          {
            name: "Participants",
            value: (challenge.participantCount || 0).toString(),
            inline: true,
          }
        ],
        author: {
          name: user.username,
          icon_url: "https://vocalift.app/logo.png"
        },
        footer: {
          text: "VocaLift Challenges"
        },
        timestamp: new Date().toISOString()
      }]
    };

    await this.sendToDiscord(server.webhookUrl, payload);
  }

  // Share weekly progress summary
  async shareWeeklySummary(userId: number, stats: {
    practiceTime: number;
    sessionsCompleted: number;
    averageAccuracy: number;
    achievementsEarned: number;
    currentStreak: number;
  }) {
    const connection = await storage.getDiscordConnection(userId);
    const settings = await storage.getDiscordShareSettings(userId);
    
    if (!connection || !settings?.shareProgress || !settings.selectedServerId) return;

    const server = await storage.getDiscordServer(settings.selectedServerId.toString());
    if (!server?.webhookUrl) return;

    const user = await storage.getUser(userId);
    if (!user) return;

    const hours = Math.floor(stats.practiceTime / 60);
    const minutes = stats.practiceTime % 60;

    const payload: DiscordWebhookPayload = {
      embeds: [{
        title: "📊 Weekly Progress Summary",
        description: `**${user.username}**'s vocal training stats for this week`,
        color: COLORS.success,
        fields: [
          {
            name: "Practice Time",
            value: `${hours}h ${minutes}m`,
            inline: true,
          },
          {
            name: "Sessions",
            value: stats.sessionsCompleted.toString(),
            inline: true,
          },
          {
            name: "Avg Accuracy",
            value: `${Math.round(stats.averageAccuracy)}%`,
            inline: true,
          },
          {
            name: "Achievements",
            value: stats.achievementsEarned.toString(),
            inline: true,
          },
          {
            name: "Current Streak",
            value: `${stats.currentStreak} days 🔥`,
            inline: true,
          }
        ],
        author: {
          name: user.username,
          icon_url: "https://vocalift.app/logo.png"
        },
        footer: {
          text: "VocaLift - Keep up the great work!"
        },
        timestamp: new Date().toISOString()
      }]
    };

    await this.sendToDiscord(server.webhookUrl, payload);
  }

  // Notify Discord when someone comments on your post
  async notifyComment(comment: Comment, post: Post) {
    const postAuthor = await storage.getUser(post.userId);
    const commenter = await storage.getUser(comment.userId);
    
    if (!postAuthor || !commenter || comment.userId === post.userId) return;

    const connection = await storage.getDiscordConnection(post.userId);
    const settings = await storage.getDiscordShareSettings(post.userId);
    
    if (!connection || !settings?.selectedServerId) return;

    const server = await storage.getDiscordServer(settings.selectedServerId.toString());
    if (!server?.webhookUrl) return;

    const payload: DiscordWebhookPayload = {
      embeds: [{
        title: "💬 New Comment on Your Post",
        description: `**${commenter.username}** commented on your post`,
        color: COLORS.primary,
        fields: [
          {
            name: "Comment",
            value: comment.content.slice(0, 100) + (comment.content.length > 100 ? "..." : ""),
            inline: false,
          }
        ],
        footer: {
          text: "VocaLift Community"
        },
        timestamp: new Date().toISOString()
      }]
    };

    await this.sendToDiscord(server.webhookUrl, payload);
  }
}

export const discordIntegration = new DiscordIntegration();