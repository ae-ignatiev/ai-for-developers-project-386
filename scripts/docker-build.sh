#!/usr/bin/env bash
set -euo pipefail

image="${1:-registratura:local}"
# Version pins are read from mise, not duplicated in the Dockerfile.
node_version="$(node --print process.versions.node)"
go_version="$(go env GOVERSION)"
docker build \
  --build-arg "NODE_IMAGE=node:$node_version-bookworm-slim@${NODE_IMAGE_DIGEST:?}" \
  --build-arg "GO_IMAGE=golang:${go_version#go}-bookworm@${GO_IMAGE_DIGEST:?}" \
  --tag "$image" .
