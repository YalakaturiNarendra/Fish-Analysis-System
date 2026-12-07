import logging
from io import BytesIO
from threading import Lock
from fastapi.responses import Response
from voice_assistance.tts_service import generate_telugu_audio

import httpx
from PIL import Image, UnidentifiedImageError
from fastapi import Form
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from starlette.concurrency import run_in_threadpool
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pathlib import Path

from fishial_service import (
    get_fishial_access_token,
    recognize_fish,
    format_species_response
)

from image_processing.processor import process_image
from disease_detection.predictor import FishDiseasePredictor


# --------------------------------------------------
# LOGGING CONFIGURATION
# --------------------------------------------------

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# --------------------------------------------------
# FRESHEYE API CONFIGURATION
# --------------------------------------------------

FRESHEYE_API_URL = "https://andreas777-fresheye.hf.space/predict"
FRESHEYE_MODEL_VERSION = "v2"

# --------------------------------------------------
# DISEASE MODEL MANAGEMENT
# --------------------------------------------------

_disease_predictor = None
_disease_predictor_lock = Lock()


def get_disease_predictor():
    """
    Load the disease detection model only once.
    Reuse the loaded model for future predictions.
    """

    global _disease_predictor

    if _disease_predictor is None:

        with _disease_predictor_lock:

            if _disease_predictor is None:

                logger.info("Loading fish disease detection model...")

                _disease_predictor = FishDiseasePredictor()

                logger.info("Fish disease model loaded successfully.")

    return _disease_predictor


def predict_disease_from_bytes(image_bytes: bytes):
    """
    Convert uploaded image bytes into a PIL image
    and generate disease predictions.
    """

    image = Image.open(BytesIO(image_bytes))
    image.load()

    predictor = get_disease_predictor()

    return predictor.predict(image)


# --------------------------------------------------
# FASTAPI APPLICATION
# --------------------------------------------------

app = FastAPI(
    title="Fish Analysis System",
    description="AI-Based Fish Disease Detection and Freshness Assessment",
    version="1.0.0"
)


# --------------------------------------------------
# CORS CONFIGURATION
# --------------------------------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --------------------------------------------------
# HOME AND HEALTH ENDPOINTS
# --------------------------------------------------

@app.get("/")
def home():

    frontend_index = Path(__file__).resolve().parent.parent / "frontend" / "dist" / "index.html"

    if frontend_index.exists():
        return FileResponse(frontend_index)

    return {
        "message": "Welcome to Fish Analysis System",
        "status": "Backend is running"
    }


@app.get("/health")
def health_check():

    return {
        "status": "healthy"
    }


@app.get("/api/test")
def test_connection():

    return {
        "message": "React and FastAPI communication successful!",
        "application": "Fish Analysis System"
    }


# --------------------------------------------------
# FISH SPECIES IDENTIFICATION - FISHIAL API
# --------------------------------------------------

@app.post("/api/species/identify")
async def identify_fish_species(file: UploadFile = File(...)):

    # Step 1: Validate file extension

    allowed_extensions = {".jpg", ".jpeg", ".png", ".webp"}

    filename = file.filename or ""

    extension = (
        "." + filename.rsplit(".", 1)[-1].lower()
        if "." in filename else ""
    )

    if extension not in allowed_extensions:

        raise HTTPException(
            status_code=400,
            detail="Only JPG, JPEG, PNG and WEBP are supported."
        )

    # Step 2: Read image bytes

    image_bytes = await file.read()

    if not image_bytes:

        raise HTTPException(
            status_code=400,
            detail="Uploaded image is empty."
        )

    # Step 3: Validate image size

    if len(image_bytes) > 10 * 1024 * 1024:

        raise HTTPException(
            status_code=400,
            detail="Image size must not exceed 10 MB."
        )

    # Step 4: Validate image decoding

    try:

        process_image(image_bytes)

    except ValueError as error:

        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    # Step 5: Validate content type

    content_type = file.content_type or "application/octet-stream"

    if not (
        content_type.startswith("image/")
        or content_type == "application/octet-stream"
    ):

        raise HTTPException(
            status_code=400,
            detail="Invalid image content type."
        )

    # Step 6: Call Fishial recognition API

    try:

        result = await recognize_fish(
            image_bytes,
            content_type
        )

        formatted_result = format_species_response(result)

        return {
            "message": "Fish identification completed.",
            "filename": filename,
            **formatted_result
        }

    except RuntimeError as error:

        raise HTTPException(
            status_code=502,
            detail=str(error)
        )

    except httpx.RequestError:

        raise HTTPException(
            status_code=503,
            detail="Unable to connect to Fishial. Please try again."
        )


