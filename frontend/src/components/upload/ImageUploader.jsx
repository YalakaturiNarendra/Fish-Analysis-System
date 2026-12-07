
import { useEffect, useState } from "react";
import { Upload, Image, X, CheckCircle } from "lucide-react";

function ImageUploader({ selectedFile, onImageSelect, onClear }) {
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  function handleFileChange(event) {
    const file = event.target.files[0];

    if (!file) return;

    setError("");

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setError("Please select JPG, JPEG, PNG or WEBP image.");
      event.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("Image size must be less than 10 MB.");
      event.target.value = "";
      return;
    }

    const imageUrl = URL.createObjectURL(file);

    setPreview(imageUrl);
    onImageSelect(file);

    event.target.value = "";
  }

  function handleClear() {
    setPreview(null);
    setError("");
    onClear();
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
      <div className="flex items-center gap-2 mb-5">
        <Image className="text-teal-700" size={22} />

        <h2 className="text-lg font-semibold text-gray-800">
          Upload Fish Image
        </h2>
      </div>

      {!preview ? (
        <label className="flex flex-col items-center justify-center border-2 border-dashed border-teal-300 rounded-xl p-10 cursor-pointer hover:bg-teal-50 transition">
          <Upload size={40} className="text-teal-600 mb-3" />

          <p className="font-medium text-gray-700">
            Click to upload fish image
          </p>

          <p className="text-sm text-gray-500 mt-2">
            JPG, JPEG, PNG, WEBP
          </p>

          <p className="text-xs text-gray-400 mt-1">
            Maximum size: 10 MB
          </p>

          <input
            type="file"
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>
      ) : (
        <div className="relative">
          <img
            src={preview}
            alt="Selected fish"
            className="w-full h-72 object-contain rounded-xl bg-gray-50"
          />

          <button
            type="button"
            onClick={handleClear}
            className="absolute top-3 right-3 bg-red-500 text-white p-2 rounded-full hover:bg-red-600"
            aria-label="Remove image"
          >
            <X size={18} />
          </button>

          <div className="mt-4 flex items-center gap-2 text-green-700">
            <CheckCircle size={18} />

            <span className="text-sm font-medium">
              Image selected successfully
            </span>
          </div>

          {selectedFile && (
            <p className="mt-2 text-sm text-gray-600">
              {selectedFile.name}
            </p>
          )}
        </div>
      )}

      {error && (
        <p className="text-red-600 text-sm mt-4">
          {error}
        </p>
      )}
    </div>
  );
}

export default ImageUploader;
