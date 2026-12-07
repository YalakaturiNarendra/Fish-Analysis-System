
const API_BASE_URL = "http://localhost:8000";

// IMAGE VALIDATION
export async function validateImage(file) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(
    `${API_BASE_URL}/api/images/validate`,
    {
      method: "POST",
      body: formData,
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Image validation failed");
  }

  return data;
}

// FISH SPECIES IDENTIFICATION
export async function identifyFish(file) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(
    `${API_BASE_URL}/api/species/identify`,
    {
      method: "POST",
      body: formData,
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Fish identification failed.");
  }

  return data;
}

// FISH DISEASE DETECTION
export async function detectFishDisease(file) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(
    `${API_BASE_URL}/api/disease/detect`,
    {
      method: "POST",
      body: formData,
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Fish disease detection failed.");
  }

  return data;
}

// FISH FRESHNESS ASSESSMENT
export async function analyzeFishFreshness(file) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(
    `${API_BASE_URL}/api/freshness/analyze`,
    {
      method: "POST",
      body: formData,
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Fish freshness analysis failed.");
  }

  return data;
}
