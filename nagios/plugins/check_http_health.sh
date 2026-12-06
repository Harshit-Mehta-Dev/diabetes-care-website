#!/bin/bash
# Nagios Custom Plugin: HTTP Endpoint Health & Response Check
# Usage: ./check_http_health.sh <host> <port>

HOST="${1:-localhost}"
PORT="${2:-1012}"

HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "http://${HOST}:${PORT}/")

if [ "$HTTP_CODE" -eq 200 ]; then
    echo "OK - HTTP endpoint http://${HOST}:${PORT}/ returned 200 OK."
    exit 0
elif [ "$HTTP_CODE" -ge 300 ] && [ "$HTTP_CODE" -lt 400 ]; then
    echo "WARNING - HTTP endpoint returned redirect status: ${HTTP_CODE}."
    exit 1
else
    echo "CRITICAL - HTTP endpoint http://${HOST}:${PORT}/ unreachable or returned ${HTTP_CODE}."
    exit 2
fi
