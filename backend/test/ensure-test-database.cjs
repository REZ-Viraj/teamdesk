const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error('DATABASE_URL is missing. Check .env.test.');
}

const databaseName = new URL(databaseUrl).pathname.slice(1);

if (databaseName !== 'teamdesk_test') {
  throw new Error(
    `E2E tests blocked: expected teamdesk_test, received ${databaseName}`,
  );
}

console.log('E2E database safety check passed.');
