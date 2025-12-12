# Sketch-to-Color AI 🎨

**Sketch-to-Color** is a magical web application that transforms rough parent sketches (or photos!) into professional, high-quality vector coloring pages for kids using Google's Gemini 2.5 Flash model.

![App Screenshot](https://via.placeholder.com/800x400?text=Sketch-to-Color+Preview)

## ✨ Features

*   **Smart Transformation**: Turns "terrible" doodles into cute, "Peppa Pig" style professional vector art.
*   **Multimodal Input**: Draw directly on the canvas, upload an image, or snap a photo.
*   **Context Aware**: Describe your drawing (e.g., "A pig jumping in muddy puddles") to help the AI add details you missed.
*   **Interactive Coloring**: Click-to-fill coloring system for kids to enjoy the result immediately.
*   **Gallery System**: Save and load your masterpieces.
*   **Undo/Redo**: Full history support for the coloring phase.

## 🛠️ Tech Stack

*   **Frontend**: React 19, TypeScript, Vite logic
*   **Styling**: Tailwind CSS
*   **AI**: Google Gemini API (`gemini-2.5-flash`) for image-to-svg generation.
*   **Icons**: Lucide React

## 🚀 How to Run

1.  Clone the repository.
2.  Create a `.env` file with your Gemini API key:
    ```
    API_KEY=your_google_api_key_here
    ```
3.  Install dependencies and start:
    ```bash
    npm install
    npm start
    ```

## 🎨 Design Philosophy

Designed with a playful, chunky UI that is touch-friendly and resilient for use by parents and kids alike.

---
*Powered by Google Gemini*
