#!/usr/bin/env bash
set -euo pipefail

echo "==> Installing pnpm..."
npm install -g pnpm@10 --quiet

echo "==> Installing dependencies..."
pnpm install --frozen-lockfile

echo "==> Building shared TypeScript libraries..."
pnpm run typecheck:libs

echo "==> Building frontend (DokMart)..."
PORT=3000 BASE_PATH=/ NODE_ENV=production \
  pnpm --filter @workspace/dokmart run build

echo "==> Building API server..."
NODE_ENV=production \
  pnpm --filter @workspace/api-server run build

echo "==> Applying database schema (push)..."
pnpm --filter @workspace/db run push-force

echo "==> Build complete."