# --------------------------------------------------
# FISHIAL AUTHENTICATION TEST
# --------------------------------------------------

@app.get("/api/fishial/auth-test")
async def test_fishial_authentication():

    try:

        token = await get_fishial_access_token()

        return {
            "message": "Fishial authentication successful!",
            "authenticated": True,
            "token_type": "Bearer",
            "token_received": bool(token)
        }

    except RuntimeError as error:

        raise HTTPException(
            status_code=502,
            detail=str(error)
        )


# --------------------------------------------------
# IMAGE VALIDATION ENDPOINT
# --------------------------------------------------

@app.post("/api/images/validate")
async def validate_image(file: UploadFile = File(...)):

    allowed_extensions = {
        ".jpg", ".jpeg", ".png", ".webp"
    }

    filename = file.filename or ""

    extension = (
        "." + filename.rsplit(".", 1)[-1].lower()
        if "." in filename else ""
    )

    if extension not in allowed_extensions:

        raise HTTPException(
            status_code=400,
            detail="Only JPG, JPEG, PNG and WEBP are supported."
        )

    image_bytes = await file.read()

    if len(image_bytes) == 0:

        raise HTTPException(
            status_code=400,
            detail="Uploaded file is empty."
        )

    if len(image_bytes) > 10 * 1024 * 1024:

        raise HTTPException(
            status_code=400,
            detail="Image size must not exceed 10 MB."
        )

    try:

        result = process_image(image_bytes)

        return {
            "message": "Image processed successfully",
            "filename": filename,
            "image_analysis": result
        }

    except HTTPException:
        raise

    except ValueError as error:

        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception:

        logger.exception("Unexpected error during image processing")

        raise HTTPException(
            status_code=500,
            detail="An unexpected error occurred during image processing."
        )


# --------------------------------------------------
# FISH DISEASE DETECTION - MOBILENETV2
# --------------------------------------------------

@app.post("/api/disease/detect")
async def detect_fish_disease(file: UploadFile = File(...)):

    # Step 1: Validate file extension

    allowed_extensions = {".jpg", ".jpeg", ".png", ".webp"}

    filename = file.filename or ""

    extension = (
        "." + filename.rsplit(".", 1)[-1].lower()
        if "." in filename else ""
    )

    if extension not in allowed_extensions:

        raise HTTPException(
            status_code=400,
            detail="Only JPG, JPEG, PNG and WEBP are supported."
        )

    # Step 2: Read uploaded image

    image_bytes = await file.read()

    if not image_bytes:

        raise HTTPException(
            status_code=400,
            detail="Uploaded image is empty."
        )

    # Step 3: Validate image size

    if len(image_bytes) > 10 * 1024 * 1024:

        raise HTTPException(
            status_code=400,
            detail="Image size must not exceed 10 MB."
        )

    # Step 4: Validate content type

    content_type = file.content_type or ""

    if not content_type.startswith("image/"):

        raise HTTPException(
            status_code=400,
            detail="Invalid image content type."
        )

    # Step 5: Validate image decoding

    try:

        process_image(image_bytes)

    except ValueError as error:

        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    # Step 6: Generate disease prediction

    try:

        result = await run_in_threadpool(
            predict_disease_from_bytes,
            image_bytes
        )

        return {
            "message": "Fish disease analysis completed.",
            "filename": filename,
            "prediction_type": "Visual classification",
            **result
        }

    except (UnidentifiedImageError, OSError):

        raise HTTPException(
            status_code=400,
            detail="Unable to decode the uploaded image."
        )

    except Exception:

        logger.exception("Disease prediction failed")

        raise HTTPException(
            status_code=500,
            detail="An error occurred during disease prediction."
        )
    
    
