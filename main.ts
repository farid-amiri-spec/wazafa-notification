import { Application, Router } from "oak";
import { oakCors } from "cors";
import { FCMService } from "./services/fcm_service.ts";
import { NotificationService } from "./services/notification_service.ts";

// Environment variables (Deno Deploy secrets)
const PROJECT_ID = Deno.env.get("FIREBASE_PROJECT_ID") || "";
const CLIENT_EMAIL = Deno.env.get("FIREBASE_CLIENT_EMAIL") || "";
const PRIVATE_KEY = Deno.env.get("FIREBASE_PRIVATE_KEY") || "";

// Services
const fcmService = new FCMService(PROJECT_ID, CLIENT_EMAIL, PRIVATE_KEY);
const notificationService = new NotificationService(fcmService);

// Router
const router = new Router();

// ==================== HEALTH CHECK ====================
router.get("/", (ctx) => {
  ctx.response.body = {
    status: "ok",
    service: "Wazafa AI Notification Service",
    version: "1.0.0",
  };
});

// ==================== NOTIFICATION ENDPOINTS ====================

// Send notification to single user
router.post("/api/notifications/send", async (ctx) => {
  try {
    const body = await ctx.request.body().value;
    const result = await notificationService.sendToUser(body);
    ctx.response.status = 200;
    ctx.response.body = result;
  } catch (error) {
    ctx.response.status = 400;
    ctx.response.body = {
      success: false,
      error: error.message,
    };
  }
});

// Send notification to multiple users
router.post("/api/notifications/send-batch", async (ctx) => {
  try {
    const body = await ctx.request.body().value;
    const result = await notificationService.sendToUsers(body);
    ctx.response.status = 200;
    ctx.response.body = result;
  } catch (error) {
    ctx.response.status = 400;
    ctx.response.body = {
      success: false,
      error: error.message,
    };
  }
});

// Send notification to topic
router.post("/api/notifications/send-topic", async (ctx) => {
  try {
    const body = await ctx.request.body().value;
    const result = await notificationService.sendToTopic(body);
    ctx.response.status = 200;
    ctx.response.body = result;
  } catch (error) {
    ctx.response.status = 400;
    ctx.response.body = {
      success: false,
      error: error.message,
    };
  }
});

// Subscribe user to topic
router.post("/api/topics/subscribe", async (ctx) => {
  try {
    const body = await ctx.request.body().value;
    const result = await notificationService.subscribeToTopic(body);
    ctx.response.status = 200;
    ctx.response.body = result;
  } catch (error) {
    ctx.response.status = 400;
    ctx.response.body = {
      success: false,
      error: error.message,
    };
  }
});

// Unsubscribe user from topic
router.post("/api/topics/unsubscribe", async (ctx) => {
  try {
    const body = await ctx.request.body().value;
    const result = await notificationService.unsubscribeFromTopic(body);
    ctx.response.status = 200;
    ctx.response.body = result;
  } catch (error) {
    ctx.response.status = 400;
    ctx.response.body = {
      success: false,
      error: error.message,
    };
  }
});

// ==================== APP SETUP ====================
const app = new Application();

// CORS middleware
app.use(
  oakCors({
    origin: "*",
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

// Routes
app.use(router.routes());
app.use(router.allowedMethods());

// Error handler
app.addEventListener("error", (evt) => {
  console.error("Error:", evt.error);
});

// Start server
const PORT = parseInt(Deno.env.get("PORT") || "8000");
console.log(`Wazafa AI Notification Service running on port ${PORT}`);
await app.listen({ port: PORT });
