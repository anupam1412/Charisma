import { GoogleGenAI, Type } from "@google/genai";
import type { AnalysisReport, RealtimeFeedback } from "../types";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

// --- Singleton AudioContext ---
const getAudioContext = (() => {
    let audioCtx: AudioContext | null = null;
    return () => {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        }
        return audioCtx;
    };
})();


// --- Schemas ---

const analysisSchema = {
  type: Type.OBJECT,
  properties: {
    scores: {
      type: Type.ARRAY,
      description: "Array of scores for different categories.",
      items: {
        type: Type.OBJECT,
        properties: {
          category: {
            type: Type.STRING,
            description: "The category being scored (e.g., 'Body Language', 'Hand Gestures', 'Facial Expressions', 'Vocal Variety')."
          },
          score: {
            type: Type.NUMBER,
            description: "The score from 1 to 10 for the category."
          },
          feedback: {
            type: Type.STRING,
            description: "Specific, actionable feedback for this category."
          }
        },
         required: ["category", "score", "feedback"]
      }
    },
    overallFeedback: {
      type: Type.STRING,
      description: "A summary of the analysis with overall recommendations for improvement."
    }
  },
  required: ["scores", "overallFeedback"]
};

const realTimeFeedbackSchema = {
    type: Type.OBJECT,
    properties: {
        category: {
            type: Type.STRING,
            description: "The category of the feedback (e.g., 'Body Language', 'Vocal Variety')."
        },
        feedback: {
            type: Type.STRING,
            description: "A single, concise, actionable piece of feedback for the user."
        }
    },
    required: ["category", "feedback"]
};


function base64ToGenerativePart(base64: string, mimeType: string) {
  return {
    inlineData: {
      data: base64.split(',')[1],
      mimeType
    },
  };
}

// --- Audio Processing Helpers ---

function writeString(view: DataView, offset: number, string: string) {
    for (let i = 0; i < string.length; i++) {
        view.setUint8(offset + i, string.charCodeAt(i));
    }
}

function audioBufferToWav(aBuffer: AudioBuffer): ArrayBuffer {
    const numOfChan = aBuffer.numberOfChannels;
    const samps = aBuffer.length;
    const sampleRate = aBuffer.sampleRate;
    const buffer = new ArrayBuffer(44 + samps * numOfChan * 2);
    const view = new DataView(buffer);

    // RIFF chunk descriptor
    writeString(view, 0, 'RIFF');
    view.setUint32(4, 36 + samps * numOfChan * 2, true);
    writeString(view, 8, 'WAVE');
    // FMT sub-chunk
    writeString(view, 12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, numOfChan, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2 * numOfChan, true);
    view.setUint16(32, numOfChan * 2, true);
    view.setUint16(34, 16, true);
    // data sub-chunk
    writeString(view, 36, 'data');
    view.setUint32(40, samps * numOfChan * 2, true);

    const channels = [];
    for (let i = 0; i < numOfChan; i++) {
        channels.push(aBuffer.getChannelData(i));
    }

    let offset = 44;
    for (let i = 0; i < samps; i++) {
        for (let j = 0; j < numOfChan; j++) {
            const s = Math.max(-1, Math.min(1, channels[j][i]));
            view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
            offset += 2;
        }
    }
    return buffer;
}

function encodeBase64(arrayBuffer: ArrayBuffer): string {
    let binary = '';
    const bytes = new Uint8Array(arrayBuffer);
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
}

const audioBlobToWavBase64 = async (blob: Blob): Promise<string> => {
    const audioContext = getAudioContext();
    const arrayBuffer = await blob.arrayBuffer();
    const decodedAudioBuffer = await audioContext.decodeAudioData(arrayBuffer);
    const wavBuffer = audioBufferToWav(decodedAudioBuffer);
    return encodeBase64(wavBuffer);
};


