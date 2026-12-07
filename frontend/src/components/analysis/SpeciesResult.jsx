import { Fish, CheckCircle2, AlertCircle } from "lucide-react";
import VoiceControls from "./VoiceControls";

const translations = {
  en: {
    detection: "Fish Detection",
    unknown: "Unknown fish",
    scientificUnavailable: "Scientific name unavailable",
    confidence: "Model confidence indicator",
    alternatives: "Alternative predictions",
    noSpecies: "No fish species identified",
    noSpeciesDescription:
      "No fish species were returned for this image. Try a clear image showing the complete fish.",
    title: "Species Identification",
    detections: "fish detection(s) returned",
    location: "Fish location",
    disclaimer:
      "Predictions are model estimates and should not be treated as guaranteed species identification."
  },
  te: {
    detection: "చేప గుర్తింపు",
    unknown: "తెలియని చేప",
    scientificUnavailable: "శాస్త్రీయ నామం అందుబాటులో లేదు",
    confidence: "మోడల్ అంచనా స్కోరు",
    alternatives: "ప్రత్యామ్నాయ అంచనాలు",
    noSpecies: "చేప జాతిని గుర్తించలేకపోయాము",
    noSpeciesDescription:
      "ఈ చిత్రంలో చేప జాతిని గుర్తించలేకపోయాము. పూర్తి చేప స్పష్టంగా కనిపించే చిత్రాన్ని ప్రయత్నించండి.",
    title: "చేప జాతి గుర్తింపు",
    detections: "చేప గుర్తింపులు లభించాయి",
    location: "చేప స్థానం",
    disclaimer:
      "ఈ ఫలితాలు మోడల్ అంచనాలు మాత్రమే. వీటిని ఖచ్చితమైన జాతి గుర్తింపుగా పరిగణించకూడదు."
  }
};

function SpeciesCard({ detection, index, language }) {
  const species = detection.species;
  const t = translations[language] || translations.en;

  if (!species) {
    return (
      <div className="rounded-xl border border-yellow-300 bg-yellow-50 p-4">
        {t.unknown}
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">

      <div className="mb-4 flex items-center gap-2">
        <Fish className="text-blue-600" size={24} />
        <h3 className="text-lg font-semibold">
          {t.detection} {index + 1}
        </h3>
      </div>

      {species.image_url && (
        <img
          src={species.image_url}
          alt={species.common_name || t.unknown}
          className="mb-4 h-48 w-full rounded-xl object-cover"
        />
      )}

      {/* Fish name always remains English */}
      <h2 className="text-2xl font-bold text-gray-900">
        {species.common_name || t.unknown}
      </h2>

      {/* Scientific name always remains unchanged */}
      <p className="mt-1 italic text-gray-500">
        {species.scientific_name || t.scientificUnavailable}
      </p>

      <div className="mt-5">
        <div className="mb-2 flex items-center justify-between">
          <span className="font-medium text-gray-700">
            {t.confidence}
          </span>

          <span className="font-bold text-blue-700">
            {species.confidence}%
          </span>
        </div>

        <div className="h-3 w-full overflow-hidden rounded-full bg-gray-200">
          <div
            className="h-full rounded-full bg-blue-600"
            style={{
              width: `${Math.max(
                0,
                Math.min(100, Number(species.confidence) || 0)
              )}%`
            }}
          />
        </div>
      </div>

      {detection.alternatives?.length > 0 && (
        <div className="mt-5 border-t pt-4">
          <h4 className="mb-3 font-semibold text-gray-800">
            {t.alternatives}
          </h4>

          <div className="space-y-2">
            {detection.alternatives.map((alternative, alternativeIndex) => (
              <div
                key={`${alternative.scientific_name}-${alternativeIndex}`}
                className="flex items-center justify-between rounded-lg bg-gray-50 p-3"
              >
                <div>
                  <p className="font-medium">
                    {alternative.common_name || t.unknown}
                  </p>

                  <p className="text-sm italic text-gray-500">
                    {alternative.scientific_name || t.scientificUnavailable}
                  </p>
                </div>

                <span className="font-semibold text-gray-700">
                  {alternative.confidence}%
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {detection.bounding_box && (
        <p className="mt-4 text-xs text-gray-500">
          {t.location}: {detection.bounding_box.join(", ")}
        </p>
      )}
    </div>
  );
}

export default function SpeciesResult({ result, language = "en" }) {
  if (!result) return null;

  const isTelugu = language === "te";
  const t = translations[isTelugu ? "te" : "en"];

  if (!result.species_detected || !result.detections?.length) {
    return (
      <div className="mt-6 rounded-xl border border-yellow-200 bg-yellow-50 p-5">
        <div className="flex items-center gap-2 font-semibold text-yellow-800">
          <AlertCircle size={20} />
          {t.noSpecies}
        </div>

        <p className="mt-2 text-sm text-yellow-700">
          {t.noSpeciesDescription}
        </p>
      </div>
    );
  }

  const firstSpecies = result.detections[0]?.species;

  // Fish names and scientific names intentionally remain English
  const voiceText = isTelugu
    ? `చేప జాతి గుర్తింపు పూర్తయింది. గుర్తించిన చేప పేరు ${firstSpecies?.common_name || "Unknown"}. శాస్త్రీయ నామం ${firstSpecies?.scientific_name || "Not available"}. మోడల్ అంచనా స్కోరు ${firstSpecies?.confidence ?? "Unknown"} శాతం. ఇది మోడల్ అంచనా మాత్రమే.`
    : `Fish species identification completed. The identified fish is ${firstSpecies?.common_name || "unknown"}. Scientific name: ${firstSpecies?.scientific_name || "not available"}. Model confidence indicator: ${firstSpecies?.confidence ?? "unknown"} percent. This is a model estimate only.`;

  return (
    <section className="mt-8 space-y-5">

      <div className="flex items-center gap-2">
        <CheckCircle2 className="text-green-600" size={24} />

        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            {t.title}
          </h2>

          <p className="text-sm text-gray-500">
            {result.detection_count} {t.detections}
          </p>
        </div>
      </div>

      <VoiceControls
        text={voiceText}
        language={language}
      />

      <div className="grid gap-5 md:grid-cols-2">
        {result.detections.map((detection, index) => (
          <SpeciesCard
            key={index}
            detection={detection}
            index={index}
            language={language}
          />
        ))}
      </div>

      <p className="text-xs text-gray-500">
        {t.disclaimer}
      </p>

    </section>
  );
}