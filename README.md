# 🎥 AI Video Assistant

An end-to-end **RAG (Retrieval-Augmented Generation)** application that turns any video into a searchable knowledge base. Paste a video link or upload a file, and the app transcribes it, summarizes it, and lets you chat with the video to get answers grounded in what was actually said.



## ✨ Features

- 📥 **Video/audio ingestion**: extract audio from a video URL or uploaded file
- 📝 **Speech-to-text transcription** of the extracted audio
- 🧾 **Automatic summarization** of long videos
- 🔍 **Semantic search** using embeddings and a vector database
- 💬 **Chat with your video**: ask questions and get answers based on the retrieved transcript chunks (RAG)
- 🌐 **Simple web UI** (HTML, CSS, JavaScript) served by the Python backend

---

## 🏗️ Architecture

```
Video URL / File
      │
      ▼
 Audio Extraction  (utils/audio_processor.py, core/extractor.py)
      │
      ▼
 Transcription     (core/transcriber.py)
      │
      ├──────────► Summarization (core/summarize.py)
      │
      ▼
 Chunking + Embeddings → Vector Store (core/vector_store.py)
      │
      ▼
 Retriever + LLM   (core/rag_engine.py)
      │
      ▼
 Answer shown in the Web UI (static/)
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Language | Python 3.10+ |
| Backend | Python web server (`server.py`) |
| Frontend | HTML, CSS, vanilla JavaScript |
| Transcription | *(e.g., Whisper / API-based, update to match your code)* |
| Embeddings and LLM | *(e.g., Gemini / OpenAI, update to match your code)* |
| Vector DB | *(e.g., ChromaDB / FAISS, update to match your code)* |
| Audio processing | FFmpeg |

> Update the *(e.g., ...)* rows to match what your code actually uses.

---

## 📁 Project Structure

```
AIVideoAssistant/
├── core/
│   ├── extractor.py        # Pulls audio/content from the video source
│   ├── transcriber.py      # Speech-to-text
│   ├── summarize.py        # Summary generation
│   ├── vector_store.py     # Embeddings + vector DB operations
│   └── rag_engine.py       # Retrieval + answer generation
├── utils/
│   └── audio_processor.py  # Audio conversion/cleanup helpers
├── static/
│   ├── index.html          # Web UI
│   ├── app.js              # Frontend logic
│   └── style.css           # Styling
├── main.py                 # App entry point / pipeline runner
├── server.py               # Backend server and API routes
├── requirements.txt
├── .env.example
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- Python 3.10 or higher
- [FFmpeg](https://ffmpeg.org/download.html) installed and added to your PATH
- An API key for your LLM/embedding provider

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/AIVideoAssistant.git
cd AIVideoAssistant
```

### 2. Create a virtual environment

```bash
python -m venv .venv

# Windows
.venv\Scripts\activate

# macOS / Linux
source .venv/bin/activate
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure environment variables

Copy `.env.example` to `.env` and add your keys:

```bash
cp .env.example .env
```

```env
GOOGLE_API_KEY=your_key_here
```

> Use the exact key names your code reads. **Never commit your `.env` file.**

### 5. Run the app

```bash
python server.py
```

Then open **http://localhost:8000** in your browser (use the port shown in your terminal).

---

## 💡 How It Works

1. **Ingest:** the video's audio is extracted and converted to a format suitable for transcription.
2. **Transcribe:** the audio is converted to text.
3. **Chunk and embed:** the transcript is split into overlapping chunks, each converted to a vector embedding and stored in the vector database.
4. **Retrieve:** when you ask a question, the most relevant chunks are fetched by semantic similarity.
5. **Generate:** the LLM answers using only the retrieved context, which reduces hallucination.

---

## ⚙️ Design Decisions and Trade-offs

- **Chunk size and overlap:** smaller chunks give more precise retrieval, while larger chunks keep more context. *(Add the values you chose and why.)*
- **Embedding model:** *(Add your choice and why.)*
- **Latency vs. accuracy:** *(Add what you optimized, e.g., caching transcripts so repeat questions are fast.)*

---

## ☁️ Deployment

The app can be deployed on **Render** or **Hugging Face Spaces**.

- Set your API keys as environment variables or secrets on the platform.
- FFmpeg must be installed in the container (`apt-get install -y ffmpeg`).
- Some cloud IPs get blocked by YouTube, so a file-upload option is the most reliable way to ingest videos in production.

---

## 🗺️ Roadmap

- [ ] Support multiple videos in one knowledge base
- [ ] Timestamped citations in answers
- [ ] Multi-language transcription
- [ ] Docker support
- [ ] Chat history persistence

---

## 🤝 Contributing

Contributions are welcome. Fork the repo, create a branch, and open a pull request.

---

## 📄 License

This project is licensed under the MIT License. See the `LICENSE` file for details.

---

## 👤 Author

**Your Name**
- GitHub: [@YOUR_USERNAME](https://github.com/YOUR_USERNAME)
- LinkedIn: [your-linkedin-url](https://linkedin.com/in/your-profile)
- Email: your.email@example.com
