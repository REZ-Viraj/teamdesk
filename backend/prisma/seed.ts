
import { Logger } from "@nestjs/common";
import bcrypt from "bcrypt";
import {
    PrismaClient,
    ProjectStatus,
    Role,
    TaskPriority,
    TaskStatus,
} from "@prisma/client";

const logger = new Logger("PrismaSeed");

const PASSWORD = "Password123";
const SALT_ROUNDS = 10;

async function main(): Promise<void> {
    if (process.env.NODE_ENV === "production") {
        throw new Error("Seeding is disabled in production.");
    }

    const prisma = new PrismaClient();

    try {
        const passwordHash = await bcrypt.hash(PASSWORD, SALT_ROUNDS);

        await prisma.$transaction(async (tx) => {

            await tx.comment.deleteMany();
            await tx.task.deleteMany();
            await tx.project.deleteMany();
            await tx.organizationMember.deleteMany();
            await tx.organization.deleteMany();
            await tx.user.deleteMany();


            const alice = await tx.user.create({
                data: {
                    email: "admin@acme.test",
                    passwordHash,
                    fullName: "Alice Admin",
                },
            });

            const mike = await tx.user.create({
                data: {
                    email: "mike@acme.test",
                    passwordHash,
                    fullName: "Mike Member",
                },
            });

            const sara = await tx.user.create({
                data: {
                    email: "sara@acme.test",
                    passwordHash,
                    fullName: "Sara Singh",
                },
            });

            const dev = await tx.user.create({
                data: {
                    email: "dev@acme.test",
                    passwordHash,
                    fullName: "Dev Patel",
                },
            });

            const bob = await tx.user.create({
                data: {
                    email: "bob@globex.test",
                    passwordHash,
                    fullName: "Bob Boss",
                },
            });


            const acme = await tx.organization.create({
                data: { name: "Acme Corp" },
            });

            const globex = await tx.organization.create({
                data: { name: "Globex Inc" },
            });


            await tx.organizationMember.createMany({
                data: [
                    { organizationId: acme.id, userId: alice.id, role: Role.ADMIN },
                    { organizationId: acme.id, userId: mike.id, role: Role.MEMBER },
                    { organizationId: acme.id, userId: sara.id, role: Role.MEMBER },
                    { organizationId: acme.id, userId: dev.id, role: Role.MEMBER },
                    { organizationId: globex.id, userId: bob.id, role: Role.ADMIN },
                ],
            });


            const website = await tx.project.create({
                data: {
                    organizationId: acme.id,
                    name: "Website Redesign",
                    description: "Redesign the company website.",
                    status: ProjectStatus.ACTIVE,
                    createdById: alice.id,
                },
            });

            const mobile = await tx.project.create({
                data: {
                    organizationId: acme.id,
                    name: "Mobile App",
                    description: "Build the Acme mobile application.",
                    status: ProjectStatus.ACTIVE,
                    createdById: alice.id,
                },
            });

            const internal = await tx.project.create({
                data: {
                    organizationId: acme.id,
                    name: "Internal Tools",
                    description: "Improve internal company tools.",
                    status: ProjectStatus.ACTIVE,
                    createdById: alice.id,
                },
            });

            const legacy = await tx.project.create({
                data: {
                    organizationId: acme.id,
                    name: "Legacy Migration",
                    description: "Migrate legacy systems.",
                    status: ProjectStatus.ARCHIVED,
                    createdById: alice.id,
                },
            });

            const globexProject = await tx.project.create({
                data: {
                    organizationId: globex.id,
                    name: "Globex Launch",
                    description: "Prepare the Globex product launch.",
                    status: ProjectStatus.ACTIVE,
                    createdById: bob.id,
                },
            });


            const today = new Date();
            const todayUtc = Date.UTC(
                today.getUTCFullYear(),
                today.getUTCMonth(),
                today.getUTCDate(),
            );

            const dueDate = (daysFromToday: number): Date =>
                new Date(todayUtc + daysFromToday * 24 * 60 * 60 * 1000);

            type TaskDefinition = {
                title: string;
                status: TaskStatus;
                priority: TaskPriority;
                dueInDays: number | null;
                assigneeId: string | null;
            };

            const websiteTasks: TaskDefinition[] = [
                { title: "Review current website", status: TaskStatus.DONE, priority: TaskPriority.LOW, dueInDays: -10, assigneeId: mike.id },
                { title: "Prepare redesign wireframes", status: TaskStatus.DONE, priority: TaskPriority.MEDIUM, dueInDays: -5, assigneeId: sara.id },
                { title: "Create homepage layout", status: TaskStatus.IN_PROGRESS, priority: TaskPriority.HIGH, dueInDays: 3, assigneeId: dev.id },
                { title: "Build navigation menu", status: TaskStatus.TODO, priority: TaskPriority.MEDIUM, dueInDays: 5, assigneeId: mike.id },
                { title: "Design footer section", status: TaskStatus.TODO, priority: TaskPriority.LOW, dueInDays: null, assigneeId: null },
                { title: "Implement responsive layout", status: TaskStatus.IN_REVIEW, priority: TaskPriority.HIGH, dueInDays: 0, assigneeId: sara.id },
                { title: "Optimize website images", status: TaskStatus.TODO, priority: TaskPriority.MEDIUM, dueInDays: -2, assigneeId: dev.id },
                { title: "Add contact form", status: TaskStatus.IN_PROGRESS, priority: TaskPriority.URGENT, dueInDays: 2, assigneeId: mike.id },
                { title: "Set up SEO metadata", status: TaskStatus.TODO, priority: TaskPriority.LOW, dueInDays: null, assigneeId: null },
                { title: "Test browser compatibility", status: TaskStatus.IN_REVIEW, priority: TaskPriority.HIGH, dueInDays: 7, assigneeId: sara.id },
                { title: "Fix accessibility issues", status: TaskStatus.TODO, priority: TaskPriority.URGENT, dueInDays: 1, assigneeId: null },
                { title: "Publish redesigned website", status: TaskStatus.TODO, priority: TaskPriority.MEDIUM, dueInDays: 14, assigneeId: alice.id },
            ];

            const mobileTasks: TaskDefinition[] = [
                { title: "Plan mobile app features", status: TaskStatus.DONE, priority: TaskPriority.MEDIUM, dueInDays: -8, assigneeId: sara.id },
                { title: "Create app navigation", status: TaskStatus.IN_PROGRESS, priority: TaskPriority.HIGH, dueInDays: 4, assigneeId: dev.id },
                { title: "Build login screen", status: TaskStatus.TODO, priority: TaskPriority.URGENT, dueInDays: 2, assigneeId: mike.id },
                { title: "Build profile screen", status: TaskStatus.TODO, priority: TaskPriority.MEDIUM, dueInDays: 8, assigneeId: sara.id },
                { title: "Connect API endpoints", status: TaskStatus.IN_REVIEW, priority: TaskPriority.HIGH, dueInDays: 0, assigneeId: dev.id },
                { title: "Add push notifications", status: TaskStatus.TODO, priority: TaskPriority.LOW, dueInDays: null, assigneeId: null },
                { title: "Test Android build", status: TaskStatus.IN_PROGRESS, priority: TaskPriority.MEDIUM, dueInDays: 6, assigneeId: mike.id },
                { title: "Test iOS build", status: TaskStatus.TODO, priority: TaskPriority.LOW, dueInDays: 10, assigneeId: null },
            ];

            const internalTasks: TaskDefinition[] = [
                { title: "Review internal workflows", status: TaskStatus.DONE, priority: TaskPriority.LOW, dueInDays: -12, assigneeId: alice.id },
                { title: "Improve admin dashboard", status: TaskStatus.IN_PROGRESS, priority: TaskPriority.HIGH, dueInDays: 5, assigneeId: dev.id },
                { title: "Add user management", status: TaskStatus.TODO, priority: TaskPriority.URGENT, dueInDays: 3, assigneeId: mike.id },
                { title: "Update reporting module", status: TaskStatus.IN_REVIEW, priority: TaskPriority.MEDIUM, dueInDays: 0, assigneeId: sara.id },
                { title: "Create audit logs", status: TaskStatus.TODO, priority: TaskPriority.HIGH, dueInDays: 9, assigneeId: null },
                { title: "Improve dashboard performance", status: TaskStatus.TODO, priority: TaskPriority.MEDIUM, dueInDays: null, assigneeId: dev.id },
                { title: "Document internal APIs", status: TaskStatus.DONE, priority: TaskPriority.LOW, dueInDays: -3, assigneeId: sara.id },
                { title: "Test admin permissions", status: TaskStatus.TODO, priority: TaskPriority.URGENT, dueInDays: 1, assigneeId: null },
            ];

            const legacyTasks: TaskDefinition[] = [
                { title: "Audit legacy database", status: TaskStatus.DONE, priority: TaskPriority.HIGH, dueInDays: -20, assigneeId: mike.id },
                { title: "Map legacy API routes", status: TaskStatus.IN_PROGRESS, priority: TaskPriority.MEDIUM, dueInDays: 4, assigneeId: dev.id },
                { title: "Plan data migration", status: TaskStatus.TODO, priority: TaskPriority.URGENT, dueInDays: -1, assigneeId: null },
                { title: "Export legacy records", status: TaskStatus.IN_REVIEW, priority: TaskPriority.HIGH, dueInDays: 0, assigneeId: sara.id },
                { title: "Validate migrated records", status: TaskStatus.TODO, priority: TaskPriority.MEDIUM, dueInDays: 12, assigneeId: mike.id },
                { title: "Archive old services", status: TaskStatus.DONE, priority: TaskPriority.LOW, dueInDays: -15, assigneeId: dev.id },
                { title: "Document migration process", status: TaskStatus.TODO, priority: TaskPriority.LOW, dueInDays: null, assigneeId: null },
            ];

            const createTasks = async (
                projectId: string,
                definitions: TaskDefinition[],
                creatorId: string,
            ) => {
                const createdTasks = [];

                for (const definition of definitions) {
                    const task = await tx.task.create({
                        data: {
                            projectId,
                            title: definition.title,
                            status: definition.status,
                            priority: definition.priority,
                            dueDate:
                                definition.dueInDays === null
                                    ? null
                                    : dueDate(definition.dueInDays),
                            assigneeId: definition.assigneeId,
                            createdById: creatorId,
                        },
                    });

                    createdTasks.push(task);
                }

                return createdTasks;
            };

            const createdWebsiteTasks = await createTasks(website.id, websiteTasks, alice.id);
            const createdMobileTasks = await createTasks(mobile.id, mobileTasks, alice.id);
            const createdInternalTasks = await createTasks(internal.id, internalTasks, alice.id);
            const createdLegacyTasks = await createTasks(legacy.id, legacyTasks, alice.id);

            const globexTasks = await createTasks(
                globexProject.id,
                [
                    { title: "Prepare launch website", status: TaskStatus.IN_PROGRESS, priority: TaskPriority.HIGH, dueInDays: 3, assigneeId: bob.id },
                    { title: "Finalize launch checklist", status: TaskStatus.TODO, priority: TaskPriority.URGENT, dueInDays: 5, assigneeId: null },
                    { title: "Review launch materials", status: TaskStatus.DONE, priority: TaskPriority.MEDIUM, dueInDays: -2, assigneeId: bob.id },
                ],
                bob.id,
            );


            const commentData = [
                { taskId: createdWebsiteTasks[0].id, authorId: alice.id, body: "Initial review is complete." },
                { taskId: createdWebsiteTasks[2].id, authorId: mike.id, body: "The homepage layout is in progress." },
                { taskId: createdWebsiteTasks[3].id, authorId: sara.id, body: "Navigation design looks good." },
                { taskId: createdWebsiteTasks[5].id, authorId: dev.id, body: "Responsive checks are underway." },
                { taskId: createdWebsiteTasks[7].id, authorId: mike.id, body: "The contact form needs validation." },
                { taskId: createdMobileTasks[1].id, authorId: sara.id, body: "Please review the navigation flow." },
                { taskId: createdMobileTasks[2].id, authorId: dev.id, body: "Login screen implementation has started." },
                { taskId: createdMobileTasks[4].id, authorId: alice.id, body: "API integration is ready for review." },
                { taskId: createdInternalTasks[1].id, authorId: mike.id, body: "Dashboard improvements are underway." },
                { taskId: createdInternalTasks[3].id, authorId: sara.id, body: "Reporting changes are ready." },
                { taskId: createdInternalTasks[4].id, authorId: dev.id, body: "Audit log requirements are documented." },
                { taskId: createdLegacyTasks[0].id, authorId: alice.id, body: "The database audit is complete." },
                { taskId: createdLegacyTasks[2].id, authorId: mike.id, body: "Migration planning needs a final review." },
                { taskId: createdLegacyTasks[3].id, authorId: sara.id, body: "Record export is ready for validation." },
                { taskId: globexTasks[0].id, authorId: bob.id, body: "Launch website work has started." },
            ];

            await tx.comment.createMany({ data: commentData });
        });
    } finally {
        await prisma.$disconnect();
    }
}

main().catch((error: unknown) => {
    const message =
        error instanceof Error ? error.message : "An unknown error occurred.";

    logger.error(`Seed failed: ${message}`);
    process.exitCode = 1;
});
