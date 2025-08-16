# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Retrieval-Augmented Generation (RAG) system for course materials that uses FastAPI backend with ChromaDB vector storage and a vanilla HTML/CSS/JavaScript frontend. The system processes course documents, creates embeddings, and provides AI-powered responses using Anthropic's Claude API with tool-based search capabilities.

## Architecture

### Backend (Python/FastAPI)
- **FastAPI app** (`backend/app.py`): Main server with CORS, static file serving, and API endpoints
- **RAG System** (`backend/rag_system.py`): Core orchestrator managing all components
- **Vector Store** (`backend/vector_store.py`): ChromaDB interface for embeddings and metadata
- **Document Processor** (`backend/document_processor.py`): Handles course document parsing and chunking
- **AI Generator** (`backend/ai_generator.py`): Claude API integration with tool support
- **Session Manager** (`backend/session_manager.py`): Conversation history management
- **Search Tools** (`backend/search_tools.py`): Tool-based semantic search system
- **Configuration** (`backend/config.py`): Environment variables and settings

### Frontend
- **Static HTML/CSS/JS** (`frontend/`): Simple chat interface served by FastAPI
- **No build process** - direct file serving with cache-busting headers

### Data Models
- **Course, Lesson, CourseChunk** (`backend/models.py`): Data structures for course content

## Development Commands

### Environment Setup
```bash
# Install dependencies (requires Python 3.13+)
uv sync

# Set up environment variables
# Create .env file with: ANTHROPIC_API_KEY=your_key_here
```

### Running the Application
```bash
# Quick start (recommended)
chmod +x run.sh
./run.sh

# Manual start
cd backend && uv run uvicorn app:app --reload --port 8000
```

### Key URLs
- Web Interface: http://localhost:8000
- API Documentation: http://localhost:8000/docs

## Key Technical Details

### Vector Storage Strategy
- **Course metadata collection**: High-level course information for discovery
- **Course content collection**: Chunked course content for semantic search
- **Embedding model**: all-MiniLM-L6-v2 via SentenceTransformers
- **ChromaDB path**: `./chroma_db` (created automatically)

### Document Processing
- **Supported formats**: PDF, DOCX, TXT files in `docs/` folder
- **Chunk size**: 800 characters with 100 character overlap
- **Auto-loading**: Documents loaded on server startup
- **Duplicate prevention**: Existing course titles are skipped

### AI Integration
- **Model**: claude-sonnet-4-20250514
- **Tool-based search**: Uses function calling for semantic retrieval
- **Session management**: Conversation history (max 2 exchanges)
- **Response sources**: Extracted from tool search results

### API Endpoints
- `POST /api/query`: Main chat endpoint (QueryRequest → QueryResponse)
- `GET /api/courses`: Course statistics and analytics

## Configuration Files

### Core Config (`backend/config.py`)
- Chunk size: 800 chars, overlap: 100 chars
- Max search results: 5
- Max conversation history: 2 exchanges
- ChromaDB path: `./chroma_db`

### Dependencies (`pyproject.toml`)
- FastAPI, Uvicorn for web server
- ChromaDB for vector storage
- Anthropic SDK for Claude API
- SentenceTransformers for embeddings

## Development Notes

### Adding New Course Documents
- Place files in `docs/` folder (PDF/DOCX/TXT)
- Server auto-loads on startup
- Existing courses are skipped to prevent duplicates

### Frontend Development
- No build process required
- Files served with no-cache headers for development
- Cache-busting via query parameters (?v=9)

### Tool-Based Search Architecture
- Search functionality implemented as Claude function tools
- `CourseSearchTool` handles semantic search queries
- `ToolManager` orchestrates tool registration and execution
- Sources automatically extracted from tool responses
- always use uv and not pip