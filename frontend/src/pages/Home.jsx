import { useState } from "react";
import VoiceControls from "../components/analysis/VoiceControls";

import {
  identifyFish,
  detectFishDisease,
  analyzeFishFreshness
} from "../services/api";

import {
  Fish,
  ShieldCheck,
  Activity,
  Sparkles,
  Bug,
  AlertCircle,
  Microscope
} from "lucide-react";

import Navbar from "../components/layout/Navbar";
import ImageUploader from "../components/upload/ImageUploader";
import WebcamCapture from "../components/upload/WebcamCapture";
import SpeciesResult from "../components/analysis/SpeciesResult";

function Home() {
  const [language, setLanguage] = useState("en");
  const [selectedFile, setSelectedFile] = useState(null);

  // Species identification
  const [speciesResult, setSpeciesResult] = useState(null);
  const [speciesLoading, setSpeciesLoading] = useState(false);

  // Disease detection
  const [diseaseResult, setDiseaseResult] = useState(null);
  const [diseaseLoading, setDiseaseLoading] = useState(false);

  // Freshness assessment
  const [freshnessResult, setFreshnessResult] = useState(null);
  const [freshnessLoading, setFreshnessLoading] = useState(false);

  // Error
  const [error, setError] = useState("");

  // --------------------------------------------------
  // SPECIES IDENTIFICATION
  // --------------------------------------------------

  async function handleIdentifyFish() {
    if (!selectedFile) {
      setError("Please select a fish image first.");
      return;
    }

    setSpeciesLoading(true);
    setError("");
    setSpeciesResult(null);

    try {
      const result = await identifyFish(selectedFile);
      setSpeciesResult(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setSpeciesLoading(false);
    }
  }

  // --------------------------------------------------
  // DISEASE DETECTION
  // --------------------------------------------------

  async function handleDetectDisease() {
    if (!selectedFile) {
      setError("Please select a fish image first.");
      return;
    }

    setDiseaseLoading(true);
    setError("");
    setDiseaseResult(null);

    try {
      const result = await detectFishDisease(selectedFile);
      setDiseaseResult(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setDiseaseLoading(false);
    }
  }

  // --------------------------------------------------
  // FRESHNESS ASSESSMENT
  // --------------------------------------------------

  async function handleAnalyzeFreshness() {
    if (!selectedFile) {
      setError("Please select a fish image first.");
      return;
    }

    setFreshnessLoading(true);
    setError("");
    setFreshnessResult(null);

    try {
      const result = await analyzeFishFreshness(selectedFile);
      setFreshnessResult(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setFreshnessLoading(false);
    }
  }

  // --------------------------------------------------
  // IMAGE SELECTION
  // --------------------------------------------------

  function handleImageSelect(file) {
    setSelectedFile(file);

    setSpeciesResult(null);
    setDiseaseResult(null);
    setFreshnessResult(null);

    setError("");
  }

  // --------------------------------------------------
  // CLEAR IMAGE
  // --------------------------------------------------

  function handleClearImage() {
    setSelectedFile(null);

    setSpeciesResult(null);
    setDiseaseResult(null);
    setFreshnessResult(null);

    setError("");
  }

  return (
    <div className="min-h-screen bg-slate-50">

      <Navbar
        language={language}
        onLanguageChange={setLanguage}
      />

      <main className="max-w-7xl mx-auto px-6 py-10">

        {/* HERO SECTION */}

        <section className="text-center mb-10">

          <div className="inline-flex items-center gap-2 bg-teal-50 text-teal-700 px-4 py-2 rounded-full text-sm mb-5">
            <Sparkles size={16} />
            AI Powered Fish Analysis
          </div>

          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight">
            Intelligent Fish
            <span className="text-teal-600">
              {" "}Analysis System
            </span>
          </h1>

          <p className="text-gray-500 max-w-2xl mx-auto mt-5 leading-7">
            Identify fish species, detect visible diseases,
            evaluate freshness and receive intelligent
            recommendations using Artificial Intelligence.
          </p>

        </section>

        {/* FEATURE CARDS */}

        <section className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">

          <FeatureCard
            icon={<Fish size={24} />}
            title="Species Identification"
            description="Identify fish species using AI."
          />

          <FeatureCard
            icon={<ShieldCheck size={24} />}
            title="Disease Detection"
            description="Analyze visible patterns associated with trained disease categories."
          />

          <FeatureCard
            icon={<Activity size={24} />}
            title="Freshness Assessment"
            description="Assess fish-eye freshness indicators using AI."
          />

        </section>

        {/* IMAGE INPUT */}

        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          <ImageUploader
            selectedFile={selectedFile}
            onImageSelect={handleImageSelect}
            onClear={handleClearImage}
          />

          <WebcamCapture
            onImageCapture={handleImageSelect}
          />

        </section>

        {/* ERROR MESSAGE */}

        {error && (
          <div className="mt-6 rounded-lg bg-red-100 border border-red-200 p-4 text-red-700 flex items-center gap-3">
            <AlertCircle size={20} />
            <span>{error}</span>
          </div>
        )}

        {/* THREE AI ANALYSIS MODULES */}

        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">

          {/* SPECIES IDENTIFICATION */}

          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">

            <div className="flex items-center gap-3">
              <div className="bg-blue-50 text-blue-600 p-3 rounded-xl">
                <Fish size={24} />
              </div>

              <div>
                <h2 className="text-xl font-semibold text-gray-800">
                  Species Identification
                </h2>

                <p className="text-gray-500 text-sm">
                  Powered by Fishial API
                </p>
              </div>
            </div>

            <p className="text-gray-500 text-sm mt-4">
              Identify the fish species from your uploaded image.
            </p>

            <button
              onClick={handleIdentifyFish}
              disabled={!selectedFile || speciesLoading}
              className="mt-5 w-full rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {speciesLoading ? "Identifying Fish..." : "Identify Fish"}
            </button>

            <div className="mt-5">
              <SpeciesResult result={speciesResult} language={language}/>
            </div>

          </div>

          {/* DISEASE DETECTION */}

          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">

            <div className="flex items-center gap-3">
              <div className="bg-teal-50 text-teal-600 p-3 rounded-xl">
                <Bug size={24} />
              </div>

              <div>
                <h2 className="text-xl font-semibold text-gray-800">
                  Disease Detection
                </h2>

                <p className="text-gray-500 text-sm">
                  Powered by MobileNetV2 CNN
                </p>
              </div>
            </div>

            <p className="text-gray-500 text-sm mt-4">
              Analyze visible patterns and classify the image
              into one of seven trained categories.
            </p>

            <button
              onClick={handleDetectDisease}
              disabled={!selectedFile || diseaseLoading}
              className="mt-5 w-full rounded-lg bg-teal-600 px-6 py-3 font-semibold text-white hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {diseaseLoading ? "Analyzing Image..." : "Detect Disease"}
            </button>

            <div className="mt-5">
              <DiseaseResult result={diseaseResult} language={language} />
            </div>

          </div>

          {/* FRESHNESS ASSESSMENT */}

          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm lg:col-span-2">

            <div className="flex items-center gap-3">
              <div className="bg-amber-50 text-amber-600 p-3 rounded-xl">
                <Microscope size={24} />
              </div>

              <div>
                <h2 className="text-xl font-semibold text-gray-800">
                  Freshness Assessment
                </h2>

                <p className="text-gray-500 text-sm">
                  Powered by FreshEye V2
                </p>
              </div>
            </div>

            <p className="text-gray-500 text-sm mt-4">
              Analyze fish-eye appearance and classify its
              visual freshness category.
            </p>

            <button
              onClick={handleAnalyzeFreshness}
              disabled={!selectedFile || freshnessLoading}
              className="mt-5 w-full rounded-lg bg-amber-600 px-6 py-3 font-semibold text-white hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {freshnessLoading
                ? "Analyzing Freshness..."
                : "Analyze Freshness"}
            </button>

            <div className="mt-5">
              <FreshnessResult result={freshnessResult} language={language} />
            </div>

          </div>

        </section>

      </main>

    </div>
  );
}

// --------------------------------------------------
// FEATURE CARD
// --------------------------------------------------

function FeatureCard({ icon, title, description }) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 flex items-start gap-4">

      <div className="bg-teal-50 text-teal-700 p-3 rounded-xl">
        {icon}
      </div>

      <div>
        <h3 className="font-semibold text-gray-800">
          {title}
        </h3>

        <p className="text-sm text-gray-500 mt-1">
          {description}
        </p>
      </div>

    </div>
  );
}

 // --------------------------------------------------
 // DISEASE RESULT
 // --------------------------------------------------


