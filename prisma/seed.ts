import bcrypt from "bcryptjs";
import { addDays, todayStamp } from "../src/lib/dates";
import { prisma } from "../src/lib/db";
import { applyWeakTopic, JOB_TYPE } from "../src/lib/filing";
import { enqueueWeakTopic } from "../src/lib/jobs";
import { PERMISSIONS, STAFF_EXCLUDED, USER_PERMISSIONS } from "../src/lib/permissions";
import { pickWeakTopic } from "../src/lib/rule";
import { JOURNAL } from "./journal";

async function main() {
  const sample = pickWeakTopic([
    { name: "fractions", selfScore: 4 },
    { name: "essays", selfScore: 7 },
    { name: "graphs", selfScore: 4 },
  ]);
  if (sample.name !== "fractions" || sample.selfScore !== 4 || sample.tieCount !== 2) {
    throw new Error("The sample rule did not file fractions.");
  }

  await prisma.job.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.topic.deleteMany();
  await prisma.topicSheet.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.rolePermission.deleteMany();
  await prisma.user.deleteMany();
  await prisma.permission.deleteMany();
  await prisma.role.deleteMany();
  await prisma.mediaAsset.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.pricingPlan.deleteMany();

  const permissionRows = [];
  for (const item of PERMISSIONS) {
    permissionRows.push(await prisma.permission.create({ data: item }));
  }
  const excluded = new Set<string>(STAFF_EXCLUDED);
  const userKeys = new Set<string>(USER_PERMISSIONS);

  const adminRole = await prisma.role.create({
    data: {
      name: "ADMIN",
      description:
        "Full control of this Weak Topic install, including role permissions, account deletion, the topicEnabled flag, and every sheet.",
    },
  });
  const staffRole = await prisma.role.create({
    data: {
      name: "STAFF",
      description:
        "Studio desk. Edit sheets, run WEAK_TOPIC, and manage the journal. Cannot edit roles or delete accounts.",
    },
  });
  const userRole = await prisma.role.create({
    data: {
      name: "USER",
      description: "Personal sheets. Score your own topics from 0 to 10 and read the weak topic the desk files.",
    },
  });

  await prisma.rolePermission.createMany({
    data: permissionRows.map((permission) => ({ roleId: adminRole.id, permissionId: permission.id })),
  });
  await prisma.rolePermission.createMany({
    data: permissionRows
      .filter((permission) => !excluded.has(permission.key))
      .map((permission) => ({ roleId: staffRole.id, permissionId: permission.id })),
  });
  await prisma.rolePermission.createMany({
    data: permissionRows
      .filter((permission) => userKeys.has(permission.key))
      .map((permission) => ({ roleId: userRole.id, permissionId: permission.id })),
  });

  const staffPerms = await prisma.rolePermission.findMany({
    where: { roleId: staffRole.id },
    include: { permission: true },
  });
  const staffKeys = new Set(staffPerms.map((row) => row.permission.key));
  if (staffKeys.has("users.delete") || staffKeys.has("roles.write")) {
    throw new Error("Staff must not receive users.delete or roles.write.");
  }

  const [adminHash, staffHash, userHash] = await Promise.all([
    bcrypt.hash("Admin12345!", 10),
    bcrypt.hash("Staff12345!", 10),
    bcrypt.hash("User12345!", 10),
  ]);

  const admin = await prisma.user.create({
    data: {
      email: "admin@weaktopic.test",
      passwordHash: adminHash,
      name: "Leila Marsh",
      phone: "02 5500 014",
      address: "12 Green Road, Dhaka",
      roleId: adminRole.id,
    },
  });
  const staff = await prisma.user.create({
    data: {
      email: "staff@weaktopic.test",
      passwordHash: staffHash,
      name: "Jonah Pell",
      phone: "02 5500 015",
      address: "12 Green Road, Dhaka",
      roleId: staffRole.id,
    },
  });
  const member = await prisma.user.create({
    data: {
      email: "user@weaktopic.test",
      passwordHash: userHash,
      name: "Mara Ellison",
      phone: "01700 441 208",
      address: "4 Lane, Dhanmondi, Dhaka",
      roleId: userRole.id,
    },
  });

  await prisma.setting.createMany({
    data: [
      { key: "companyName", value: "Weak Topic" },
      { key: "supportEmail", value: "hello@weaktopic.test" },
      { key: "logName", value: "Self-score sheets" },
      { key: "topicEnabled", value: "true" },
    ],
  });

  const today = todayStamp();

  async function fileSheet(input: {
    userId: string;
    title: string;
    course: string;
    note: string;
    notedOn: Date;
    topics: Array<{ name: string; selfScore: number; comment: string }>;
    queueOnly?: boolean;
  }) {
    const sheet = await prisma.topicSheet.create({
      data: {
        userId: input.userId,
        title: input.title,
        course: input.course,
        note: input.note,
        notedOn: input.notedOn,
        topics: { create: input.topics },
      },
    });
    if (input.queueOnly) {
      await enqueueWeakTopic(sheet.id, admin.id);
      return sheet;
    }
    const result = await applyWeakTopic(sheet.id, admin.id);
    await prisma.job.create({
      data: {
        type: JOB_TYPE,
        payload: JSON.stringify({ sheetId: sheet.id }),
        status: "completed",
        attempts: 1,
        result,
        createdById: admin.id,
      },
    });
    return sheet;
  }

  await fileSheet({
    userId: member.id,
    title: "Saturday study list",
    course: "Mixed subjects",
    note: "Sample sheet. Fractions and graphs are both 4. Essays is 7.",
    notedOn: addDays(today, -1),
    topics: [
      { name: "fractions", selfScore: 4, comment: "I can start, then I stall." },
      { name: "essays", selfScore: 7, comment: "A small twist is fine." },
      { name: "graphs", selfScore: 4, comment: "The axes still slow me down." },
    ],
  });

  await fileSheet({
    userId: member.id,
    title: "Evening languages",
    course: "First-year Spanish",
    note: "Waiting for WEAK_TOPIC. Listening is the low score.",
    notedOn: today,
    queueOnly: true,
    topics: [
      { name: "verbs", selfScore: 6, comment: "Familiar drills are fine." },
      { name: "listening", selfScore: 3, comment: "I need someone to start the clip." },
      { name: "spelling", selfScore: 5, comment: "Slow, but I can finish." },
    ],
  });

  await fileSheet({
    userId: staff.id,
    title: "Workshop hour",
    course: "Tutor prep",
    note: "Proofs sit well below ratios.",
    notedOn: addDays(today, -2),
    topics: [
      { name: "ratios", selfScore: 8, comment: "I can explain this aloud." },
      { name: "proofs", selfScore: 2, comment: "I need the explanation again." },
    ],
  });

  await fileSheet({
    userId: admin.id,
    title: "Curriculum pass",
    course: "Year 9 review",
    note: "Algebra and poetry tie at 5, so the alphabet files algebra.",
    notedOn: addDays(today, -3),
    topics: [
      { name: "algebra", selfScore: 5, comment: "Familiar examples, slowly." },
      { name: "poetry", selfScore: 5, comment: "Familiar examples, slowly." },
    ],
  });

  const saturday = await prisma.topicSheet.findFirst({
    where: { title: "Saturday study list" },
    include: { topics: true },
  });
  const filed = saturday?.topics.find((topic) => topic.filed);
  if (!saturday || saturday.filedName !== "fractions" || saturday.filedScore !== 4 || saturday.tieCount !== 2) {
    throw new Error("Seed did not file fractions.");
  }
  if (!filed || filed.name !== "fractions" || filed.selfScore !== 4) {
    throw new Error("The filed flag is not on fractions.");
  }

  await prisma.blogPost.createMany({
    data: JOURNAL.map((post, index) => ({
      ...post,
      published: true,
      publishedAt: addDays(today, -7 * (index + 1)),
    })),
  });

  await prisma.testimonial.createMany({
    data: [
      {
        name: "Rafi Rahman",
        role: "Year 8, Dhanmondi",
        quote: "Fractions and graphs both felt like a 4. The sheet underlined fractions and I stopped arguing with myself about where to start.",
        sortOrder: 1,
      },
      {
        name: "Helen Cho",
        role: "Writing tutor",
        quote: "I ask learners for a self score, not a mark. The filed topic gives the tutorial a first twenty minutes without me choosing for them.",
        sortOrder: 2,
      },
      {
        name: "Imtiaz Karim",
        role: "Evening class",
        quote: "Listening was a 3 and spelling was a 5. The desk filed listening. I knew it was my number, not a test score.",
        sortOrder: 3,
      },
    ],
  });

  await prisma.pricingPlan.createMany({
    data: [
      {
        name: "Pencil",
        price: "0",
        period: "on this install",
        description: "One learner, your own sheets, and a CSV of the scores you wrote.",
        features: "Self scores from 0 to 10\nWEAK_TOPIC on your sheets\nIn-app notices\nCSV of your topics",
        highlighted: false,
        sortOrder: 1,
      },
      {
        name: "Desk",
        price: "Talk to the studio",
        period: "for a tutor group",
        description: "Staff can read the group’s sheets, run the queue, and keep the journal. They cannot edit roles or delete accounts.",
        features: "Everything in Pencil\nGroup sheets\nJob button\nJournal editing",
        highlighted: true,
        sortOrder: 2,
      },
      {
        name: "Studio",
        price: "Talk to the studio",
        period: "for the install",
        description: "An admin holds topicEnabled, roles, and account deletion. There is no card form on this site.",
        features: "Everything in Desk\nRole permissions\nAccount deletion\ntopicEnabled flag",
        highlighted: false,
        sortOrder: 3,
      },
    ],
  });

  await prisma.mediaAsset.createMany({
    data: [
      {
        name: "Pencil rule",
        path: "/pencil-rule.svg",
        mime: "image/svg+xml",
        note: "The single red line used under a filed topic name.",
      },
      {
        name: "Paper sheet",
        path: "/paper-sheet.svg",
        mime: "image/svg+xml",
        note: "A blank sheet mark for the wordmark. No upload is accepted.",
      },
    ],
  });

  await prisma.contactMessage.create({
    data: {
      name: "Helen Cho",
      email: "helen.cho@example.com",
      subject: "A desk seat for Thursday tutorials",
      message:
        "I run four learners on Thursday evenings. Please open a staff seat so I can see their sheets without being able to delete accounts.",
      userId: staff.id,
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error instanceof Error ? error.message : error);
    await prisma.$disconnect();
    process.exit(1);
  });
