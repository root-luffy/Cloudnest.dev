#!/usr/bin/env bash
# CloudNest Console control script.
# Builds and runs LocalStack + BFF + frontend together with one command.
#
#   ./apps/console.sh up        build images (installs deps) and start all 3
#   ./apps/console.sh up -d      same, detached
#   ./apps/console.sh down       stop and remove the containers
#   ./apps/console.sh logs       follow logs from all 3 services
#   ./apps/console.sh restart    restart the BFF + frontend (not LocalStack)
#   ./apps/console.sh rebuild    rebuild images from scratch (no cache)
#   ./apps/console.sh clean      stop and remove containers + volumes
#   ./apps/console.sh status     show container status
#
# Dependencies are installed inside the images during the build step, so the
# first `up` (or any `up` after changing package.json) needs `--build`, which
# this script passes for you.

set -euo pipefail

# Resolve the repo root from this script's location so it works from anywhere.
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
cd "$ROOT_DIR"

COMPOSE=(docker compose -f docker-compose.yml -f docker-compose.console.yml)

require_docker() {
  if ! command -v docker >/dev/null 2>&1; then
    echo "error: docker is not installed or not on PATH" >&2
    exit 1
  fi
  if ! docker info >/dev/null 2>&1; then
    echo "error: docker daemon is not running" >&2
    exit 1
  fi
}

urls() {
  echo
  echo "  Console UI   http://localhost:5173   (open this)"
  echo "  BFF API      http://localhost:4000/api/health"
  echo "  LocalStack   http://localhost:4566"
  echo
}

cmd="${1:-up}"
[ $# -gt 0 ] && shift || true

case "$cmd" in
  up)
    require_docker
    urls
    "${COMPOSE[@]}" up --build "$@"
    ;;
  down)
    require_docker
    "${COMPOSE[@]}" down "$@"
    ;;
  logs)
    require_docker
    "${COMPOSE[@]}" logs -f "$@"
    ;;
  restart)
    require_docker
    "${COMPOSE[@]}" restart console-bff console-frontend "$@"
    ;;
  rebuild)
    require_docker
    "${COMPOSE[@]}" build --no-cache "$@"
    ;;
  clean)
    require_docker
    "${COMPOSE[@]}" down -v "$@"
    ;;
  status|ps)
    require_docker
    "${COMPOSE[@]}" ps
    ;;
  urls)
    urls
    ;;
  -h|--help|help)
    awk 'NR>1 && /^#/ {sub(/^# ?/,""); print; next} NR>1 {exit}' "${BASH_SOURCE[0]}"
    ;;
  *)
    echo "unknown command: $cmd" >&2
    echo "run './apps/console.sh help' for usage" >&2
    exit 1
    ;;
esac
