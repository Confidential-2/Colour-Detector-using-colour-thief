const API_PORT = 8000;
const resolvedHost = window.location.hostname || "127.0.0.1";
const resolvedProtocol = window.location.protocol.startsWith("http")
  ? window.location.protocol.replace(":", "")
  : "http";
const BACKEND_BASE_URL = `${resolvedProtocol}://${resolvedHost}:${API_PORT}`;

const fileInput = document.getElementById("fileInput");
const dropZone = document.getElementById("dropZone");
const uploadBtn = document.getElementById("uploadBtn");
const statusText = document.getElementById("statusText");
const previewImage = document.getElementById("previewImage");
const dominantTile = document.getElementById("dominantColorTile");
const paletteGrid = document.getElementById("paletteGrid");

let selectedFile = null;

const SUPPORTED_EXT = [
  ".ai",
  ".eps",
  ".jpeg",
  ".jpg",
  ".pdf",
  ".png",
  ".svg",
  ".webp",
];

function setStatus(message, isError = false) {
  statusText.textContent = message;
  statusText.style.color = isError ? "#f87171" : "var(--text-muted)";
}

function handleFiles(files) {
  if (!files || !files.length) return;
  const file = files[0];
  const ext = file.name.substring(file.name.lastIndexOf(".")).toLowerCase();
  if (!SUPPORTED_EXT.includes(ext)) {
    setStatus(`Unsupported file format: ${ext}`, true);
    selectedFile = null;
    uploadBtn.disabled = false;
    return;
  }
  selectedFile = file;
  setStatus(`Ready to upload: ${file.name}`);
  uploadBtn.disabled = false;
  uploadBtn.style.opacity = "1";
  uploadBtn.style.cursor = "pointer";
}

// Click on dropZone to trigger file input
dropZone.addEventListener("click", (event) => {
  if (event.target !== fileInput) {
    fileInput.click();
  }
});

dropZone.addEventListener("dragover", (event) => {
  event.preventDefault();
  event.stopPropagation();
  dropZone.classList.add("dragover");
});

dropZone.addEventListener("dragleave", (event) => {
  event.preventDefault();
  event.stopPropagation();
  dropZone.classList.remove("dragover");
});

dropZone.addEventListener("drop", (event) => {
  event.preventDefault();
  event.stopPropagation();
  dropZone.classList.remove("dragover");
  handleFiles(event.dataTransfer.files);
});

fileInput.addEventListener("change", (event) => {
  handleFiles(event.target.files);
});

uploadBtn.addEventListener("click", async () => {
  if (!selectedFile) {
    setStatus("Please select a supported file first.", true);
    return;
  }

  const formData = new FormData();
  formData.append("file", selectedFile);

  setStatus("Uploading and converting...");
  uploadBtn.disabled = true;
  uploadBtn.style.opacity = "0.6";
  uploadBtn.style.cursor = "not-allowed";

  // Clear previous results
  previewImage.style.display = "none";
  dominantTile.style.backgroundColor = "";
  paletteGrid.innerHTML = "";
  const rgbEl = dominantTile.querySelector(".rgb");
  const hexEl = dominantTile.querySelector(".hex");
  if (rgbEl) rgbEl.textContent = "";
  if (hexEl) hexEl.textContent = "";

  try {
    const response = await fetch(`${BACKEND_BASE_URL}/upload`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: "Upload failed" }));
      throw new Error(errorData.error || `Server error: ${response.status}`);
    }

    const payload = await response.json();

    if (!payload.png_url) {
      throw new Error("Server did not return PNG URL");
    }

    // Display preview image
    const pngUrl = `${BACKEND_BASE_URL}${payload.png_url}`;
    previewImage.src = pngUrl;
    previewImage.style.display = "block";

    // Display dominant color
    if (payload.dominant_rgb && payload.dominant_hex) {
      const rgbText = `rgb(${payload.dominant_rgb.join(", ")})`;
      dominantTile.style.backgroundColor = rgbText;
      if (rgbEl) rgbEl.textContent = rgbText;
      if (hexEl) hexEl.textContent = payload.dominant_hex;
    }

    // Display palette
    if (payload.palette_rgb && payload.palette_rgb.length > 0) {
      renderPalette(payload.palette_rgb, payload.palette_hex);
    }

    setStatus("Palette generated successfully!");
  } catch (error) {
    console.error("Upload error:", error);
    setStatus(error.message || "Something went wrong. Check console for details.", true);
  } finally {
    uploadBtn.disabled = false;
    uploadBtn.style.opacity = "1";
    uploadBtn.style.cursor = "pointer";
  }
});

function renderPalette(paletteRgb, paletteHex) {
  // Clear existing palette
  paletteGrid.innerHTML = "";

  if (!paletteRgb || !Array.isArray(paletteRgb) || paletteRgb.length === 0) {
    return;
  }

  paletteRgb.forEach((color, index) => {
    if (!color || !Array.isArray(color) || color.length !== 3) {
      return;
    }

    const rgbText = `rgb(${color[0]}, ${color[1]}, ${color[2]})`;
    const hexText = paletteHex && paletteHex[index] ? paletteHex[index] : rgbToHex(color);

    // Create tile container
    const tile = document.createElement("div");
    tile.className = "tile";

    // Create color box
    const colorBox = document.createElement("div");
    colorBox.className = "color-box";
    colorBox.style.backgroundColor = rgbText;

    // Create metadata
    const meta = document.createElement("div");
    meta.className = "meta";
    meta.innerHTML = `
      <strong>Color ${index + 1}</strong><br/>
      ${rgbText}<br/>
      ${hexText}
    `;

    // Create copy button
    const button = document.createElement("button");
    button.textContent = "Copy HEX";
    button.addEventListener("click", () => copyToClipboard(hexText, button));

    // Assemble tile
    tile.appendChild(colorBox);
    tile.appendChild(meta);
    tile.appendChild(button);
    paletteGrid.appendChild(tile);
  });
}

function rgbToHex([r, g, b]) {
  return (
    "#" +
    [r, g, b]
      .map((value) => {
        const hex = value.toString(16);
        return hex.length === 1 ? `0${hex}` : hex;
      })
      .join("")
  ).toUpperCase();
}

async function copyToClipboard(text, button) {
  try {
    await navigator.clipboard.writeText(text);
    const originalText = button.textContent;
    button.textContent = "Copied!";
    setTimeout(() => {
      button.textContent = originalText;
    }, 1500);
  } catch (error) {
    console.error("Clipboard copy failed", error);
    setStatus("Clipboard copy failed.", true);
  }
}

// Initialize button state
uploadBtn.disabled = true;
uploadBtn.style.opacity = "0.6";
uploadBtn.style.cursor = "not-allowed";
