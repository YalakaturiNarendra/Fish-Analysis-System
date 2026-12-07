import cv2
import numpy as np


def calculate_blur_score(image):
    """
    Calculate image sharpness using Laplacian variance.
    Higher score generally indicates a sharper image.
    """

    gray_image = cv2.cvtColor(
        image,
        cv2.COLOR_BGR2GRAY
    )

    laplacian = cv2.Laplacian(
        gray_image,
        cv2.CV_64F
    )

    return float(laplacian.var())


def process_image(image_bytes: bytes):

    # Step 1: Convert uploaded bytes into NumPy array
    image_array = np.frombuffer(
        image_bytes,
        dtype=np.uint8
    )

    # Step 2: Decode image using OpenCV
    image = cv2.imdecode(
        image_array,
        cv2.IMREAD_COLOR
    )

    if image is None:
        raise ValueError("Invalid or unsupported image")

    # Step 3: Get image dimensions
    height, width, channels = image.shape

    # Step 4: Calculate blur score
    blur_score = calculate_blur_score(image)

    quality_warning = None

    if blur_score < 50:
        quality_warning = (
            "Image may be blurry. "
            "Consider capturing a clearer image."
        )

    # Step 5: Convert BGR into RGB
    rgb_image = cv2.cvtColor(
        image,
        cv2.COLOR_BGR2RGB
    )

    # Step 6: Resize image
    resized_image = cv2.resize(
        rgb_image,
        (224, 224)
    )

    # Step 7: Normalize pixel values
    normalized_image = resized_image.astype(
        np.float32
    ) / 255.0

    # Step 8: Return JSON-serializable information
    return {
        "original_width": width,
        "original_height": height,
        "channels": channels,
        "blur_score": blur_score,
        "quality_warning": quality_warning,
        "processed_shape": list(normalized_image.shape),
        "pixel_min": float(normalized_image.min()),
        "pixel_max": float(normalized_image.max())
    }
