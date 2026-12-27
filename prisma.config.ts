import 'dotenv/config';
import { defineConfig } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    // Generate does not need a live database. Migrate/runtime still require DATABASE_URL.
    url: process.env.DATABASE_URL ?? '',
  },
});
