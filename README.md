# Wazafa AI Notification Service

FCM V1 API Notification Service for Wazafa AI - Global Job Portal

## Environment Variables

Set these in Deno Deploy:

- `FIREBASE_PROJECT_ID` - Your Firebase project ID
- `FIREBASE_CLIENT_EMAIL` - Service account client email
- `FIREBASE_PRIVATE_KEY` - Service account private key

## API Endpoints

### Health Check
- `GET /` - Service status

### Notifications
- `POST /api/notifications/send` - Send to single user
- `POST /api/notifications/send-batch` - Send to multiple users
- `POST /api/notifications/send-topic` - Send to topic

### Topics
- `POST /api/topics/subscribe` - Subscribe to topic
- `POST /api/topics/unsubscribe` - Unsubscribe from topic

## Deployment

1. Push to GitHub
2. Deploy on Deno Deploy
3. Set environment variables
4. Done!