function DiseaseResult({ result, language = "en" }) {
  if (!result) return null;

  const isTelugu = language === "te";

  // Disease category translations
  const diseaseTranslations = {
    "Bacterial Red disease": {
      en: "Bacterial Red disease",
      te: "బ్యాక్టీరియల్ రెడ్ వ్యాధి"
    },
    "Bacterial diseases - Aeromoniasis": {
      en: "Bacterial diseases - Aeromoniasis",
      te: "ఏరోమోనియాసిస్ బ్యాక్టీరియా వ్యాధి"
    },
    "Bacterial gill disease": {
      en: "Bacterial gill disease",
      te: "బ్యాక్టీరియల్ గిల్ వ్యాధి"
    },
    "Fungal diseases Saprolegniasis": {
      en: "Fungal diseases Saprolegniasis",
      te: "సాప్రోలెగ్నియాసిస్ ఫంగల్ వ్యాధి"
    },
    "Healthy Fish": {
      en: "Healthy Fish",
      te: "ఆరోగ్యకరమైన చేప"
    },
    "Parasitic diseases": {
      en: "Parasitic diseases",
      te: "పరాన్నజీవి వ్యాధులు"
    },
    "Viral diseases White tail disease": {
      en: "Viral diseases White tail disease",
      te: "వైరల్ వైట్ టెయిల్ వ్యాధి"
    }
  };

  // UI translations
  const translations = {
    en: {
      title: "Disease Analysis Result",
      predicted: "Top predicted category",
      score: "Model prediction score",
      categories: "Class-wise prediction scores",
      disclaimer:
        "This is an AI-based visual classification, not a confirmed veterinary diagnosis."
    },
    te: {
      title: "చేప వ్యాధి విశ్లేషణ ఫలితం",
      predicted: "అత్యధికంగా అంచనా వేసిన వర్గం",
      score: "మోడల్ అంచనా స్కోరు",
      categories: "వ్యాధి వర్గాల వారీగా అంచనా స్కోర్లు",
      disclaimer:
        "ఇది AI ఆధారిత దృశ్య వర్గీకరణ మాత్రమే. ఇది పశువైద్యుని ద్వారా నిర్ధారించబడిన వ్యాధి నిర్ధారణ కాదు."
    }
  };

  const t = translations[isTelugu ? "te" : "en"];

  // Translate a disease category
  const translateDisease = (name) => {
    return diseaseTranslations[name]?.[
      isTelugu ? "te" : "en"
    ] || name;
  };

  // Sort predictions by score
  const predictions = Object.entries(
    result.all_predictions || {}
  ).sort((a, b) => Number(b[1]) - Number(a[1]));

  const confidence = Number(result.confidence) || 0;

  // Voice narration
  const translatedDisease = translateDisease(result.disease);

  const voiceText = isTelugu
    ? `చేప వ్యాధి విశ్లేషణ పూర్తయింది. అత్యధికంగా అంచనా వేసిన వర్గం: ${translatedDisease}. మోడల్ అంచనా స్కోరు ${confidence.toFixed(2)} శాతం. ఇది AI ఆధారిత దృశ్య వర్గీకరణ మాత్రమే. ఖచ్చితమైన వ్యాధి నిర్ధారణ కోసం పశువైద్య నిపుణుడిని సంప్రదించండి.`
    : `Fish disease analysis completed. The top predicted category is ${result.disease}. Model prediction score: ${confidence.toFixed(2)} percent. This is an AI-based visual classification, not a confirmed veterinary diagnosis. Consult an aquatic animal health professional for diagnosis.`;

  return (
    <div className="border border-gray-200 rounded-xl p-5 bg-slate-50">

      {/* HEADER */}
      <h3 className="font-semibold text-teal-700 mb-4">
        {t.title}
      </h3>

      {/* VOICE ASSISTANCE */}
      <div className="mb-4">
        <VoiceControls
          text={voiceText}
          language={language}
        />
      </div>

      {/* TOP PREDICTION */}
      <div className="bg-white border border-gray-200 rounded-lg p-4">

        <p className="text-sm text-gray-500">
          {t.predicted}
        </p>

        <h4 className="text-lg font-bold text-gray-900 mt-2">
          {translatedDisease}
        </h4>

        <p className="text-2xl font-bold text-teal-600 mt-2">
          {confidence.toFixed(2)}%
        </p>

        <p className="text-xs text-gray-500">
          {t.score}
        </p>

      </div>

      {/* CLASS-WISE PREDICTIONS */}
      <h4 className="font-semibold text-gray-800 mt-5 mb-3">
        {t.categories}
      </h4>

      <div className="space-y-3">

        {predictions.map(([className, score]) => {

          const numericScore = Number(score);

          return (
            <div key={className}>

              <div className="flex justify-between gap-3 text-sm mb-1">

                <span className="text-gray-600">
                  {translateDisease(className)}
                </span>

                <span className="font-semibold">
                  {numericScore.toFixed(2)}%
                </span>

              </div>

              <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">

                <div
                  className={`h-2 rounded-full ${
                    className === result.disease
                      ? "bg-teal-600"
                      : "bg-slate-400"
                  }`}
                  style={{
                    width: `${Math.min(100, Math.max(0, numericScore))}%`
                  }}
                />

              </div>

            </div>
          );
        })}

      </div>

      {/* DISCLAIMER */}
      <Disclaimer>
        {t.disclaimer}
      </Disclaimer>

    </div>
  );
}


