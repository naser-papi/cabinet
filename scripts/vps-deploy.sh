#!/usr/bin/env bash
set -euo pipefail

cd /srv/apps/cabinet

if [[ ! -f .env ]]; then
  echo "Missing /srv/apps/cabinet/.env. Create it on the server. This script will not write it." >&2
  exit 1
fi

TAG="${1:?Pass the image tag, which is the git commit SHA.}"
if [[ ! "$TAG" =~ ^[0-9a-f]{40}$ ]]; then
  echo "Refusing tag that is not a 40-character commit SHA." >&2
  exit 1
fi

PREVIOUS=""
if [[ -f .current-tag ]]; then
  PREVIOUS="$(cat .current-tag)"
fi

export IMAGE_TAG="$TAG"

docker compose -f docker-compose.prod.yml --profile tools pull

if ! docker compose -f docker-compose.prod.yml --profile tools run --rm --no-deps migrate; then
  echo "Migration failed. The running application was left unchanged." >&2
  exit 1
fi

docker compose -f docker-compose.prod.yml up -d --no-deps --remove-orphans cabinet

healthy=0
for _ in $(seq 1 30); do
  if curl -fsS http://127.0.0.1:3000/api/health >/dev/null; then
    healthy=1
    break
  fi
  sleep 2
done

if [[ "$healthy" -eq 1 ]]; then
  if [[ -n "$PREVIOUS" && "$PREVIOUS" != "$TAG" ]]; then
    printf '%s\n' "$PREVIOUS" > .previous-tag
  fi
  printf '%s\n' "$TAG" > .current-tag
  echo "Deployed $TAG"
  exit 0
fi

echo "Health check failed for $TAG." >&2
if [[ -n "$PREVIOUS" ]]; then
  echo "Starting the previous image $PREVIOUS." >&2
  export IMAGE_TAG="$PREVIOUS"
  docker compose -f docker-compose.prod.yml up -d --no-deps cabinet
else
  echo "No previous image is recorded. Stopping the unhealthy container." >&2
  docker compose -f docker-compose.prod.yml stop cabinet
fi
exit 1
