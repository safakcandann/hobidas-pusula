#!/bin/sh
# Linux staging runner. No git push, publish, or deployment.
set -eu
cd "$(dirname "$0")/.."
: "${HP_CONDITIONS_TARGET:?Set an absolute staging path}"
case "$HP_CONDITIONS_TARGET" in /*/conditions10.json) ;; *) exit 64 ;; esac
export HP_REQUIRE_MARINE=1
exec flock -n "$HP_CONDITIONS_TARGET.lock" timeout 25m "${HP_PYTHON:-python3}" backend/conditions.py