const extractFramesAndAudioFromVideo = async (videoFile: File, onProgress: (message: string, progress: number) => void): Promise<{ frames: string[], audioBase64: string | null }> => {
    return new Promise((resolve, reject) => {
        const video = document.createElement('video');
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        const frames: string[] = [];
        const NUM_FRAMES = 15;

        video.preload = 'metadata';
        video.src = URL.createObjectURL(videoFile);
        video.muted = true;
        
        video.onloadedmetadata = async () => {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            
            const duration = video.duration;
            const interval = duration / NUM_FRAMES;
            let capturedFrames = 0;

            const captureFrame = async (time: number) => {
                return new Promise<void>((resolveFrame) => {
                    video.currentTime = time;
                    video.onseeked = () => {
                        if(context) {
                            context.drawImage(video, 0, 0, canvas.width, canvas.height);
                            frames.push(canvas.toDataURL('image/jpeg'));
                        }
                        capturedFrames++;
                        // Frame extraction is ~80% of the processing job
                        onProgress("Extracting frames...", Math.round((capturedFrames / NUM_FRAMES) * 80));
                        resolveFrame();
                    };
                });
            };

            for (let i = 0; i < NUM_FRAMES; i++) {
                await captureFrame(i * interval);
            }

            // Audio Extraction
            onProgress("Extracting audio...", 80);
            try {
                const audioContext = getAudioContext();
                const response = await fetch(URL.createObjectURL(videoFile));
                const videoData = await response.arrayBuffer();
                const decodedAudioBuffer = await audioContext.decodeAudioData(videoData);
                const wavBuffer = audioBufferToWav(decodedAudioBuffer);
                const audioBase64 = encodeBase64(wavBuffer);
                onProgress("Audio extracted", 100);
                URL.revokeObjectURL(video.src);
                resolve({ frames, audioBase64 });
            } catch (error) {
                console.warn("Could not extract audio, proceeding with video-only analysis.", error);
                onProgress("Audio not found", 100);
                URL.revokeObjectURL(video.src);
                resolve({ frames, audioBase64: null });
            }
        };

        video.onerror = (error) => {
            URL.revokeObjectURL(video.src);
            reject(`Error loading video: ${error}`);
        };
    });
};


export const analyzeVideoWithGemini = async (videoFile: File, onProgress: (message: string, progress?: number) => void): Promise<AnalysisReport> => {
    try {
        const { frames, audioBase64 } = await extractFramesAndAudioFromVideo(videoFile, (message, progress) => {
             onProgress(message, progress);
        });

        onProgress("Analyzing with AI...", undefined);
        const imageParts = frames.map(frame => base64ToGenerativePart(frame, 'image/jpeg'));
        
        const promptParts: (object)[] = [ ...imageParts ];

        if (audioBase64) {
            promptParts.unshift({ text: "You are an expert public speaking and charisma coach. Analyze the provided sequence of images from a speech, and the accompanying audio. Evaluate the speaker's performance based on four categories: Body Language, Hand Gestures, Facial Expressions, and Vocal Variety. For Vocal Variety, analyze the speaker's tone, pace, volume, and clarity based on the provided audio. For the other categories, use the images. For each category, provide a score from 1 to 10 and detailed, actionable feedback for improvement. Also, provide a final summary with overall recommendations. Structure your response according to the provided JSON schema." });
            promptParts.push({
                inlineData: {
                    data: audioBase64,
                    mimeType: 'audio/wav'
                }
            });
        } else {
            promptParts.unshift({ text: "You are an expert public speaking and charisma coach. Analyze the provided sequence of images from a speech. No audio was provided, so only analyze visual aspects. Evaluate the speaker's performance based on three categories: Body Language, Hand Gestures, and Facial Expressions. For each category, provide a score from 1 to 10 and detailed, actionable feedback for improvement. Also, provide a final summary with overall recommendations. Structure your response according to the provided JSON schema." });
        }
        
        const prompt = {
            contents: [{ parts: promptParts }]
        };

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt.contents,
            config: {
                responseMimeType: "application/json",
                responseSchema: analysisSchema
            }
        });

        onProgress("Processing results...", undefined);
        const jsonText = response.text.trim();
        const result = JSON.parse(jsonText) as AnalysisReport;
        
        return result;

    } catch (error) {
        console.error("Error during video analysis:", error);
        if (error instanceof Error) {
            throw new Error(`Analysis failed: ${error.message}`);
        }
        throw new Error("An unknown error occurred during analysis.");
    }
};


export const analyzeRealtimeSnippet = async (frames: string[], audioBlob: Blob): Promise<Omit<RealtimeFeedback, 'id'>> => {
    try {
        const audioBase64 = await audioBlobToWavBase64(audioBlob);

        const imageParts = frames.map(frame => base64ToGenerativePart(frame, 'image/jpeg'));
        const promptParts: (object)[] = [
             { text: "You are a charisma coach providing real-time feedback. Based on the last 10 seconds of video frames and audio, provide one brief, actionable tip for the speaker. Focus on body language, gestures, facial expression, or vocal variety. Be concise and encouraging. Structure your response according to the provided JSON schema." },
            ...imageParts,
            {
                inlineData: {
                    data: audioBase64,
                    mimeType: 'audio/wav'
                }
            }
        ];
        
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: [{ parts: promptParts }],
            config: {
                responseMimeType: "application/json",
                responseSchema: realTimeFeedbackSchema
            }
        });

        const jsonText = response.text.trim();
        const result = JSON.parse(jsonText);
        return result;

    } catch (error) {
        console.error("Error during real-time snippet analysis:", error);
        if (error instanceof Error) {
            throw new Error(`Real-time analysis failed: ${error.message}`);
        }
        throw new Error("An unknown error occurred during real-time analysis.");
    }
};