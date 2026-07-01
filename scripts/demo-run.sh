#!/bin/bash

# Demo script for "Hello World" strict BPMN run
# This script demonstrates the end-to-end flow:
# 1. POST run with hello-strict.prompt.xml
# 2. Poll status until completed
# 3. Download artifact to out/hello-strict.bpmn

set -e

API_BASE_URL=${API_BASE_URL:-"http://localhost:8080"}
PROMPT_FILE=${PROMPT_FILE:-"samples/hello-strict.prompt.xml"}
OUTPUT_DIR=${OUTPUT_DIR:-"out"}
OUTPUT_FILE=${OUTPUT_FILE:-"hello-strict.bpmn"}

echo "🚀 Starting Hello World BPMN run demo..."

# Check if API is running
echo "📡 Checking API health..."
if ! curl -s -f "$API_BASE_URL/health" > /dev/null; then
    echo "❌ API is not running at $API_BASE_URL"
    echo "   Please start the services with: pnpm docker:up && pnpm dev"
    exit 1
fi

# Check if prompt file exists
if [ ! -f "$PROMPT_FILE" ]; then
    echo "❌ Prompt file not found: $PROMPT_FILE"
    exit 1
fi

# Create output directory
mkdir -p "$OUTPUT_DIR"

# Read prompt XML
PROMPT_XML=$(cat "$PROMPT_FILE" | sed 's/"/\\"/g' | tr -d '\n')

echo "📝 Submitting run with prompt from $PROMPT_FILE..."

# Submit run
RESPONSE=$(curl -s -X POST "$API_BASE_URL/v1/runs" \
  -H 'Content-Type: application/json' \
  -d "{
    \"projectId\": \"dev-project\",
    \"targetTool\": \"BPMN\",
    \"mode\": \"strict\",
    \"promptXml\": \"$PROMPT_XML\",
    \"llmProfile\": \"default-bpmn\"
  }")

# Extract run ID
RUN_ID=$(echo "$RESPONSE" | jq -r '.runId // .id // empty')

if [ -z "$RUN_ID" ] || [ "$RUN_ID" = "null" ]; then
    echo "❌ Failed to submit run. Response:"
    echo "$RESPONSE"
    exit 1
fi

echo "✅ Run submitted successfully. Run ID: $RUN_ID"

# Poll status
echo "⏳ Polling run status..."
MAX_ATTEMPTS=30
ATTEMPT=0

while [ $ATTEMPT -lt $MAX_ATTEMPTS ]; do
    STATUS_RESPONSE=$(curl -s "$API_BASE_URL/v1/runs/$RUN_ID")
    STATUS=$(echo "$STATUS_RESPONSE" | jq -r '.status // empty')
    
    if [ -z "$STATUS" ]; then
        echo "❌ Failed to get run status. Response:"
        echo "$STATUS_RESPONSE"
        exit 1
    fi
    
    echo "   Status: $STATUS (attempt $((ATTEMPT + 1))/$MAX_ATTEMPTS)"
    
    case "$STATUS" in
        "completed")
            echo "✅ Run completed successfully!"
            break
            ;;
        "failed")
            echo "❌ Run failed. Response:"
            echo "$STATUS_RESPONSE"
            exit 1
            ;;
        "pending"|"running")
            sleep 2
            ATTEMPT=$((ATTEMPT + 1))
            ;;
        *)
            echo "❌ Unknown status: $STATUS"
            exit 1
            ;;
    esac
done

if [ $ATTEMPT -eq $MAX_ATTEMPTS ]; then
    echo "❌ Run timed out after $MAX_ATTEMPTS attempts"
    exit 1
fi

# Get artifact URL
ARTIFACT_URL=$(echo "$STATUS_RESPONSE" | jq -r '.output.fileUrl // .output.artifactUrl // empty')

if [ -z "$ARTIFACT_URL" ] || [ "$ARTIFACT_URL" = "null" ]; then
    echo "❌ No artifact URL found in response:"
    echo "$STATUS_RESPONSE"
    exit 1
fi

echo "📥 Downloading artifact from: $ARTIFACT_URL"

# Download artifact
if curl -s -L "$ARTIFACT_URL" -o "$OUTPUT_DIR/$OUTPUT_FILE"; then
    echo "✅ Artifact downloaded successfully to: $OUTPUT_DIR/$OUTPUT_FILE"
    
    # Show file info
    if [ -f "$OUTPUT_DIR/$OUTPUT_FILE" ]; then
        FILE_SIZE=$(wc -c < "$OUTPUT_DIR/$OUTPUT_FILE")
        echo "   File size: $FILE_SIZE bytes"
        
        # Show first few lines
        echo "   First few lines:"
        head -5 "$OUTPUT_DIR/$OUTPUT_FILE" | sed 's/^/     /'
    fi
else
    echo "❌ Failed to download artifact"
    exit 1
fi

echo "🎉 Demo completed successfully!"
echo "   Run ID: $RUN_ID"
echo "   Output: $OUTPUT_DIR/$OUTPUT_FILE"
