#!/usr/bin/env bash
set -euo pipefail

cd /srv/apps/cabinet

if [[ ! -f .previous-tag ]]; then
  echo "No previous image tag is recorded in /srv/apps/cabinet/.previous-tag." >&2
  exit 1
fi

TAG="$(cat .previous-tag)"
export IMAGE_TAG="$TAG"
docker compose -f docker-compose.prod.yml up -d --no-deps cabinet

for _ in $(seq 1 30); do
  if curl -fsS http://127.0.0.1:3000/api/health >/dev/null; then
    printf '%s\n' "$TAG" > .current-tag
    echo "Rolled back to $TAG"
    echo "This restores the application image only. It does not reverse a database migration."
    exit 0
  fi
  sleep 2
done

echo "Rollback image did not become healthy." >&2
exit 1
