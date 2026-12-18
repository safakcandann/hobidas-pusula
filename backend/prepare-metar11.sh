#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
dest="${1:?Provide a new staging directory}/supabase/functions/hp-stations10"
mkdir -p "$(dirname "$dest")"
mkdir "$dest"
cp backend/stations.mjs "$dest/stations.mjs"
printf '%s\n' "import './stations.mjs';" > "$dest/index.ts"
