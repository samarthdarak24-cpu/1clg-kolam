"""
Kolam AI Studio — FastAPI Backend
==================================
Single entry-point REST API that serves the centralized AI pipeline.

Endpoints:
  POST /api/v1/analyze   — Upload ONE image, get the Universal Kolam Object
  GET  /api/v1/health     — Health check
"""

import os, uuid, time
from datetime import datetime

from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from pipeline import run_pipeline

# ---------------------------------------------------------------------------
# APP
# ---------------------------------------------------------------------------

app = FastAPI(
    title="Kolam AI Studio — Backend API",
    version="2.0.0",
    description="Centralized AI orchestration pipeline for kolam/rangoli analysis.",
)

# CORS — allow the React dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:3001",
        "http://localhost:5173",
        "http://localhost:5174",
        "*",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------------------------
# ROUTES
# ---------------------------------------------------------------------------

@app.get("/api/v1/health")
async def health():
    return {
        "status": "ok",
        "service": "kolam-ai-studio-backend",
        "version": "2.0.0",
        "timestamp": datetime.utcnow().isoformat(),
    }


@app.post("/api/v1/analyze")
async def analyze(image: UploadFile = File(...)):
    """
    Upload ONE image → receive the complete Universal Kolam Object.
    All frontend workspaces consume this single response.
    """
    # Validate file type
    if not image.content_type or not image.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image (JPEG, PNG, etc.)")

    # Read bytes
    contents = await image.read()
    if len(contents) < 100:
        raise HTTPException(status_code=400, detail="Image file is too small or empty")
    if len(contents) > 20 * 1024 * 1024:  # 20 MB limit
        raise HTTPException(status_code=400, detail="Image exceeds 20 MB limit")

    # Run the centralized AI pipeline
    start = time.time()
    result = run_pipeline(contents)
    elapsed = round(time.time() - start, 3)

    if not result.get("success"):
        raise HTTPException(
            status_code=500,
            detail=result.get("error", "Pipeline failed"),
        )

    # Attach metadata
    result["id"] = f"kolam-{uuid.uuid4().hex[:12]}"
    result["name"] = image.filename or "Uploaded Pattern"
    result["processingTime"] = f"{elapsed}s"
    result["timestamp"] = datetime.utcnow().isoformat()

    return JSONResponse(content=result)


# ---------------------------------------------------------------------------
# ENTRY POINT
# ---------------------------------------------------------------------------

if __name__ == "__main__":
    import uvicorn
    port = int(os.environ.get("PORT", 8000))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)
