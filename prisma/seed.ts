import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  // Create default admin user
  const hashedPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.admin.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      email: 'admin@makkahmasjid.com',
      password: hashedPassword,
      role: 'super_admin',
      isActive: true,
    },
  });

  console.log('Created admin:', admin.username);

  // Create a test tenant
  const tenant = await prisma.tenant.upsert({
    where: { apiKey: 'test-api-key-123' },
    update: {},
    create: {
      name: 'Makkah Masjid',
      apiKey: 'test-api-key-123',
    },
  });

  console.log('Created tenant:', tenant);

  // Create prayer times
  const prayerTimes = [
    { name: 'Fajr', adhan: '5:30 AM', iqamah: '5:45 AM' },
    { name: 'Dhuhr', adhan: '1:15 PM', iqamah: '1:30 PM' },
    { name: 'Asr', adhan: '4:45 PM', iqamah: '5:00 PM' },
    { name: 'Maghrib', adhan: '7:20 PM', iqamah: '7:25 PM' },
    { name: 'Isha', adhan: '8:45 PM', iqamah: '9:00 PM' },
  ];

  for (const prayer of prayerTimes) {
    await prisma.prayerTime.create({
      data: {
        tenantId: tenant.id,
        ...prayer,
        date: new Date(),
      },
    });
  }

  console.log('Created prayer times');

  // Create sample Masjid events
  const events = [
    {
      title: 'Friday Khutbah',
      description: 'Weekly Friday prayer and sermon',
      date: new Date('2024-12-01T12:00:00Z'),
      attendees: 450,
      status: 'Upcoming',
    },
    {
      title: 'Youth Program',
      description: 'Weekly youth gathering and activities',
      date: new Date('2024-12-03T18:00:00Z'),
      attendees: 85,
      status: 'Upcoming',
    },
    {
      title: 'Quran Study Circle',
      description: 'Weekly Quran study and discussion',
      date: new Date('2024-11-29T19:00:00Z'),
      attendees: 32,
      status: 'Completed',
    },
    {
      title: 'Community Iftar',
      description: 'Community iftar gathering',
      date: new Date('2024-11-28T18:30:00Z'),
      attendees: 320,
      status: 'Completed',
    },
  ];

  for (const event of events) {
    await prisma.masjidEvent.create({
      data: {
        tenantId: tenant.id,
        ...event,
      },
    });
  }

  console.log('Created Masjid events');

  // Create default announcements with images
  const announcements = [
    {
      title: 'Death Announcement',
      content: 'Inna lillahi wa inna ilayhi raji\'un. We extend our deepest condolences to the family. May Allah grant the deceased Jannah and give patience to the family.',
      imageUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iIzFmMjkzNiIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMjQiIGZpbGw9IndoaXRlIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+SW5uYSBMaWxsYWhpPC90ZXh0Pjwvc3ZnPg==',
      status: 'Active',
    },
    {
      title: 'Eid Moon Sighted - Eid ul Fitr',
      content: 'Alhamdulillah! The moon for Shawwal has been sighted. Eid ul Fitr will be celebrated tomorrow. Eid prayers will be held at 7:00 AM. May Allah accept our fasting and prayers.',
      imageUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9Im1vb24iIHgxPSIwJSIgeTE9IjAlIiB4Mj0iMTAwJSIgeTI9IjEwMCUiPjxzdG9wIG9mZnNldD0iMCUiIHN0b3AtY29sb3I9IiNGRkQ3MDAiLz48c3RvcCBvZmZzZXQ9IjEwMCUiIHN0b3AtY29sb3I9IiNGRkE1MDAiLz48L2xpbmVhckdyYWRpZW50PjwvZGVmcz48Y2lyY2xlIGN4PSIxMDAiIGN5PSIxMDAiIHI9IjcwIiBmaWxsPSJ1cmwoI21vb24pIi8+PGNpcmNsZSBjeD0iODAiIGN5PSI4MCIgcj0iNjAiIGZpbGw9IiMxZjI5MzYiIG9wYWNpdHk9IjAuMyIvPjwvc3ZnPg==',
      status: 'Active',
    },
    {
      title: 'Ramadan Mubarak - Ramadan Celebration',
      content: 'Ramadan Mubarak! May this blessed month bring peace, prosperity, and spiritual growth. Join us for daily Taraweeh prayers at 9:00 PM. Iftar will be served daily at Maghrib time.',
      imageUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9InJhbSIgeDE9IjAlIiB5MT0iMCUiIHgyPSIxMDAlIiB5Mj0iMTAwJSI+PHN0b3Agb2Zmc2V0PSIwJSIgc3RvcC1jb2xvcj0iIzEwYjk4MSIvPjxzdG9wIG9mZnNldD0iMTAwJSIgc3RvcC1jb2xvcj0iIzA1OTY2OSIvPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIiBmaWxsPSJ1cmwoI3JhbSkiLz48Y2lyY2xlIGN4PSIxMDAiIGN5PSI4MCIgcj0iNDAiIGZpbGw9IiNGRkQ3MDAiLz48Y2lyY2xlIGN4PSI3MCIgY3k9IjcwIiByPSIxNSIgZmlsbD0iIzFmMjkzNiIvPjxjaXJjbGUgY3g9IjEzMCIgY3k9IjcwIiByPSIxNSIgZmlsbD0iIzFmMjkzNiIvPjxwYXRoIGQ9Ik03MCAxMDAgUTkwIDExMCAxMTAgMTAwIiBzdHJva2U9IiMxZjI5MzYiIHN0cm9rZS13aWR0aD0iMyIgZmlsbD0ibm9uZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PC9zdmc+',
      status: 'Active',
    },
    {
      title: 'Eid ul Adha Mubarak',
      content: 'Eid ul Adha Mubarak! May Allah accept our Qurbani and grant us His blessings. Eid prayers will be held at 7:30 AM. Qurbani distribution will begin after prayers.',
      imageUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9ImVpZCIgeDE9IjAlIiB5MT0iMCUiIHgyPSIxMDAlIiB5Mj0iMTAwJSI+PHN0b3Agb2Zmc2V0PSIwJSIgc3RvcC1jb2xvcj0iI0ZGRDcwMCIvPjxzdG9wIG9mZnNldD0iNTAlIiBzdG9wLWNvbG9yPSIjMTBiOTgxIi8+PHN0b3Agb2Zmc2V0PSIxMDAlIiBzdG9wLWNvbG9yPSIjRkZENTAwIi8+PC9saW5lYXJHcmFkaWVudD48L2RlZnM+PHJlY3Qgd2lkdGg9IjIwMCIgaGVpZ2h0PSIyMDAiIGZpbGw9InVybCgjZWlkKSIvPjxwYXRoIGQ9Ik0xMDAgNDAgTDkwIDgwIEwxMDAgMTIwIEwxMTAgODAgWiIgZmlsbD0iI0ZGRkZGRiIvPjxwYXRoIGQ9Ik0xMDAgNjAgTDk1IDkwIEwxMDAgMTEwIEwxMDUgOTAgWiIgZmlsbD0iIzEwYjk4MSIvPjwvc3ZnPg==',
      status: 'Active',
    },
    {
      title: 'Eid Moon Sighted - Eid ul Adha',
      content: 'Alhamdulillah! The moon for Dhul Hijjah has been sighted. Eid ul Adha will be celebrated tomorrow. Please prepare for Qurbani. May Allah accept our worship.',
      imageUrl: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9Im1vb24yIiB4MT0iMCUiIHkxPSIwJSIgeDI9IjEwMCUiIHkyPSIxMDAlIj48c3RvcCBvZmZzZXQ9IjAlIiBzdG9wLWNvbG9yPSIjRkZENTAwIi8+PHN0b3Agb2Zmc2V0PSIxMDAlIiBzdG9wLWNvbG9yPSIjRkZBNTAwIi8+PC9saW5lYXJHcmFkaWVudD48L2RlZnM+PGNpcmNsZSBjeD0iMTAwIiBjeT0iMTAwIiByPSI3MCIgZmlsbD0idXJsKCNtb24yKSIvPjxjaXJjbGUgY3g9IjgwIiBjeT0iODAiIHI9IjYwIiBmaWxsPSIjMWYyOTM2IiBvcGFjaXR5PSIwLjMiLz48L3N2Zz4=',
      status: 'Active',
    },
    {
      title: 'Friday Prayer Reminder',
      content: 'Please join us for Friday prayer at 1:15 PM. All are welcome.',
      status: 'Active',
    },
  ];

  // Check if announcements already exist to avoid duplicates
  const existingAnnouncements = await prisma.announcement.findMany({
    where: { tenantId: tenant.id },
  });

  const existingTitles = new Set(existingAnnouncements.map(a => a.title));

  for (const announcement of announcements) {
    // Only create if it doesn't already exist
    if (!existingTitles.has(announcement.title)) {
      await prisma.announcement.create({
        data: {
          tenantId: tenant.id,
          ...announcement,
        },
      });
    }
  }

  console.log('Created announcements');

  // Create sample donations
  const donations = [
    { donorName: 'Ahmed Al-Farsi', amount: 500, purpose: 'General Fund' },
    { donorName: 'Fatima Khan', amount: 250, purpose: 'Masjid Expansion' },
    { donorName: 'Anonymous', amount: 1000, purpose: 'Zakat' },
    { donorName: 'Omar Hassan', amount: 100, purpose: 'General Fund' },
  ];

  for (const donation of donations) {
    await prisma.donation.create({
      data: {
        tenantId: tenant.id,
        ...donation,
      },
    });
  }

  console.log('Created donations');

  // Create sample members
  const members = [
    { username: 'ahmed_hassan', name: 'Ahmed Hassan', email: 'ahmed@example.com', phone: '+1234567890', status: 'Active', role: 'member' },
    { username: 'fatima_ali', name: 'Fatima Ali', email: 'fatima@example.com', phone: '+1234567891', status: 'Active', role: 'member' },
    { username: 'omar_khan', name: 'Omar Khan', email: 'omar@example.com', phone: '+1234567892', status: 'Active', role: 'member' },
  ];

  for (const member of members) {
    await prisma.member.create({
      data: {
        tenantId: tenant.id,
        ...member,
      },
    });
  }

  console.log('Created members');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
