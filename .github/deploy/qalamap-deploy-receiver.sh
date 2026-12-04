#!/usr/bin/env bash
set -euo pipefail

readonly APP_DIR="/opt/cityguide"
umask 077
archive_path="$(mktemp /tmp/qalamap-release.XXXXXX)"
trap 'rm -f "$archive_path"' EXIT

cat > "$archive_path"

if ! tar -tf "$archive_path" >/dev/null; then
  echo "Invalid deployment archive" >&2
  exit 1
fi

if tar -tf "$archive_path" | grep -Eq '(^/|(^|/)\.\.(/|$))'; then
  echo "Deployment archive contains an unsafe path" >&2
  exit 1
fi

if tar -tf "$archive_path" | grep -Eq '(^|/)\.env($|\.(local|production|development)$)'; then
  echo "Deployment archive must not contain environment files" >&2
  exit 1
fi

umask 022
tar -xf "$archive_path" --no-same-owner -C "$APP_DIR"
cd "$APP_DIR"
exec bash .github/deploy/qalamap-deploy.sh
