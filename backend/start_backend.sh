#!/bin/bash

# ──────────────────────────────────────────────────────────────────────────────
# NeuroKinetic Backend Startup Script
# ──────────────────────────────────────────────────────────────────────────────

PORT=8052
HOST="0.0.0.0" # Bind to all interfaces (required for physical device access)

echo "🚀 Starting Clinical Backend..."

# 1. Kill any existing process on port 8000
EXISTING_PID=$(lsof -t -i :$PORT)
if [ ! -z "$EXISTING_PID" ]; then
    echo "⚠️  Port $PORT is already in use by PID $EXISTING_PID. Killing it..."
    kill -9 $EXISTING_PID
    sleep 1
fi

# 2. Activate virtual environment if it exists
if [ -d "venv" ]; then
    echo "📦 Activating Python virtual environment..."
    source venv/bin/activate
fi

# 3. Get Mac Hostname and IP for user reference
HOSTNAME=$(hostname)
LOCAL_IP=$(ipconfig getifaddr en0 || ipconfig getifaddr en1)

echo "----------------------------------------------------------------"
echo "✅ Backend Configuration:"
echo "   - Host      : $HOST"
echo "   - Port      : $PORT"
echo "   - Hostname  : $HOSTNAME (Use this in the app!)"
echo "   - Local IP  : $LOCAL_IP"
echo "   - Docs      : http://localhost:$PORT/docs"
echo "----------------------------------------------------------------"

# 4. Start the server with Self-Healing Restart Loop
echo "🛡️  Starting with Auto-Restart protection..."
until python3 main.py; do
    echo "❌ [ERROR] Backend crashed with exit code $?. Respawning in 3s..." >&2
    sleep 3
done
