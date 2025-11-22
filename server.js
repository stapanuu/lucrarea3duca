const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3000;
const DATA_PATH = path.join(__dirname, "data", "observations.json");

const resources = [
  {
    title: "Fiziologia plantelor - notite de curs",
    type: "PDF",
    details: "Rezumat din capitolul despre fotosinteza si gestionarea apei la plante.",
    link: "https://en.wikipedia.org/wiki/Plant_physiology"
  },
  {
    title: "Ghid rapid de udare",
    type: "fisa",
    details: "Schema de udare pentru plante de apartament in functie de sezon si lumina.",
    link: "https://www.rhs.org.uk/plants/types/houseplants/watering-houseplants"
  },
  {
    title: "Calendar de repicare 2024",
    type: "tabel",
    details: "Lunar, ce plante suportă repicare si recomandari de substrat.",
    link: "https://www.gardenersworld.com/how-to/grow-plants/repotting/"
  }
];

const CONTENT_TYPES = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".jsx": "text/javascript",
  ".css": "text/css",
  ".json": "application/json"
};

function readObservations() {
  try {
    const raw = fs.readFileSync(DATA_PATH, "utf8");
    return JSON.parse(raw);
  } catch (err) {
    console.error("Nu pot citi fisierul de date, folosesc fallback in-memorie.", err);
    return [];
  }
}

function writeObservations(data) {
  fs.writeFileSync(DATA_PATH, JSON.stringify(data, null, 2), "utf8");
}

function sendJson(res, status, payload) {
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  });
  res.end(JSON.stringify(payload));
}

function handleApi(req, res, url) {
  if (req.method === "OPTIONS") {
    sendJson(res, 204, {});
    return true;
  }

  if (url.pathname === "/api/observations" && req.method === "GET") {
    const observations = readObservations();
    sendJson(res, 200, { data: observations });
    return true;
  }

  if (url.pathname === "/api/observations" && req.method === "POST") {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
    });
    req.on("end", () => {
      try {
        const parsed = JSON.parse(body || "{}");
        const requiredFields = ["plant", "status", "focus", "notes", "date"];
        const missing = requiredFields.filter((f) => !parsed[f]);
        if (missing.length) {
          sendJson(res, 400, { error: `Campuri lipsa: ${missing.join(", ")}` });
          return;
        }

        const observations = readObservations();
        const newEntry = { ...parsed, id: Date.now() };
        observations.unshift(newEntry);
        writeObservations(observations);
        sendJson(res, 201, { data: newEntry });
      } catch (err) {
        console.error("Eroare la parsarea corpului", err);
        sendJson(res, 400, { error: "Payload invalid" });
      }
    });
    return true;
  }

  if (url.pathname === "/api/resources" && req.method === "GET") {
    sendJson(res, 200, { data: resources });
    return true;
  }

  return false;
}

function serveStatic(req, res, url) {
  const safePath = path.normalize(url.pathname === "/" ? "/index.html" : url.pathname);
  const filePath = path.join(__dirname, safePath);

  if (!filePath.startsWith(__dirname)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404);
      res.end("Not found");
      return;
    }
    const ext = path.extname(filePath);
    const contentType = CONTENT_TYPES[ext] || "text/plain";
    res.writeHead(200, { "Content-Type": contentType });
    res.end(content);
  });
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (url.pathname.startsWith("/api")) {
    const handled = handleApi(req, res, url);
    if (handled) return;
  }

  serveStatic(req, res, url);
});

server.listen(PORT, () => {
  console.log(`Server pornit pe http://localhost:${PORT}`);
});
