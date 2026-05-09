/**
 * PM2 entry point for CareFlow backend (Windows compatible)
 * Uses ts-node register to run TypeScript directly.
 */
require('ts-node').register({
  transpileOnly: true,
  files: true,
});

require('./src/index.ts');