// --------------------------------------------------
// FRESHNESS RESULT
// --------------------------------------------------


function FreshnessResult({ result, language = "en" }) {
  if (!result) return null;

  const isTelugu = language === "te";

  // Freshness category translations
  const freshnessLabels = {
    "高度新鲜": {
      en: "Highly Fresh",
      te: "చాలా తాజాగా ఉంది"
    },
    "新鲜": {
      en: "Fresh",
      te: "తాజాగా ఉంది"
    },
    "不新鲜": {
      en: "Not Fresh",
      te: "తాజాగా లేదు"
    }
  };

  // FreshEye predefined description translations
  const descriptionTranslations = {
    0: {
      en: "The fish eye is clear and bright, the cornea is transparent, the pupil is distinct, and the surface is glossy.",
      te: "చేప కంటి భాగం స్పష్టంగా, ప్రకాశవంతంగా ఉంది. కార్నియా పారదర్శకంగా, కనుపాప స్పష్టంగా కనిపిస్తూ, ఉపరితలంపై మెరుపు ఉంది."
    },
    1: {
      en: "The fish eye is mostly clear, the cornea is slightly cloudy, the pupil is visible, and the surface gloss is reduced.",
      te: "చేప కంటి భాగం ఎక్కువగా స్పష్టంగా ఉంది. కార్నియాలో స్వల్ప మసక ఉంది, కనుపాప కనిపిస్తోంది, ఉపరితల మెరుపు తగ్గింది."
    },
    2: {
      en: "The fish eye is cloudy, the cornea is opaque, the pupil is blurred, and the surface lacks gloss.",
      te: "చేప కంటి భాగం మసకగా ఉంది. కార్నియా పారదర్శకత కోల్పోయింది, కనుపాప అస్పష్టంగా ఉంది, ఉపరితలంపై మెరుపు లేదు."
    }
  };

  // UI translations
  const translations = {
    en: {
      title: "Freshness Analysis Result",
      predicted: "Predicted freshness category",
      score: "Model prediction score",
      categories: "Freshness category scores",
      observations: "Visual characteristics associated with the predicted category",
      model: "Model version",
      disclaimer: "This model evaluates fish-eye appearance only. Its prediction is not a laboratory freshness test or a guarantee of food safety or edibility."
    },
    te: {
      title: "చేప తాజాదనం విశ్లేషణ ఫలితం",
      predicted: "అంచనా వేసిన తాజాదనం వర్గం",
      score: "మోడల్ అంచనా స్కోరు",
      categories: "తాజాదనం వర్గాల స్కోర్లు",
      observations: "అంచనా వేసిన వర్గానికి సంబంధించిన దృశ్య లక్షణాలు",
      model: "మోడల్ వెర్షన్",
      disclaimer: "ఈ మోడల్ చేప కంటి రూపాన్ని మాత్రమే విశ్లేషిస్తుంది. దీని అంచనా ప్రయోగశాల పరీక్షకు ప్రత్యామ్నాయం కాదు మరియు ఆహార భద్రతకు హామీ ఇవ్వదు."
    }
  };

  const t = translations[isTelugu ? "te" : "en"];

  // Translate predicted freshness category
  const englishOrTeluguLabel =
    freshnessLabels[result.freshness_level]?.[
      isTelugu ? "te" : "en"
    ] || result.freshness_level;

  // Translate model description
  const translatedDescription =
    descriptionTranslations[result.freshness_label]?.[
      isTelugu ? "te" : "en"
    ] || result.description || "";

  // Convert probabilities into percentages
  const probabilities = Object.entries(
    result.all_probabilities || {}
  ).sort((a, b) => Number(b[1]) - Number(a[1]));

  const percentage = Number(result.confidence_score) * 100;

  // Voice assistance text
  const voiceText = isTelugu
    ? `చేప తాజాదనం విశ్లేషణ పూర్తయింది. అంచనా వేసిన వర్గం: ${englishOrTeluguLabel}. మోడల్ స్కోరు ${percentage.toFixed(2)} శాతం. ${translatedDescription} ఈ అంచనా చేప కంటి రూపం ఆధారంగా మాత్రమే రూపొందించబడింది. ఇది ఆహార భద్రతకు హామీ కాదు.`
    : `Fish freshness analysis completed. Predicted category: ${englishOrTeluguLabel}. Model score: ${percentage.toFixed(2)} percent. ${translatedDescription} This assessment is based only on fish-eye appearance and does not guarantee food safety.`;

  const freshnessColors = {
    "高度新鲜": "text-green-700 bg-green-100",
    "新鲜": "text-blue-700 bg-blue-100",
    "不新鲜": "text-amber-700 bg-amber-100"
  };

  return (
    <div className="border border-gray-200 rounded-xl p-5 bg-slate-50">

      {/* HEADER */}
      <div className="flex items-center justify-between flex-wrap gap-2 mb-4">

        <h3 className="font-semibold text-gray-800">
          {t.title}
        </h3>

        <span
          className={`px-3 py-1 rounded-full text-sm font-semibold ${
            freshnessColors[result.freshness_level] ||
            "bg-gray-100 text-gray-700"
          }`}
        >
          {englishOrTeluguLabel}
        </span>

      </div>

      {/* TOP PREDICTION */}
      <div className="bg-white border border-gray-200 rounded-lg p-4">

        <p className="text-sm text-gray-500">
          {t.predicted}
        </p>

        <h4 className="text-xl font-bold text-gray-900 mt-2">
          {englishOrTeluguLabel}
        </h4>

        <p className="text-2xl font-bold text-amber-600 mt-2">
          {percentage.toFixed(2)}%
        </p>

        <p className="text-xs text-gray-500">
          {t.score}
        </p>

      </div>

      {/* VOICE ASSISTANCE */}
      <div className="mt-4">
        <VoiceControls
          text={voiceText}
          language={language}
        />
      </div>

      {/* CLASS PROBABILITIES */}
      <h4 className="font-semibold text-gray-800 mt-5 mb-3">
        {t.categories}
      </h4>

      <div className="space-y-4">

        {probabilities.map(([label, probability]) => {

          const categoryPercentage = Number(probability) * 100;

          const translatedLabel =
            freshnessLabels[label]?.[
              isTelugu ? "te" : "en"
            ] || label;

          return (
            <div key={label}>

              <div className="flex justify-between gap-3 text-sm mb-1">

                <span className="text-gray-600">
                  {translatedLabel}
                </span>

                <span className="font-semibold text-gray-800">
                  {categoryPercentage.toFixed(2)}%
                </span>

              </div>

              <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">

                <div
                  className="h-2 rounded-full bg-amber-500"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.max(0, categoryPercentage)
                    )}%`
                  }}
                />

              </div>

            </div>
          );
        })}

      </div>

      {/* MODEL DESCRIPTION */}
      {translatedDescription && (
        <div className="mt-5 bg-white border border-gray-200 rounded-lg p-4">

          <p className="text-sm font-semibold text-gray-800 mb-2">
            {t.observations}
          </p>

          <p className="text-sm text-gray-600 leading-6">
            {translatedDescription}
          </p>

        </div>
      )}

      {/* MODEL VERSION */}
      <div className="mt-4 text-xs text-gray-500">
        {t.model}: {result.model_version || "Unknown"}
      </div>

      {/* DISCLAIMER */}
      <Disclaimer>
        {t.disclaimer}
      </Disclaimer>

    </div>
  );
}

// --------------------------------------------------
// COMMON DISCLAIMER
// --------------------------------------------------

function Disclaimer({ children }) {

  return (
    <div className="mt-5 bg-amber-50 border border-amber-200 rounded-lg p-3">

      <p className="text-xs text-amber-800 leading-5">

        <strong>
          Important:
        </strong>{" "}

        {children}

      </p>

    </div>
  );
}
export default Home;
