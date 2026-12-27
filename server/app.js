
import express from "express";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config({
  path: path.join(__dirname, ".env"),
});

const app = express();

app.use(express.json());

const PORT = process.env.PORT || 5000;

const EBIRD_KEY = process.env.EBIRD_API_KEY;
const XENO_KEY = process.env.XENO_CANTO_API_KEY;

const USER_AGENT =
  "BirdSoundsExplorer/1.0 (contact: your-email@example.com)";

// =====================================
// CACHE
// =====================================

let taxonomyCache = null;

const imageCache = new Map();
const soundCache = new Map();

// Ask Wikimedia a few things at a time so it does not block us
let running = 0;
const waiting = [];

async function wiki(url, query) {
  if (running >= 4) await new Promise((resolve) => waiting.push(resolve));
  else running++;
  try {
    const response = await fetch(`${url}?${new URLSearchParams({ ...query, format: "json" })}`, {
      headers: { "User-Agent": USER_AGENT },
    });
    if (!response.ok) throw new Error(`Wikimedia error: ${response.status}`);
    return await response.json();
  } finally {
    const next = waiting.shift();
    if (next) next();
    else running--;
  }
}

async function getRecordings(species) {
    if (soundCache.has(species)) {
      return soundCache.get(species);
    }

    const [genus, epithet] = species.split(" ");
    const params = new URLSearchParams({
      query: `gen:${genus} sp:${epithet}`,
      key: XENO_KEY,
      per_page: "50",
    });

    const response = await fetch(
      `https://xeno-canto.org/api/3/recordings?${params}`,
      {
        headers: {
          "User-Agent": USER_AGENT,
          Accept: "application/json",
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();

      throw new Error(
        `Xeno-canto error ${response.status}: ${errorText}`
      );
    }

    const data = await response.json();

    const quality = {
      A: 5,
      B: 4,
      C: 3,
      D: 2,
      E: 1,
    };

    const recordings = (data.recordings || [])
      .filter((recording) => recording.file)
      .sort(
        (a, b) =>
          (quality[b.q] || 0) - (quality[a.q] || 0)
      );

    const result = recordings.slice(0, 10).map((recording) => ({
      id: recording.id,
      audio: recording.file,
      type: recording.type,
      quality: recording.q,
      recordist: recording.rec,
      location: recording.loc,
      license: recording.lic,
      source: recording.url,
    }));

    soundCache.set(species, result);

    return result;

}

// Sends the browser straight to the audio file (or its credit page)
app.get("/api/voice", async (req, res) => {
  try {
    const [best] = await getRecordings(String(req.query.species || "").trim());
    const link = req.query.credit ? best?.source : best?.audio;
    if (!link) return res.status(404).json({ message: "No sound for this bird" });
    return res.redirect(link.startsWith("//") ? `https:${link}` : link);
  } catch (error) {
    console.error("Voice error:", error.message);
    return res.status(502).json({ message: "Unable to load sound" });
  }
});

// Well-known birds come first, so children start with friends they know
const FAMILIAR = ["Indian Peafowl", "Rose-ringed Parakeet", "House Sparrow", "Common Myna",
  "Asian Koel", "Rock Pigeon", "House Crow", "Mallard", "Barn Owl", "Red Junglefowl",
  "Common Kingfisher", "Greater Flamingo"];
const rank = (bird) => (FAMILIAR.indexOf(bird.comName) + 1) || 99;

// =====================================
// GET ALL BIRDS WITH PAGINATION
// =====================================

app.get("/api/birds", async (req, res) => {
  try {
    const search =
      typeof req.query.search === "string"
        ? req.query.search.trim().toLowerCase()
        : "";

    const page = Math.max(
      1,
      Math.floor(Number(req.query.page) || 1)
    );

    const limit = Math.min(
      48,
      Math.max(1, Math.floor(Number(req.query.limit) || 24))
    );

    if (!EBIRD_KEY) {
      return res.status(500).json({
        message: "eBird API key is missing",
      });
    }

    // Fetch complete taxonomy once
    if (!taxonomyCache) {
      console.log("Fetching eBird taxonomy...");

      const response = await fetch(
        "https://api.ebird.org/v2/ref/taxonomy/ebird?fmt=json&locale=en",
        {
          headers: {
            "X-eBirdApiToken": EBIRD_KEY,
            "User-Agent": USER_AGENT,
          },
        }
      );

      if (!response.ok) {
        const details = await response.text();

        console.error(
          "eBird response:",
          response.status,
          details
        );

        return res.status(502).json({
          message: "eBird API request failed",
          error: `eBird returned HTTP ${response.status}`,
        });
      }

      const taxonomy = await response.json();

      if (!Array.isArray(taxonomy)) {
        throw new Error("Invalid taxonomy received from eBird");
      }

      taxonomyCache = taxonomy;

      console.log(
        `Taxonomy loaded: ${taxonomyCache.length} entries`
      );
    }

    // Keep all recognised species
    let birds = taxonomyCache.filter(
      (bird) => bird.category === "species"
    );
    birds.sort((a, b) => rank(a) - rank(b));

    // Search common and scientific names
    if (search) {
      birds = birds.filter((bird) => {
        const commonName = bird.comName?.toLowerCase() || "";
        const scientificName = bird.sciName?.toLowerCase() || "";

        return (
          commonName.includes(search) ||
          scientificName.includes(search)
        );
      });
    }

    // Pagination
    const total = birds.length;
    const start = (page - 1) * limit;

    const results = birds.slice(start, start + limit);

    console.log(
      `Bird request: page ${page}, returned ${results.length}, total ${total}`
    );

    return res.json({
      birds: results,
      page,
      limit,
      total,
      hasMore: start + results.length < total,
    });

  } catch (error) {
    console.error("Bird API error:", error);

    return res.status(500).json({
      message: "Unable to load birds",
      error: error.message,
    });
  }
});

// =====================================
// GET BIRD IMAGE - WIKIMEDIA
// =====================================

app.get("/api/image", async (req, res) => {
  try {
    const bird =
      typeof req.query.bird === "string"
        ? req.query.bird.trim()
        : "";

    if (!bird) {
      return res.status(400).json({
        message: "Bird name is required",
      });
    }

    if (imageCache.has(bird)) {
      return res.json(imageCache.get(bird));
    }

    // 1) Main Wikipedia photo for the scientific or common name
    // 2) Fall back to a Wikimedia Commons photo search
    const sci = typeof req.query.sci === "string" ? req.query.sci.trim() : "";
    let image = null;
    let source = null;

    for (const title of [sci, bird].filter(Boolean)) {
      const data = await wiki("https://en.wikipedia.org/w/api.php", {
        action: "query", titles: title, redirects: "1",
        prop: "pageimages|info", inprop: "url", pithumbsize: "600",
      });
      const found = Object.values(data.query?.pages || {})[0];
      if (found?.thumbnail) {
        image = found.thumbnail.source;
        source = found.fullurl;
        break;
      }
    }

    if (!image) {
      const data = await wiki("https://commons.wikimedia.org/w/api.php", {
        action: "query", generator: "search",
        gsrsearch: `${sci || bird} filetype:bitmap`, gsrnamespace: "6", gsrlimit: "1",
        prop: "imageinfo", iiprop: "url", iiurlwidth: "600",
      });
      const info = Object.values(data.query?.pages || {})[0]?.imageinfo?.[0];
      image = info?.thumburl || null;
      source = info?.descriptionurl || null;
    }

    const result = { image, source };
    imageCache.set(bird, result);
    return res.json(result);

  } catch (error) {
    console.error("Wikimedia image error:", error);

    return res.status(500).json({
      message: "Unable to fetch bird image",
      error: error.message,
    });
  }
});

// =====================================
// GET BIRD SOUNDS - XENO-CANTO
// =====================================

app.get("/api/sounds", async (req, res) => {
  try {
    const species =
      typeof req.query.species === "string"
        ? req.query.species.trim()
        : "";

    if (!species) {
      return res.status(400).json({
        message: "Scientific species name required",
      });
    }

    if (!XENO_KEY) {
      return res.status(500).json({
        message: "Xeno-canto API key is missing",
      });
    }

    return res.json(await getRecordings(species));

  } catch (error) {
    console.error("Xeno-canto API error:", error);

    return res.status(500).json({
      message: "Unable to load bird recordings",
      error: error.message,
    });
  }
});

// =====================================
// SERVER
// =====================================


export default app;

// Run local server only during development
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log("--------------------------------");
    console.log(`Bird API running at http://localhost:${PORT}`);
    console.log(`eBird key: ${EBIRD_KEY ? "Loaded" : "Missing"}`);
    console.log(`Xeno-canto key: ${XENO_KEY ? "Loaded" : "Missing"}`);
    console.log("--------------------------------");
  });
}