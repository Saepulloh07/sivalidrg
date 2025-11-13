# app/main.py
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from app.routes.inference import router as infer_router
from app.database import engine
from app.models import Base
import logging
import time

# Setup logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Create FastAPI app
app = FastAPI(
    title="SIVALIDRG AI Inference Service",
    description="AI service untuk ekstraksi dan coding ICD-10/ICD-9-CM dari dokumen medis",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# ============= Middleware =============

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Request logging middleware
@app.middleware("http")
async def log_requests(request: Request, call_next):
    """
    Log all incoming requests and their processing time.
    """
    start_time = time.time()
    
    # Process request
    response = await call_next(request)
    
    # Calculate duration
    duration = time.time() - start_time
    
    # Log
    logger.info(
        f"{request.method} {request.url.path} "
        f"completed in {duration:.3f}s with status {response.status_code}"
    )
    
    # Add custom header
    response.headers["X-Process-Time"] = str(duration)
    
    return response

# ============= Exception Handlers =============

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """
    Global exception handler untuk menangkap error yang tidak tertangani.
    """
    logger.error(f"Unhandled exception: {exc}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={
            "detail": "Internal server error occurred",
            "type": type(exc).__name__
        }
    )

# ============= Startup/Shutdown Events =============

@app.on_event("startup")
async def startup_event():
    """
    Run on application startup.
    """
    logger.info("Starting SIVALIDRG AI Inference Service...")
    
    # Create database tables if not exist
    try:
        Base.metadata.create_all(bind=engine)
        logger.info("Database tables initialized")
    except Exception as e:
        logger.error(f"Failed to initialize database: {e}")
    
    # Verify Ollama connection
    try:
        from app.utils.ollama_client import OllamaClient
        client = OllamaClient()
        if client.health_check():
            logger.info("Ollama service is available")
        else:
            logger.warning("Ollama service is not responding")
    except Exception as e:
        logger.error(f"Failed to check Ollama: {e}")
    
    logger.info("Service started successfully on port 8000")

@app.on_event("shutdown")
async def shutdown_event():
    """
    Run on application shutdown.
    """
    logger.info("Shutting down SIVALIDRG AI Inference Service...")

# ============= Routes =============

# Include inference router
app.include_router(infer_router)

# Root endpoint
@app.get("/", tags=["health"])
def root():
    """
    Root endpoint untuk basic info.
    """
    return {
        "service": "SIVALIDRG AI Inference Service",
        "version": "1.0.0",
        "status": "running",
        "docs": "/docs"
    }

# Readiness probe
@app.get("/ready", tags=["health"])
def readiness():
    """
    Kubernetes readiness probe.
    """
    return {"status": "ready"}

# Liveness probe
@app.get("/live", tags=["health"])
def liveness():
    """
    Kubernetes liveness probe.
    """
    return {"status": "alive"}

# Info endpoint
@app.get("/info", tags=["health"])
def info():
    """
    Service information endpoint.
    """
    return {
        "service": "SIVALIDRG AI Inference Service",
        "version": "1.0.0",
        "description": "AI-powered medical coding service using Llama 3 8B",
        "features": [
            "Entity extraction from medical discharge summaries",
            "ICD-10 diagnosis coding",
            "ICD-9-CM procedure coding",
            "Semantic search with Sentence-BERT",
            "Evidence highlighting"
        ],
        "endpoints": {
            "inference": "/api/v1/infer",
            "health": "/api/v1/health",
            "docs": "/docs"
        }
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,  # Set to False in production
        log_level="info"
    )