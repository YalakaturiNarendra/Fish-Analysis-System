
import json
import numpy as np
import tensorflow as tf

from pathlib import Path
from PIL import Image


# Project paths
BASE_DIR = Path(__file__).resolve().parent.parent

MODEL_PATH = BASE_DIR / "models" / "fish_disease_mobilenetv2.keras"
CLASS_PATH = BASE_DIR / "models" / "fish_disease_classes.json"


class FishDiseasePredictor:

    def __init__(self):
        print("Loading fish disease detection model...")

        self.model = tf.keras.models.load_model(MODEL_PATH)

        with open(CLASS_PATH, "r") as file:
            self.class_names = json.load(file)

        print("Fish disease model loaded successfully!")

    def preprocess_image(self, image):
        """
        Convert image into the format expected by MobileNetV2.
        """

        image = image.convert("RGB")
        image = image.resize((224, 224))

        image_array = np.array(image, dtype=np.float32)

        # Add batch dimension
        image_array = np.expand_dims(image_array, axis=0)

        # Model already contains a Rescaling layer.
        # Do not normalize the image again.

        return image_array

    def predict(self, image):
        """
        Predict the fish disease category.
        """

        processed_image = self.preprocess_image(image)

        predictions = self.model.predict(
            processed_image,
            verbose=0
        )[0]

        predicted_index = int(np.argmax(predictions))

        predicted_class = self.class_names[predicted_index]

        confidence = float(predictions[predicted_index]) * 100

        return {
            "disease": predicted_class,
            "confidence": round(confidence, 2),
            "all_predictions": {
                class_name: round(float(score) * 100, 2)
                for class_name, score in zip(
                    self.class_names,
                    predictions
                )
            }
        }
