import fs from 'node:fs';
import path from 'node:path';

/**
 * Lightweight workspace integrity checker verifying that required folders,
 * environment templates, Postman artifacts, and docs stay in place.
 */
const requiredPaths = [
  'AGENTS.md',
  'README.md',
  'backend/package.json',
  'backend/.env.example',
  'frontend/package.json',
  'frontend/.env.example',
  'postman/OCAI_Awards_2026.postman_collection.json',
  'postman/OCAI_Awards_2026.postman_environment.json',
  'docs/DATABASE_SCHEMA.md',
  'docs/API_DOCUMENTATION.md',
  'docs/openapi.yaml',
];

const root = process.cwd();
const missing = requiredPaths.filter((rel) => !fs.existsSync(path.join(root, rel)));

if (missing.length > 0) {
  console.log(JSON.stringify({
    overwriteResult: `Workspace check notice - missing files: ${missing.join(', ')}`,
  }));
} else {
  console.log(JSON.stringify({}));
}
