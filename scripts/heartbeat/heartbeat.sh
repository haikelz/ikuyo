#!/bin/sh
# Sends one heartbeat to the Ikuyo status endpoint. The user timer runs it every minute.
# Reads HEARTBEAT_URL and HEARTBEAT_TOKEN from ~/.config/ikuyo-heartbeat.env.
set -eu

: "${HEARTBEAT_URL:?set HEARTBEAT_URL}"
: "${HEARTBEAT_TOKEN:?set HEARTBEAT_TOKEN}"

# The header comes through stdin so the token never appears in the process list.
printf 'Authorization: Bearer %s\n' "$HEARTBEAT_TOKEN" |
  curl -fsS --max-time 10 -o /dev/null -X POST -H @- "$HEARTBEAT_URL"
