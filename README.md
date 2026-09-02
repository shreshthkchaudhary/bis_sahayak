# BIS Sahayak 🇮🇳

**An AI-Powered Intelligent Assistant for Indian Standards and BIS Services**

> **Problem Statement:** PS13  
> **Theme:** AI/ML in Governance & Standardisation  

## 📖 Overview

The Bureau of Indian Standards (BIS) manages thousands of standards, certification schemes, and hallmarking rules. For MSMEs, startups, students, and general consumers, navigating these extensive portals and PDF documents can be incredibly time-consuming and confusing. 

**BIS Sahayak** is an AI-powered conversational assistant designed to bridge this gap. It allows users to ask questions in plain language and instantly retrieves accurate, context-aware, and **source-backed** information regarding Indian Standards and BIS services.

---

## ✨ Features

- **Source-Grounded Answers (No Hallucinations):** Uses a Retrieval-Augmented Generation (RAG) pattern. Every answer is grounded in an actual BIS document, and the exact clause/document ID is cited.
- **Strict Fallback Handling:** If the assistant cannot find the answer within the authorized knowledge base, it refuses to guess and clearly states the limitation, ensuring high-stakes standards information is never fabricated.
- **User-Friendly Chat Interface:** A sleek, accessible, WhatsApp-style interface with a government/standards aesthetic.
- **Multilingual Support Ready:** Designed to handle queries in plain English and "Hinglish" to cater to a broader Indian demographic.

## 🛠️ Tech Stack (Frontend Prototype)

- **Framework:** React + Vite
- **Styling:** Vanilla CSS with custom design tokens (Deep Teal/Navy, Ivory, Brass accents)
- **Icons:** `lucide-react`
- **Architecture Mock:** Simulates a vector database (Chroma/Pinecone) retrieval system and LLM (Claude/OpenAI) generation entirely in the browser for instant demo capabilities.

---

## 🚀 How It Works (RAG Architecture)

While this specific repository hosts the frontend prototype, the full theoretical architecture follows the RAG (Retrieval-Augmented Generation) pattern:

1. **Data Collection:** BIS PDF documents (Certification schemes, Hallmarking FAQs, etc.) are parsed.
2. **Chunking & Embedding:** Text is chunked and embedded using models (like `sentence-transformers`) and stored in a Vector DB.
3. **Retrieval:** User queries are tokenized/embedded to find the top relevant chunks via cosine similarity.
4. **Generation:** Retrieved context + User Query is sent to an LLM with a strict prompt: *"Answer ONLY using the following context. Cite the document. If not found, say so."*

*Note: In this prototype, Step 2 & 3 are simulated using a local token-matching keyword function against a hardcoded sample knowledge base, and Step 4 is mocked to allow seamless deployment without requiring live API keys.*

---

## 💻 Running Locally

To run this project on your local machine:

### 1. Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed on your system.

### 2. Installation
Clone the repository and install the dependencies:

```bash
# Install dependencies
npm install
```

### 3. Start the Development Server
```bash
# Start the Vite server
npm run dev
```
Open your browser and navigate to `http://localhost:5173/` to interact with the assistant.

### 4. Build for Production
To generate a static build that can be hosted anywhere (Vercel, Netlify, GitHub Pages):
```bash
npm run build
```
The compiled files will be located in the `dist/` directory.

---

## 🏆 Hackathon Scope & Deliverables

This repository serves as the frontend deliverable for the hackathon MVP, showcasing:
- The chat interface with source citations.
- 8-document sample knowledge base.
- Demonstrable fallback/refusal behavior for out-of-scope queries (e.g., asking about FSSAI vs BIS).
- Responsive UI design.

## 🤝 Contributing

This project is created as a hackathon prototype for PS13. Feel free to fork and expand the knowledge base, connect a real Vector DB, or plug in your own Anthropic/OpenAI API keys!
