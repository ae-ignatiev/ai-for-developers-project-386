#!/usr/bin/env bash
set -euo pipefail

image="registratura-smoke:$(date +%s)-$$"
container=""
cleanup() {
  result=$?
  trap - EXIT
  if [[ -n "$container" ]]; then
    if [[ "$result" -ne 0 ]]; then docker logs "$container" >&2 || true; fi
    docker rm --force "$container" >/dev/null 2>&1 || true
  fi
  docker image rm "$image" >/dev/null 2>&1 || true
  exit "$result"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

docker info >/dev/null
bash scripts/docker-build.sh "$image"
container="$(docker run --detach --rm --read-only --cap-drop ALL \
  --security-opt no-new-privileges --publish 127.0.0.1::8080 "$image")"
address="$(docker port "$container" 8080/tcp)"
node scripts/http-smoke.mjs "http://$address"
