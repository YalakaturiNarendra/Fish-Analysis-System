
import { useEffect, useRef, useState } from "react";

import {
  Camera,
  CameraOff,
  RotateCcw,
  CheckCircle,
  AlertCircle
} from "lucide-react";

function WebcamCapture({ onImageCapture }) {

  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const [stream, setStream] = useState(null);
  const [error, setError] = useState("");
  const [isCameraOpen, setIsCameraOpen] = useState(false);

  // Attach the camera stream to the video element
  useEffect(() => {

    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }

  }, [stream]);

  // Stop the camera when the component is removed
  useEffect(() => {

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };

  }, [stream]);

  // Open webcam
  async function startCamera() {

    try {

      setError("");

      const mediaStream =
        await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: "user"
          },
          audio: false
        });

      setStream(mediaStream);
      setIsCameraOpen(true);

    } catch (err) {

      console.error(err);

      setError(
        "Unable to access camera. Please check camera permissions."
      );

    }

  }

  // Stop webcam
  function stopCamera() {

    if (stream) {

      stream.getTracks().forEach(track => {
        track.stop();
      });

    }

    setStream(null);
    setIsCameraOpen(false);

  }

  // Capture webcam image
  function captureImage() {

    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!video || !canvas || !video.videoWidth) {
      setError("Camera is not ready. Please try again.");
      return;
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext("2d");

    context.drawImage(
      video,
      0,
      0,
      canvas.width,
      canvas.height
    );

    canvas.toBlob((blob) => {

      if (!blob) {
        setError("Unable to capture image.");
        return;
      }

      const file = new File(
        [blob],
        `fish-capture-${Date.now()}.jpg`,
        {
          type: "image/jpeg"
        }
      );

      onImageCapture(file);

      stopCamera();

    }, "image/jpeg", 0.92);

  }

  return (

    <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">

      <div className="flex items-center gap-2 mb-5">

        <Camera className="text-teal-700" size={22} />

        <h2 className="text-lg font-semibold text-gray-800">
          Capture Using Webcam
        </h2>

      </div>

      {!isCameraOpen ? (

        <div className="bg-slate-50 rounded-xl p-10 text-center">

          <Camera
            size={45}
            className="mx-auto text-teal-600 mb-4"
          />

          <p className="text-gray-600 mb-5">
            Capture a live fish image using your webcam.
          </p>

          <button
            onClick={startCamera}
            className="bg-teal-700 text-white px-6 py-3 rounded-xl hover:bg-teal-800 transition"
          >
            Open Camera
          </button>

        </div>

      ) : (

        <div>

          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full rounded-xl bg-black"
          />

          <div className="flex flex-wrap gap-3 mt-5">

            <button
              onClick={captureImage}
              className="flex-1 bg-teal-700 text-white py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-teal-800"
            >
              <Camera size={19} />
              Capture Image
            </button>

            <button
              onClick={stopCamera}
              className="px-5 py-3 bg-red-50 text-red-600 rounded-xl flex items-center gap-2 hover:bg-red-100"
            >
              <CameraOff size={19} />
              Close
            </button>

          </div>

        </div>

      )}

      <canvas
        ref={canvasRef}
        className="hidden"
      />

      {error && (

        <div className="mt-4 flex items-start gap-2 text-red-600 text-sm">

          <AlertCircle size={18} />

          <p>{error}</p>

        </div>

      )}

    </div>

  );

}

export default WebcamCapture;
