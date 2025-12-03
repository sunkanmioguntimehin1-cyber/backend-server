import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getApiInfo() {
    const baseUrl = process.env.FRONTEND_URL || 'http://localhost:3001';
    const apiBase = process.env.API_BASE_URL || 'http://localhost:3000';

    return {
      name: 'Makkah Masjid API',
      version: '1.0.0',
      description: 'Multi-tenant Masjid management API',
      documentation: `${apiBase}/api/docs`,
      endpoints: {
        masjidEvents: {
          base: `${apiBase}/masjid-events`,
          methods: ['GET', 'POST', 'PATCH', 'DELETE'],
          description: 'Manage Masjid events (Friday Khutbah, Community Iftar, etc.)',
        },
        prayerTimes: {
          base: `${apiBase}/prayer-times`,
          methods: ['GET', 'POST', 'PATCH', 'DELETE'],
          description: 'Manage daily prayer times (Adhan & Iqamah)',
          special: {
            today: `${apiBase}/prayer-times/today`,
            description: 'Get today\'s prayer times',
          },
        },
        announcements: {
          base: `${apiBase}/announcements`,
          methods: ['GET', 'POST', 'PATCH', 'DELETE'],
          description: 'Manage Masjid announcements',
        },
        donations: {
          base: `${apiBase}/donations`,
          methods: ['GET', 'POST', 'DELETE'],
          description: 'Track donations',
          special: {
            summary: `${apiBase}/donations/summary`,
            description: 'Get donation summary (total, monthly, count)',
          },
        },
        members: {
          base: `${apiBase}/members`,
          methods: ['GET', 'POST', 'PATCH', 'DELETE'],
          description: 'Manage Masjid members',
        },
        analytics: {
          base: `${apiBase}/analytics`,
          methods: ['GET'],
          description: 'Get Masjid analytics summary',
          special: {
            summary: `${apiBase}/analytics/summary`,
            description: 'Get aggregated analytics (members, events, donations, etc.)',
          },
        },
        health: {
          base: `${apiBase}/health`,
          methods: ['GET'],
          description: 'Health check endpoint',
        },
      },
      authentication: {
        type: 'API Key',
        header: 'x-api-key',
        description: 'Include your API key in the x-api-key header',
        example: 'x-api-key: test-api-key-123',
      },
      rateLimit: {
        limit: '10 requests per minute per tenant',
        description: 'Rate limiting is applied per tenant',
      },
    };
  }
}
