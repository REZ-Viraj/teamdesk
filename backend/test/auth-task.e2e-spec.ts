import { randomUUID } from 'node:crypto';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import cookieParser from 'cookie-parser';
import request from 'supertest';

import { AppModule } from '../src/app.module';
import { AllExceptionsFilter } from '../src/common/filters/all-exceptions.filter';
import { validationExceptionFactory } from '../src/common/filters/validation-exception.factory';

describe('Authentication and task journey (e2e)', () => {
  let app: INestApplication | undefined;

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();

    app.setGlobalPrefix('api/v1');
    app.useGlobalFilters(new AllExceptionsFilter());

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        exceptionFactory: validationExceptionFactory,
      }),
    );

    app.use(cookieParser());

    await app.init();
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  it('registers, authenticates, creates a project and creates a task', async () => {
    const server = app!.getHttpServer();
    const email = `e2e-${randomUUID()}@example.com`;

    // 1. Register a new user and organization.
    const registerResponse = await request(server)
      .post('/api/v1/auth/register')
      .send({
        fullName: 'E2E Test User',
        email,
        password: 'Password123',
        organizationName: 'E2E Test Organization',
      })
      .expect(201);

    expect(registerResponse.body.email).toBe(email);

    const setCookie = registerResponse.headers['set-cookie'];

    expect(setCookie).toBeDefined();

    const authCookie = (
      Array.isArray(setCookie) ? setCookie[0] : setCookie
    ).split(';')[0];

    expect(authCookie).toContain('teamdesk_token=');

    // 2. Verify the authenticated user.
    const meResponse = await request(server)
      .get('/api/v1/auth/me')
      .set('Cookie', authCookie)
      .expect(200);

    expect(meResponse.body.email).toBe(email);

    // 3. Create a project.
    const projectResponse = await request(server)
      .post('/api/v1/projects')
      .set('Cookie', authCookie)
      .send({
        name: 'E2E Test Project',
        description: 'Project created by an E2E test',
      })
      .expect(201);

    const projectId = projectResponse.body.id;

    expect(projectId).toBeDefined();

    // 4. Create a task in that project.
    const taskResponse = await request(server)
      .post(`/api/v1/projects/${projectId}/tasks`)
      .set('Cookie', authCookie)
      .send({
        title: 'E2E Test Task',
        description: 'Task created by an E2E test',
        priority: 'MEDIUM',
      })
      .expect(201);

    const taskId = taskResponse.body.id;

    expect(taskId).toBeDefined();
    expect(taskResponse.body.title).toBe('E2E Test Task');

    // 5. Verify the created task can be retrieved.
    const getTaskResponse = await request(server)
      .get(`/api/v1/tasks/${taskId}`)
      .set('Cookie', authCookie)
      .expect(200);

    expect(getTaskResponse.body.id).toBe(taskId);

    // 6. Verify authentication is required.
    await request(server)
      .get('/api/v1/auth/me')
      .expect(401);
  });
});
