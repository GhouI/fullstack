#!/bin/bash

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}🚀 Starting Fullstack Development Server${NC}"
echo ""

# Cleanup function
cleanup() {
    echo ""
    echo -e "${YELLOW}⏹️  Shutting down...${NC}"
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
    exit 0
}

trap cleanup SIGINT SIGTERM

# Get the directory where the script is located
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"

# Start Backend (Flask)
echo -e "${GREEN}📦 Starting Backend (Flask) on port 5000...${NC}"
cd "$SCRIPT_DIR/backend"

# Setup venv if needed
if [ ! -d "venv" ]; then
    echo -e "${YELLOW}   Creating virtual environment...${NC}"
    python3 -m venv venv
fi

source venv/bin/activate
pip install -r requirements.txt -q 2>/dev/null

# Load .env and start Flask
export $(cat .env | xargs) 2>/dev/null
python -m flask run --host=0.0.0.0 --port=5000 &
BACKEND_PID=$!
cd "$SCRIPT_DIR"

# Give backend a moment to start
sleep 3

# Start Frontend (Next.js)
echo -e "${GREEN}⚛️  Starting Frontend (Next.js) on port 3000...${NC}"
cd "$SCRIPT_DIR/frontend"
npm install --silent 2>/dev/null
npm run dev &
FRONTEND_PID=$!
cd "$SCRIPT_DIR"

echo ""
echo -e "${BLUE}═══════════════════════════════════════════${NC}"
echo -e "${GREEN}✅ Services running:${NC}"
echo -e "   Frontend: ${YELLOW}http://localhost:3000${NC}"
echo -e "   Backend:  ${YELLOW}http://localhost:5000${NC}"
echo -e "   API:      ${YELLOW}http://localhost:5000/api/books${NC}"
echo -e "${BLUE}═══════════════════════════════════════════${NC}"
echo ""
echo -e "${YELLOW}Press Ctrl+C to stop all services${NC}"

# Wait for both processes
wait
