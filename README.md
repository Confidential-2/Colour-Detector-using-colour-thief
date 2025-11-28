# Universal Color Palette Extractor

A full-stack web application that extracts color palettes from various image and document formats using **Python ColorThief** library in the backend.

## Features

- **Multi-format Support**: Upload AI, EPS, JPEG, JPG, PDF, PNG, SVG, or WEBP files
- **Automatic Conversion**: Backend converts all formats to PNG for color extraction
- **Color Extraction**: Uses Python ColorThief library to extract:
  - Dominant color (RGB + HEX)
  - Full palette (6-8 colors, RGB + HEX)
- **Color Information**: Displays RGB and HEX values for each color
- **Copy to Clipboard**: One-click HEX code copying

## Project Structure

```
project/
├── color-thief/
│   └── backend/
│       ├── main.py              # FastAPI application
│       ├── converter.py         # File format conversion logic
│       ├── utils.py             # Utility functions
│       ├── requirements.txt     # Python dependencies
│       ├── static/
│       │   └── converted/       # Generated PNG files
│       └── temp/                # Temporary upload storage
├── frontend/
│   ├── index.html               # Main HTML page
│   ├── styles.css               # Styling
│   └── app.js                   # Frontend logic
└── README.md
```

## Prerequisites

- **Python 3.12** (or 3.11+)
- **Node.js** (for serving frontend, optional)
- **Ghostscript** (for EPS/AI conversion) - must be installed and in PATH

## Installation & Setup

### Backend Setup

1. Navigate to backend directory:
```bash
cd color-thief/backend
```

2. Create virtual environment:
```bash
python -m venv venv
```

3. Activate virtual environment:
   - **Windows (PowerShell):**
     ```powershell
     .\venv\Scripts\Activate.ps1
     ```
   - **Windows (CMD):**
     ```cmd
     venv\Scripts\activate.bat
     ```
   - **Linux/Mac:**
     ```bash
     source venv/bin/activate
     ```

4. Install dependencies:
```bash
pip install -r requirements.txt
```

5. Start the backend server:
```bash
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

The backend will be available at `http://localhost:8000`

### Frontend Setup

**Option 1: Using Python HTTP Server (Recommended)**
```bash
cd frontend
python -m http.server 5500
```

**Option 2: Using Node.js serve**
```bash
cd frontend
npx serve -p 5500
```

**Option 3: Open directly in browser**
- Simply open `frontend/index.html` in your browser
- Note: Some browsers may block CORS requests when opening files directly

The frontend will be available at `http://localhost:5500`

## Usage

1. **Start Backend**: Run `uvicorn main:app --host 0.0.0.0 --port 8000 --reload` in the `color-thief/backend` directory
2. **Start Frontend**: Run `python -m http.server 5500` in the `frontend` directory
3. **Open Browser**: Navigate to `http://localhost:5500`
4. **Upload File**: 
   - Click the upload area or drag & drop a supported file
   - Click "Upload & Generate Palette"
5. **View Results**: The converted image and color palette will be displayed

## Supported Formats

| Format | Conversion Method |
|--------|-------------------|
| SVG    | CairoSVG          |
| PDF    | PyMuPDF (first page) |
| EPS/AI | Ghostscript      |
| PNG/JPG/JPEG/WEBP | Pillow |

## Technical Details

### Backend (FastAPI)
- **Framework**: FastAPI with Uvicorn
- **CORS**: Enabled for all origins
- **File Upload**: Multipart form data via `/upload` endpoint
- **Static Files**: Served from `/static/converted/`
- **Color Extraction**: Python `colorthief` library (backend only)

### Frontend (Vanilla JavaScript)
- **File Handling**: Drag & drop + file input
- **API Communication**: Fetch API with FormData
- **No ColorThief JS**: All color extraction happens in backend

### Color Extraction
- Uses `ColorThief.get_color(quality=1)` for dominant color
- Uses `ColorThief.get_palette(color_count=8, quality=1)` for full palette
- Duplicate colors are automatically filtered
- RGB and HEX values calculated in backend and sent to frontend

## API Endpoints

### `POST /upload`
Upload and convert a file to PNG, then extract colors.

**Request:**
- Content-Type: `multipart/form-data`
- Body: `file` (file upload)

**Response:**
```json
{
  "png_url": "/static/converted/abc123.png",
  "dominant_rgb": [255, 128, 64],
  "dominant_hex": "#FF8040",
  "palette_rgb": [[200, 100, 50], [150, 75, 25], ...],
  "palette_hex": ["#C86432", "#964B19", ...]
}
```

**Error Response:**
```json
{
  "error": "Error message here"
}
```

### `GET /`
Health check endpoint.

**Response:**
```json
{
  "message": "Universal Color Palette Extractor backend is online."
}
```

## Troubleshooting

### Backend Issues

**Port already in use:**
```bash
# Change port
uvicorn main:app --port 8001 --reload
```

**Ghostscript not found (for EPS/AI):**
- Install Ghostscript: https://www.ghostscript.com/download/gsdnld.html
- Ensure `gswin64c.exe` or `gswin32c.exe` is in your PATH

**CORS errors:**
- Backend already has CORS enabled for all origins
- Ensure backend is running on `0.0.0.0` or your network IP

**ColorThief import error:**
- Ensure `colorthief==0.2.1` is installed: `pip install colorthief==0.2.1`
- ColorThief requires Pillow, which should be installed automatically

### Frontend Issues

**File not uploading:**
- Check browser console for errors
- Verify backend is running at correct URL
- Check that file format is supported

**Colors not displaying:**
- Check browser console for errors
- Verify backend response includes `dominant_rgb`, `dominant_hex`, `palette_rgb`, `palette_hex`
- Check network tab to see API response

**Button not clickable:**
- Ensure a file is selected first
- Check browser console for JavaScript errors

## Development

### Making Changes

- Backend auto-reloads when using `--reload` flag
- Frontend: Refresh browser after changes
- Check browser console and terminal for errors

### Testing

1. Test with different file formats
2. Verify color extraction works correctly
3. Test drag & drop functionality
4. Test copy to clipboard feature

## License

This project uses:
- **colorthief** Python library (MIT License)
- FastAPI (MIT License)
- Various conversion libraries (see requirements.txt)

## Credits

- Color extraction: Python `colorthief` library
- Backend: FastAPI
- Frontend: Vanilla JavaScript
