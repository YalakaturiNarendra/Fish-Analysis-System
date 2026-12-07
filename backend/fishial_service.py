
import os
import httpx

from pathlib import Path
from dotenv import load_dotenv


# Get the directory containing this Python file.
BASE_DIR = Path(__file__).resolve().parent

# Explicitly locate backend/.env
ENV_FILE = BASE_DIR / ".env"

# Load environment variables.
load_dotenv(dotenv_path=ENV_FILE)

FISHIAL_BASE_URL = "https://api-recognition.fishial.ai"


async def get_fishial_access_token():

    # Read credentials from environment variables
    client_id = os.getenv("FISHIAL_API_KEY_ID")
    client_secret = os.getenv("FISHIAL_API_SECRET")

    # Check whether credentials are configured
    if not client_id or not client_secret:
        raise RuntimeError(
            "Fishial API credentials are not configured."
        )

    # Create an asynchronous HTTP client
    async with httpx.AsyncClient(timeout=20.0) as client:

        response = await client.post(
            f"{FISHIAL_BASE_URL}/v2/auth",
            json={
                "client_id": client_id,
                "client_secret": client_secret
            }
        )

        # Convert response into JSON
        try:
            data = response.json()
        except ValueError:
            raise RuntimeError(
                "Fishial returned an invalid response."
            )

        # Handle unsuccessful authentication
        if response.status_code != 200:
            print("Fishial HTTP Status:", response.status_code)
            print("Fishial Response:", data)

            message = data.get(
                "message",
                data.get("detail", "Fishial authentication failed.")
            )

            raise RuntimeError(message)

        # Extract access token
        access_token = data.get("access_token")

        if not access_token:
            raise RuntimeError(
                "Access token was not returned by Fishial."
            )

        return access_token


async def recognize_fish(image_bytes: bytes, content_type: str):

    # Step 1: Get access token
    token = await get_fishial_access_token()

    # Step 2: Prepare request headers
    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": content_type
    }

    # Step 3: Send raw image bytes to Fishial
    async with httpx.AsyncClient(timeout=60.0) as client:

        response = await client.post(
            f"{FISHIAL_BASE_URL}/v2/recognize",
            headers=headers,
            content=image_bytes
        )

        # Step 4: Read response
        try:
            data = response.json()
        except ValueError:
            raise RuntimeError(
                f"Fishial returned an unexpected response "
                f"(HTTP {response.status_code})."
            )

        # Step 5: Handle errors
        if response.status_code != 200:

            message = data.get(
                "message",
                data.get("error", "Fish recognition failed.")
            )

            raise RuntimeError(message)

        return data


def format_species_response(recognition_data: dict):

    definitions = recognition_data.get("definitions", {})
    objects = recognition_data.get("objects", [])

    detections = []

    for detected_object in objects:

        species_candidates = detected_object.get("species", [])

        formatted_candidates = []

        for candidate in species_candidates:

            species_id = candidate.get("id")
            certainty = candidate.get("certainty", 0)

            # Find species details using its ID
            definition = definitions.get(species_id, {})

            scientific_name = definition.get("scientificName")
            provider_common_name = definition.get("commonName")

            # Normalize a known Indian fish name for display
            display_name = provider_common_name

            if scientific_name == "Labeo rohita":
                display_name = "Rohu"

            formatted_candidates.append({
                "common_name": display_name,
                "provider_common_name": provider_common_name,
                "scientific_name": scientific_name,
                "confidence": round(float(certainty) * 100, 2),
                "image_url": definition.get("imageUrl")
            })

        # Highest-certainty candidate first
        formatted_candidates.sort(
            key=lambda item: item["confidence"],
            reverse=True
        )

        primary_species = (
            formatted_candidates[0]
            if formatted_candidates else None
        )

        alternatives = formatted_candidates[1:]

        detections.append({
            "species": primary_species,
            "alternatives": alternatives,
            "bounding_box": detected_object.get("bbox")
        })

    return {
        "species_detected": len(detections) > 0,
        "detection_count": len(detections),
        "detections": detections
    }
