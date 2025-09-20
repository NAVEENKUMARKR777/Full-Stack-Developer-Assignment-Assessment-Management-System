#!/bin/bash

echo "Starting Assessment Management System..."
echo

echo "Installing backend dependencies..."
npm install
if [ $? -ne 0 ]; then
    echo "Failed to install backend dependencies"
    exit 1
fi

echo
echo "Installing frontend dependencies..."
cd client
npm install
if [ $? -ne 0 ]; then
    echo "Failed to install frontend dependencies"
    exit 1
fi
cd ..

echo
echo "Starting development servers..."
echo "Backend will run on http://localhost:3001"
echo "Frontend will run on http://localhost:3000"
echo

# Start backend in background
npm run server:dev &
BACKEND_PID=$!

# Wait a moment for backend to start
sleep 3

# Start frontend
cd client
npm start &
FRONTEND_PID=$!
cd ..

echo
echo "Both servers are starting..."
echo "Backend PID: $BACKEND_PID"
echo "Frontend PID: $FRONTEND_PID"
echo
echo "Press Ctrl+C to stop both servers"

# Wait for user to stop
wait
