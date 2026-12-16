#!/bin/bash
set -eu

if [ "$#" -ne 1 ]; then
  printf 'Usage: %s <training-directory>\n' "$0" >&2
  exit 1
fi

project_dir=$(CDPATH='' cd -- "$(dirname -- "$0")/.." && pwd -P)
materials_dir=$(CDPATH='' cd -- "$1" && pwd -P)
port=${PORT:-8182}

exec docker run --rm --init \
  --user "$(id -u):$(id -g)" \
  --env HOME=/tmp \
  --env TRAINING_DIR=/materials \
  --publish "127.0.0.1:$port:$port" \
  --mount "type=bind,src=$project_dir,dst=/workspace" \
  --mount "type=bind,src=$materials_dir,dst=/materials,readonly" \
  --workdir /workspace \
  --name="training-builder-server-${RANDOM}" \
  -it \
  node:24 sh -c "npm install && npm run dev -- --host 0.0.0.0 --port ${port}"
