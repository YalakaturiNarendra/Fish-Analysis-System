
import { useState, useEffect, useRef } from "react";
import { Volume2, Square, AlertCircle } from "lucide-react";

import {
  speakText,
  speakTelugu,
  stopSpeaking,
  isSpeechSupported
} from "../../services/voiceAssistant";

function VoiceControls({ text, language = "en" }) {
  const [speaking, setSpeaking] = useState(false);
  const [loading, setLoading] = useState(false);
  const [supported, setSupported] = useState(true);
  const [error, setError] = useState("");

  const audioRef = useRef(null);

  useEffect(() => {
    setSupported(isSpeechSupported());

    return () => {
      stopSpeaking();

      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  async function handleSpeak() {
    setError("");

    if (!text?.trim()) {
      setError("No analysis result is available to read.");
      return;
    }

    handleStop();

    try {
      if (language === "te") {
        setLoading(true);

        const audio = await speakTelugu(text);

        audioRef.current = audio;

        audio.onended = () => {
          setSpeaking(false);
          audioRef.current = null;
        };

        audio.onerror = () => {
          setSpeaking(false);
          setError("Unable to play Telugu audio.");
          audioRef.current = null;
        };

        setSpeaking(true);
      } else {
        if (!supported) {
          setError("Speech is not supported in this browser.");
          return;
        }

        const success = speakText(text, "en");

        if (success) {
          setSpeaking(true);
        } else {
          setError("Unable to start English voice assistance.");
        }
      }
    } catch (err) {
      console.error("Voice assistance error:", err);
      setError(err.message || "Voice assistance failed.");
    } finally {
      setLoading(false);
    }
  }

  function handleStop() {
    stopSpeaking();

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }

    setSpeaking(false);
    setLoading(false);
  }

  return (
    <div className="mt-4 flex flex-col gap-2">

      <div className="flex items-center gap-3">

        <button
          onClick={handleSpeak}
          disabled={loading || speaking}
          className="flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2 text-white hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Volume2 size={18} />

          {loading ? "Generating audio..." : "Listen"}
        </button>

        <button
          onClick={handleStop}
          disabled={!speaking && !loading}
          className="flex items-center gap-2 rounded-lg bg-gray-700 px-4 py-2 text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Square size={16} />
          Stop
        </button>

      </div>

      {speaking && (
        <p className="text-sm text-teal-700">
          Voice assistance is playing...
        </p>
      )}

      {error && (
        <p className="flex items-center gap-2 text-sm text-red-600">
          <AlertCircle size={16} />
          {error}
        </p>
      )}

    </div>
  );
}

export default VoiceControls;
