#!/usr/bin/env bash
BASE_URL="http://localhost:8080"
HEALTH_URL="http://localhost:4000/health"

post_msg() {
  echo
  curl -i -sS -X POST "${BASE_URL}/submit_job" \
    -H "Content-Type: application/json" \
    -d "$1"
  echo
}

echo
curl -i -sS -X GET "${HEALTH_URL}"
echo

sleep 1

#Toxic conversation (10s gap)
post_msg '{
  "from-user": "sandore",
  "to-user": "xNinjax",
  "time-stamp": "2026-12-04T14:29:00.000Z",
  "message": "gg wp"
}'

post_msg '{
  "from-user": "xNinjax",
  "to-user": "sandore",
  "time-stamp": "2026-12-04T14:29:10.000Z",
  "message": "fucking dumbass off yourself"
}'

#Non-toxic conversation (70s gap)
post_msg '{
  "from-user": "sonic",
  "to-user": "knuckles",
  "time-stamp": "2026-12-03T12:29:00.000Z",
  "message": "gg wp"
}'

post_msg '{
  "from-user": "knuckles",
  "to-user": "sonic",
  "time-stamp": "2026-12-03T12:30:10.000Z",
  "message": "u 2"
}'

#Test watermarking (~2h 1m gap)
post_msg '{
  "from-user": "goku",
  "to-user": "vegeta",
  "time-stamp": "2026-12-03T12:29:00.000Z",
  "message": "gg wp"
}'

post_msg '{
  "from-user": "vegeta",
  "to-user": "goku",
  "time-stamp": "2026-12-03T14:30:10.000Z",
  "message": "dumbass"
}'