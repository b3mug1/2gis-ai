#!/usr/bin/env bash
set -euo pipefail

readonly APP_DIR="/opt/cityguide"
cd "$APP_DIR"
docker compose -f docker-compose.prod.yml config --quiet
docker compose -f docker-compose.prod.yml up -d --build api frontend
