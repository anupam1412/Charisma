# Charisma Coach AI

![Charisma Coach AI Demo](https://storage.googleapis.com/aai-web-samples/apps/charisma-coach/charisma-coach-demo.gif)

An AI-powered web application designed to help you improve your public speaking and presentation skills. Get instant, detailed feedback on your charisma by analyzing your body language, gestures, facial expressions, and vocal variety.

## ✨ Features

-   **Comprehensive Analysis:** Upload a video of your speech and receive a detailed report with scores (1-10) and actionable feedback across key charismatic categories.
-   **Live Coaching Mode:** Practice in real-time! Get live, continuous feedback from an AI coach as you speak to your webcam.
-   **Integrated Teleprompter:** Use the built-in script display to practice your speech while receiving live feedback, just like a professional setup.
-   **Vocal Variety Analysis:** The AI listens to your tone, pace, and volume to provide feedback on your vocal delivery (available in video upload mode).
-   **Data Visualization:** An interactive radar chart provides a clear, at-a-glance summary of your strengths and areas for improvement.
-   **Secure & Private:** All processing happens in the browser and through the Gemini API. Your video files are not stored on any server.

## 🚀 How to Use

The application has three main modes.

### 1. Analyze a Video File

This is the most comprehensive analysis mode, perfect for reviewing a recorded practice session or a past talk.

1.  **Select the "Upload File" tab.**
2.  **Upload your video:** Click the upload area to select a video file, or simply drag and drop it.
3.  **Start the analysis:** Click the "Analyze Charisma" button. The app will show its progress as it extracts frames and audio.
4.  **Review your report:** Once complete, you'll see a detailed report with your scores, feedback, and an overall summary.

![Analysis Report](https://storage.googleapis.com/aai-web-samples/apps/charisma-coach/analysis-report-screenshot.png)

### 2. Live Coaching Session

Practice your speech and get real-time tips to make adjustments on the fly.

1.  **Select the "Live Coaching" tab.**
2.  **(Optional) Prepare your script:** You can edit the pre-filled example script or paste your own text into the script box.
3.  **Start the session:** Click "Start Live Session." Your browser will ask for permission to use your camera and microphone.
4.  **Begin speaking!** As you present, the AI will analyze 10-second snippets and provide feedback in the "Live Feedback" panel on the right.
5.  **Stop the session:** When you're finished, click "Stop Session." You can then review all the feedback you received.

![Live Coaching Interface](https://storage.googleapis.com/aai-web-samples/apps/charisma-coach/live-coach-screenshot.png)

### 3. From YouTube

While direct analysis from a YouTube URL is not supported due to browser security restrictions, you can still analyze YouTube content.

1.  Download the YouTube video to your computer using a third-party service.
2.  Follow the steps in the **"Analyze a Video File"** section above to upload and analyze the downloaded video.

## 🛠️ Tech Stack

-   **Frontend:** [React](https://react.dev/), [TypeScript](https://www.typescriptlang.org/), [Tailwind CSS](https://tailwindcss.com/)
-   **AI Model:** [Google Gemini API](https://ai.google.dev/) (`gemini-2.5-flash`) for multimodal analysis.
-   **Charts:** [Recharts](https://recharts.org/) for data visualization.
-   **Hosting:** Deployed as a static web application.

## ⚙️ Running Locally

To run this project on your local machine, follow these steps:

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/your-username/charisma-coach-ai.git
    cd charisma-coach-ai
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Set up environment variables:**
    -   Get an API key from [Google AI Studio](https://aistudio.google.com/).
    -   Create a file named `.env.local` in the root of the project.
    -   Add your API key to the file:
        ```
        VITE_API_KEY=YOUR_GEMINI_API_KEY
        ```

4.  **Start the development server:**
    ```bash
    npm run dev
    ```
    The application should now be running on `http://localhost:5173` (or another port if 5173 is in use).

## 🤝 Contributing

Contributions are welcome! If you have ideas for new features, bug fixes, or improvements, please feel free to:
1.  Fork the repository.
2.  Create a new branch (`git checkout -b feature/your-feature-name`).
3.  Make your changes.
4.  Commit your changes (`git commit -m 'Add some feature'`).
5.  Push to the branch (`git push origin feature/your-feature-name`).
6.  Open a Pull Request.

## 📄 License

This project is licensed under the MIT License.
