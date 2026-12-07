from PIL import Image
from disease_detection.predictor import FishDiseasePredictor
import sys

# Check image path
if len(sys.argv) < 2:
    print("Usage: python test_disease_prediction.py <image_path>")
    sys.exit(1)

image_path = sys.argv[1]

try:
    # Load input image
    image = Image.open(image_path)

    print("\nImage loaded successfully!")
    print("Image size:", image.size)

    # Initialize predictor
    predictor = FishDiseasePredictor()

    # Generate prediction
    result = predictor.predict(image)

    print("\n========== DISEASE ANALYSIS ==========")

    print("Predicted Category:", result["disease"])
    print("Model Score:", result["confidence"], "%")

    print("\nAll Class Scores:")

    for disease, score in result["all_predictions"].items():
        print(f"{disease}: {score}%")

    print("======================================")

except Exception as e:
    print("Prediction failed:", str(e))