#!/usr/bin/env bash
# One-time setup for an Ubuntu or Debian server. Safe to run again to change a setting.
# It installs Docker if missing, saves your keys on this server only, and starts
# the site. It does not touch the firewall, web server or other sites.
set -euo pipefail

APP=/opt/homeandhouse
URL=https://github.com/bothamaria169-code/homeandhousefurnitures.co.za.git

main() {
  [ "$(id -u)" = 0 ] || { echo "Run this as root (sudo)."; exit 1; }
  command -v apt-get > /dev/null || { echo "This script supports Ubuntu and Debian."; exit 1; }
  if ! command -v git > /dev/null || ! command -v curl > /dev/null; then
    apt-get update -q && apt-get install -yq git curl ca-certificates
  fi
  if ! command -v docker > /dev/null; then curl -fsSL https://get.docker.com | sh; fi
  docker compose version > /dev/null || { echo "Docker is installed without 'docker compose'. Install the docker-compose-plugin package, then run this again."; exit 1; }

  mkdir -p "$APP"
  [ -d "$APP/repo/.git" ] || git clone -q --branch main "$URL" "$APP/repo"
  touch "$APP/.env"; chmod 600 "$APP/.env"

  echo; echo "Press Enter to keep the current value, or to skip a key you don't have yet. Keys stay hidden as you paste."
  ask NEXT_PUBLIC_SITE_URL      "Website address" "https://homeandhousefurnitures.co.za"
  ask ADMIN_PASSWORD            "Choose an admin password (12 or more characters, no quote marks)" "" hidden
  while [ "$(saved ADMIN_PASSWORD | wc -m)" -lt 13 ]; do
    echo "That's too short. Use at least 12 characters."
    ask ADMIN_PASSWORD          "Choose an admin password" "" hidden
  done
  ask CLOUDFLARE_TUNNEL_TOKEN   "Cloudflare tunnel token" "" hidden
  ask SMTP2GO_API_KEY           "SMTP2GO API key" "" hidden
  ask EMAIL_FROM                "Send emails from" "orders@homeandhousefurnitures.co.za"

  # The timer runs a copy outside the repo, so an update can't change it mid-run.
  cat > /etc/systemd/system/homeandhouse-deploy.service <<'UNIT'
[Unit]
Description=Update homeandhousefurnitures.co.za
After=network-online.target docker.service
Wants=network-online.target
[Service]
Type=oneshot
ExecStart=/opt/homeandhouse/deploy.sh
UNIT
  cat > /etc/systemd/system/homeandhouse-deploy.timer <<'UNIT'
[Unit]
Description=Check for site updates every two minutes
[Timer]
OnBootSec=1min
OnUnitInactiveSec=2min
[Install]
WantedBy=timers.target
UNIT
  git -C "$APP/repo" fetch -q origin main
  git -C "$APP/repo" show origin/main:deploy/deploy.sh > "$APP/deploy.sh.new"
  chmod 755 "$APP/deploy.sh.new"; mv "$APP/deploy.sh.new" "$APP/deploy.sh"

  echo; echo "Building the site. The first time takes a few minutes."
  "$APP/deploy.sh" --force
  systemctl daemon-reload
  systemctl enable -q --now homeandhouse-deploy.timer
  echo; echo "Done. The site is running and updates itself from GitHub."
  echo "Sign in at $(saved NEXT_PUBLIC_SITE_URL)/admin to add your products and details."
  grep -q '^CLOUDFLARE_TUNNEL_TOKEN=.' "$APP/.env" || echo "It is not public yet: run this again with your Cloudflare tunnel token."
}

# The value saved for a setting, or nothing.
saved() { sed -n "s/^$1='\(.*\)'\$/\1/p" "$APP/.env"; }

# ask NAME "Question" "default" [hidden]
ask() {
  local name=$1 question=$2 default=$3 hide=${4:-} current value=""
  current=$(saved "$name")
  local shown=${current:-$default}
  if [ -n "$hide" ]; then
    if [ -n "$current" ]; then shown="saved"; else shown="none"; fi
    read -rsp "$question [$shown]: " value < /dev/tty; echo
  else
    read -rp "$question [${shown:-none}]: " value < /dev/tty
  fi
  value=${value:-${current:-$default}}
  value=$(printf '%s' "$value" | tr -d "\r\n'" | sed 's/^[[:space:]]*//; s/[[:space:]]*$//')
  local tmp; tmp=$(mktemp "$APP/.env.XXXXXX")
  { grep -v "^$name=" "$APP/.env" || true; [ -z "$value" ] || printf "%s='%s'\n" "$name" "$value"; } > "$tmp"
  mv "$tmp" "$APP/.env"
}

main
