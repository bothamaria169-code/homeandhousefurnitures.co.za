#!/usr/bin/env bash
# Updates the live site to the newest commit on main. A timer runs this every
# two minutes. If a new version fails to build or start, the old one stays up.
#   deploy.sh           update if there is something new
#   deploy.sh --force   rebuild now (used after changing settings)
set -euo pipefail

APP=/opt/homeandhouse
REPO=$APP/repo
exec 9>"$APP/deploy.lock"
flock -n 9 || { echo "Another update is already running."; exit 0; }

git -C "$REPO" fetch -q origin main
new=$(git -C "$REPO" rev-parse origin/main)
live=$(cat "$APP/live" 2>/dev/null || true)
failed=$(cat "$APP/failed" 2>/dev/null || true)
if [ "${1:-}" != "--force" ] && { [ "$new" = "${live%%-*}" ] || [ "$new" = "$failed" ]; }; then exit 0; fi

git -C "$REPO" checkout -q --detach "$new"
tag="$new-$(date +%s)"
compose() { docker compose --env-file "$APP/.env" -f "$REPO/deploy/compose.yml" "$@"; }
if grep -q '^CLOUDFLARE_TUNNEL_TOKEN=.' "$APP/.env"; then export COMPOSE_PROFILES=tunnel; fi

echo "Building $new"
if TAG=$tag compose build web && TAG=$tag compose up -d --wait --wait-timeout 180; then
  echo "$tag" > "$APP/live"
  : > "$APP/failed"
  echo "Live: $new"
  # Keep the new and previous images; drop older ones of ours only.
  docker image ls homeandhouse-web --format '{{.Tag}}' | grep -vxF -e "$tag" -e "${live:-none}" | sed 's/^/homeandhouse-web:/' | xargs -r docker image rm > /dev/null || true
else
  echo "$new" > "$APP/failed"
  echo "Version $new failed." >&2
  if [ -n "$live" ]; then
    echo "Going back to $live" >&2
    TAG=$live compose up -d --wait --wait-timeout 180
  fi
  exit 1
fi
