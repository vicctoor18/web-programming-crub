import bcrypt from 'bcryptjs';
import { PrismaClient, TaskStatus } from '@prisma/client';

const prisma = new PrismaClient();

// Demo accounts for local development only (documented in the README).
const DEMO_PASSWORD = 'demo1234';

const demoUsers = [
  { name: 'Demo User', email: 'demo@example.com' },
  { name: 'Second User', email: 'second@example.com' },
];

const categories = [
  { name: 'University', color: '#2563eb' },
  { name: 'Personal', color: '#16a34a' },
  { name: 'Work', color: '#d97706' },
];

const taskTitles = [
  'Finish the web programming project',
  'Prepare the ITSM presentation',
  'Review pull request',
  'Write the semester project conclusions',
  'Buy groceries',
  'Go to the gym',
  'Read a chapter of a book',
  'Plan next week',
  'Reply to emails',
  'Study for the exam',
  'Clean the room',
  'Call family',
];

const statuses = [TaskStatus.TODO, TaskStatus.IN_PROGRESS, TaskStatus.DONE];

async function main() {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  for (const [u, demo] of demoUsers.entries()) {
    // Start from a clean state so the seed can be run many times.
    await prisma.user.deleteMany({ where: { email: demo.email } });

    const user = await prisma.user.create({
      data: { ...demo, passwordHash },
    });

    const created = await Promise.all(
      categories.map((c) => prisma.category.create({ data: { ...c, userId: user.id } })),
    );

    // The second user gets fewer tasks, so ownership checks are easy to see.
    const titles = u === 0 ? taskTitles : taskTitles.slice(0, 3);
    for (const [i, title] of titles.entries()) {
      await prisma.task.create({
        data: {
          title,
          description: i % 3 === 0 ? null : `Demo description for "${title}".`,
          status: statuses[i % statuses.length],
          dueDate: i % 2 === 0 ? new Date(Date.now() + (i + 1) * 86_400_000) : null,
          userId: user.id,
          categoryId: created[i % created.length].id,
        },
      });
    }
    console.log(`Seeded ${demo.email} with ${titles.length} tasks`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
