import { FCMService } from "./fcm_service.ts";

interface NotificationRequest {
  token?: string;
  tokens?: string[];
  topic?: string;
  title: string;
  body: string;
  data?: Record<string, string>;
}

interface TopicRequest {
  tokens: string[];
  topic: string;
}

export class NotificationService {
  private fcmService: FCMService;

  constructor(fcmService: FCMService) {
    this.fcmService = fcmService;
  }

  // Send to single user
  async sendToUser(body: NotificationRequest): Promise<any> {
    this.validateNotification(body);

    if (!body.token) {
      throw new Error("token is required for single user notification");
    }

    return await this.fcmService.sendToDevice(
      body.token,
      { title: body.title, body: body.body },
      body.data,
    );
  }

  // Send to multiple users (batch)
  async sendToUsers(body: NotificationRequest): Promise<any> {
    this.validateNotification(body);

    if (!body.tokens || body.tokens.length === 0) {
      throw new Error("tokens array is required for batch notification");
    }

    const results = [];
    for (const token of body.tokens) {
      try {
        const result = await this.fcmService.sendToDevice(
          token,
          { title: body.title, body: body.body },
          body.data,
        );
        results.push({ token, success: true, result });
      } catch (error) {
        results.push({ token, success: false, error: error.message });
      }
    }

    return {
      success: true,
      total: body.tokens.length,
      sent: results.filter((r) => r.success).length,
      failed: results.filter((r) => !r.success).length,
      results,
    };
  }

  // Send to topic
  async sendToTopic(body: NotificationRequest): Promise<any> {
    this.validateNotification(body);

    if (!body.topic) {
      throw new Error("topic is required for topic notification");
    }

    return await this.fcmService.sendToTopic(
      body.topic,
      { title: body.title, body: body.body },
      body.data,
    );
  }

  // Subscribe to topic
  async subscribeToTopic(body: TopicRequest): Promise<any> {
    if (!body.tokens || body.tokens.length === 0) {
      throw new Error("tokens array is required");
    }
    if (!body.topic) {
      throw new Error("topic is required");
    }

    return await this.fcmService.subscribeToTopic(body.tokens, body.topic);
  }

  // Unsubscribe from topic
  async unsubscribeFromTopic(body: TopicRequest): Promise<any> {
    if (!body.tokens || body.tokens.length === 0) {
      throw new Error("tokens array is required");
    }
    if (!body.topic) {
      throw new Error("topic is required");
    }

    return await this.fcmService.unsubscribeFromTopic(body.tokens, body.topic);
  }

  // Validate notification input
  private validateNotification(body: NotificationRequest): void {
    if (!body.title || body.title.trim().length === 0) {
      throw new Error("title is required");
    }
    if (!body.body || body.body.trim().length === 0) {
      throw new Error("body is required");
    }
    if (body.title.length > 100) {
      throw new Error("title must be less than 100 characters");
    }
    if (body.body.length > 500) {
      throw new Error("body must be less than 500 characters");
    }
  }
}
