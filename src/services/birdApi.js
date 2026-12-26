
const API = "/api";

// =====================================
// GET BIRDS WITH PAGINATION
// =====================================

export async function getBirds(search = "", page = 1, limit = 24) {
  const params = new URLSearchParams({
    search,
    page: String(page),
    limit: String(limit),
  });

  const response = await fetch(`${API}/birds?${params}`);

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    console.error("Bird API error:", data);

    throw new Error(
      data.error ||
      data.message ||
      `Bird API failed: ${response.status}`
    );
  }

  if (!Array.isArray(data.birds)) {
    throw new Error("Invalid bird data received from server");
  }

  return data;
}

// =====================================
// GET BIRD IMAGE
// =====================================

export async function getBirdImage(birdName, sciName = "") {
  const response = await fetch(
    `${API}/image?bird=${encodeURIComponent(birdName)}&sci=${encodeURIComponent(sciName)}`
  );

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.error || "Could not fetch bird image"
    );
  }

  return data;
}

// =====================================
// GET BIRD SOUNDS
// =====================================

export async function getBirdSounds(scientificName) {
  const response = await fetch(
    `${API}/sounds?species=${encodeURIComponent(scientificName)}`
  );

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.error || "Could not fetch bird sounds"
    );
  }

  return data;
}
