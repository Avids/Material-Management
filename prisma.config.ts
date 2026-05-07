// prisma.config.ts
import { defineConfig } from '@prisma/config';
import dotenv from 'dotenv';

dotenv.config();

export default defineConfig({
  migrations: {
    seed: 'tsx --tsconfig prisma/tsconfig.seed.json ./prisma/seed.ts',
  },
  datasource: {
    url: process.env.DATABASE_URL,
  },
});