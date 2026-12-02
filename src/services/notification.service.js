import admin from '../config/firebase.js';
import { prisma } from '../config/prisma.js';

const DEAD_TOKEN_CODES = new Set([
  'messaging/registration-token-not-registered',
  'messaging/invalid-registration-token',
]);

async function sendMulticastToTokens(tokens, { title, body, eventType, targetRoute, resourceId }) {
  if (!tokens.length) {
    return;
  }

  const response = await admin.messaging().sendEachForMulticast({
    tokens,
    notification: { title, body },
    data: {
      eventType: String(eventType),
      targetRoute: String(targetRoute),
      resourceId: String(resourceId),
    },
    android: {
      priority: 'high',
      notification: {
        channelId: 'patitassos_alerts_channel',
      },
    },
  });

  const deadTokens = [];
  response.responses.forEach((resp, idx) => {
    if (!resp.success && resp.error && DEAD_TOKEN_CODES.has(resp.error.code)) {
      deadTokens.push(tokens[idx]);
    }
  });

  if (deadTokens.length > 0) {
    await prisma.deviceToken.deleteMany({
      where: { fcmToken: { in: deadTokens } },
    });
  }
}

export async function sendPushToUser(userId, payload) {
  try {
    const records = await prisma.deviceToken.findMany({
      where: { userId },
      select: { fcmToken: true },
    });
    const tokens = records.map((r) => r.fcmToken);
    await sendMulticastToTokens(tokens, payload);
  } catch (err) {
    console.error('Error enviando push a usuario:', err);
  }
}

export async function sendBroadcastPushExceptUser(excludeUserId, payload) {
  try {
    const records = await prisma.deviceToken.findMany({
      where: { userId: { not: excludeUserId } },
      select: { fcmToken: true },
    });
    const tokens = records.map((r) => r.fcmToken);
    await sendMulticastToTokens(tokens, payload);
  } catch (err) {
    console.error('Error enviando push broadcast:', err);
  }
}
