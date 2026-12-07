
const API_BASE_URL = "http://localhost:8000";

// Check browser speech support
export function isSpeechSupported() {
  return (
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    "SpeechSynthesisUtterance" in window
  );
}

// Get available browser voices
export function getAvailableVoices() {
  if (!isSpeechSupported()) return [];

  return window.speechSynthesis.getVoices();
}

// Find English voice
export function getVoice(language = "en") {
  const voices = getAvailableVoices();

  if (language === "te") return null;

  return (
    voices.find(v => v.lang.toLowerCase() === "en-in") ||
    voices.find(v => v.lang.toLowerCase().startsWith("en"))
  );
}

// English speech
export function speakText(text, language = "en") {
  if (!isSpeechSupported() || !text?.trim()) return false;

  if (language === "te") {
    return false;
  }

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);

  utterance.lang = "en-IN";

  const selectedVoice = getVoice("en");

  if (selectedVoice) {
    utterance.voice = selectedVoice;
  }

  utterance.rate = 0.95;
  utterance.pitch = 1;
  utterance.volume = 1;

  window.speechSynthesis.speak(utterance);

  return true;
}

// Telugu speech using local Piper backend
export async function speakTelugu(text) {
  if (!text?.trim()) {
    throw new Error("No text available for Telugu speech.");
  }

  window.speechSynthesis.cancel();

  const formData = new FormData();
  formData.append("text", text);

  const response = await fetch(
    `${API_BASE_URL}/api/voice/telugu`,
    {
      method: "POST",
      body: formData
    }
  );

  if (!response.ok) {
    throw new Error("Telugu speech generation failed.");
  }

  const audioBlob = await response.blob();

  const audioUrl = URL.createObjectURL(audioBlob);
  const audio = new Audio(audioUrl);

  audio.onended = () => URL.revokeObjectURL(audioUrl);
  audio.onerror = () => URL.revokeObjectURL(audioUrl);

  await audio.play();

  return audio;
}

// Stop browser and Telugu speech
export function stopSpeaking() {
  if (isSpeechSupported()) {
    window.speechSynthesis.cancel();
  }
}
