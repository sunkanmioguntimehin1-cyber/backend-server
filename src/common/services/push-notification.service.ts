import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as Expo from 'expo-server-sdk';

export interface PushNotificationPayload {
  title: string;
  body: string;
  data?: Record<string, string>;
  sound?: string;
}

@Injectable()
export class PushNotificationService {
  private readonly logger = new Logger(PushNotificationService.name);
  private expo: Expo.Expo;

  constructor(private configService: ConfigService) {
    this.expo = new Expo.Expo({
      accessToken: this.configService.get<string>('EXPO_ACCESS_TOKEN'),
    });
    this.logger.log('✅ Push notification service initialized');
  }

  async sendPushNotification(
    pushTokens: string[],
    payload: PushNotificationPayload,
  ): Promise<void> {
    try {
      if (!pushTokens || pushTokens.length === 0) {
        this.logger.warn('⚠️ No push tokens provided');
        return;
      }

      const validTokens = pushTokens.filter((token) => this.isExpoToken(token));

      if (validTokens.length === 0) {
        this.logger.warn('⚠️ No valid Expo push tokens found');
        return;
      }

      const messages = validTokens.map((token) => ({
        to: token,
        sound: payload.sound || 'default',
        title: payload.title,
        body: payload.body,
        data: payload.data || {},
        badge: 1,
      }));

      this.logger.log(
        `📤 Sending push notifications to ${validTokens.length} device(s)...`,
      );

      const tickets = await this.expo.sendPushNotificationsAsync(messages);

      this.logger.log(`✅ Push notifications sent successfully`);
      this.logger.debug(`📧 Tickets: ${JSON.stringify(tickets)}`);

      const failedTickets = tickets.filter(
        (ticket) => ticket.type === 'error' || (ticket.type === 'ok' && ticket.id === undefined),
      );

      if (failedTickets.length > 0) {
        this.logger.warn(
          `⚠️ ${failedTickets.length} push notification(s) failed`,
        );
        failedTickets.forEach((ticket, index) => {
          this.logger.warn(`  Failed notification ${index + 1}: ${JSON.stringify(ticket)}`);
        });
      }
    } catch (error: any) {
      this.logger.error('❌ Failed to send push notifications');
      this.logger.error(`Error: ${error.message}`);
      this.logger.error('Full error:', error);
    }
  }

  async sendPushNotificationToMultiple(
    pushTokens: string[],
    payload: PushNotificationPayload,
  ): Promise<void> {
    await this.sendPushNotification(pushTokens, payload);
  }

  isExpoToken(token: string): boolean {
    return Expo.Expo.isExpoPushToken(token);
  }
}
