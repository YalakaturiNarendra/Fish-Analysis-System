
from pathlib import Path
from piper import PiperVoice
import io
import wave

BASE_DIR = Path(__file__).resolve().parent.parent

MODEL_PATH = (
    BASE_DIR
    / "models"
    / "voices"
    / "te_IN-padmavathi-medium.onnx"
)

_voice = None


def get_telugu_voice():
    global _voice

    if _voice is None:
        if not MODEL_PATH.exists():
            raise FileNotFoundError(
                f"Telugu voice model not found: {MODEL_PATH}"
            )

        _voice = PiperVoice.load(str(MODEL_PATH))

    return _voice


def generate_telugu_audio(text: str) -> bytes:
    if not text or not text.strip():
        raise ValueError("Text cannot be empty.")

    voice = get_telugu_voice()

    audio_buffer = io.BytesIO()

    with wave.open(audio_buffer, "wb") as wav_file:
        voice.synthesize_wav(text, wav_file)

    return audio_buffer.getvalue()
