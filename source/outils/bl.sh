#!/usr/bin/env bash
# Python avec le module Blender (créé par : uv venv --python 3.11 .venv && uv pip install bpy==4.5.*)
D="$(cd "$(dirname "$0")/.." && pwd)"; P="$D/.venv/bin/python"
exec "$P" "$@"
