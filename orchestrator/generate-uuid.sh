#!/bin/bash

# Generate UUID for WireMock mappings
echo "Generating UUID for WireMock mapping..."
echo ""

# Generate UUID using different methods
echo "Method 1 (uuidgen):"
if command -v uuidgen &> /dev/null; then
    uuidgen
else
    echo "uuidgen not available"
fi

echo ""
echo "Method 2 (Python):"
if command -v python3 &> /dev/null; then
    python3 -c "import uuid; print(uuid.uuid4())"
elif command -v python &> /dev/null; then
    python -c "import uuid; print(uuid.uuid4())"
else
    echo "Python not available"
fi

echo ""
echo "Method 3 (Online):"
echo "Visit: https://www.uuidgenerator.net/"
echo ""
echo "Copy any of the generated UUIDs and use it in your mapping file's 'id' field."
echo "Example:"
echo '  "id": "550e8400-e29b-41d4-a716-446655440000"'