# --------------------------------------------------
# FISH FRESHNESS ASSESSMENT - FRESHEYE API
# --------------------------------------------------

@app.post("/api/freshness/analyze")
async def analyze_fish_freshness(file: UploadFile = File(...)):

    # Step 1: Validate file extension

    allowed_extensions = {".jpg", ".jpeg", ".png", ".webp"}

    filename = file.filename or ""

    extension = (
        "." + filename.rsplit(".", 1)[-1].lower()
        if "." in filename else ""
    )

    if extension not in allowed_extensions:
        raise HTTPException(
            status_code=400,
            detail="Only JPG, JPEG, PNG and WEBP are supported."
        )

    # Step 2: Read image

    image_bytes = await file.read()

    if not image_bytes:
        raise HTTPException(
            status_code=400,
            detail="Uploaded image is empty."
        )

    # Step 3: Validate image size

    if len(image_bytes) > 10 * 1024 * 1024:
        raise HTTPException(
            status_code=400,
            detail="Image size must not exceed 10 MB."
        )

    # Step 4: Validate image content

    try:
        process_image(image_bytes)

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    # Step 5: Send image to FreshEye API

    content_type = file.content_type or "application/octet-stream"

    try:

        async with httpx.AsyncClient(timeout=60.0) as client:

            response = await client.post(
                FRESHEYE_API_URL,
                params={
                    "model_version": FRESHEYE_MODEL_VERSION
                },
                files={
                    "file": (
                        filename,
                        image_bytes,
                        content_type
                    )
                }
            )

            response.raise_for_status()

            freshness_result = response.json()

            return {
                "message": "Fish freshness analysis completed.",
                "filename": filename,
                **freshness_result
            }

    except httpx.HTTPStatusError as error:

        logger.error(
            "FreshEye API returned status %s: %s",
            error.response.status_code,
            error.response.text
        )

        raise HTTPException(
            status_code=502,
            detail="FreshEye service returned an unsuccessful response."
        )

    except httpx.RequestError:

        logger.exception("Unable to connect to FreshEye API")

        raise HTTPException(
            status_code=503,
            detail="Unable to connect to FreshEye. Please try again."
        )

    except ValueError:

        logger.exception("Invalid JSON response from FreshEye")

        raise HTTPException(
            status_code=502,
            detail="FreshEye returned an invalid response."
        )
        
@app.post("/api/voice/telugu")
async def generate_telugu_voice(text: str = Form(...)):

    try:
        audio_bytes = await run_in_threadpool(
            generate_telugu_audio,
            text
        )

        return Response(
            content=audio_bytes,
            media_type="audio/wav",
            headers={
                "Content-Disposition": "inline; filename=telugu_voice.wav"
            }
        )

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    except Exception as e:
        logging.exception("Telugu voice generation failed")

        raise HTTPException(
            status_code=500,
            detail="Unable to generate Telugu speech."
        )

# --------------------------------------------------
# REACT FRONTEND SERVING
# --------------------------------------------------

FRONTEND_DIST = Path(__file__).resolve().parent.parent / "frontend" / "dist"

if FRONTEND_DIST.exists():

    app.mount(
        "/assets",
        StaticFiles(directory=FRONTEND_DIST / "assets"),
        name="frontend-assets"
    )

    @app.get("/{full_path:path}")
    async def serve_react_app(full_path: str):

        if full_path == "health" or full_path.startswith("api/"):
            raise HTTPException(
                status_code=404,
                detail="Endpoint not found"
            )

        return FileResponse(FRONTEND_DIST / "index.html")