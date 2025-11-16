import React, { useState, useRef, useCallback } from 'react';
import { analyzeRealtimeSnippet } from '../services/geminiService';
import type { RealtimeFeedback } from '../types';
import FeedbackStream from './FeedbackStream';
import ScriptDisplay from './ScriptDisplay';

const ANALYSIS_INTERVAL = 10000; // 10 seconds

const DEFAULT_SCRIPT = `Good morning, everyone. Today, I want to talk about the future. Not a distant, abstract future, but the one we are building right now, with every idea, every line of code, and every conversation.

Innovation isn't a single spark of genius. It's the relentless pursuit of 'what if'. It's about having the courage to challenge the status quo, to ask difficult questions, and to embrace failure not as an endpoint, but as a crucial part of the learning process.

Remember, the path to breakthrough is paved with persistence. So, let's be bold, let's be curious, and together, let's build a future that inspires.`;

const LiveCoach: React.FC = () => {
    const [isSessionActive, setIsSessionActive] = useState(false);
    const [feedback, setFeedback] = useState<RealtimeFeedback[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [scriptText, setScriptText] = useState<string>(DEFAULT_SCRIPT);

    const videoRef = useRef<HTMLVideoElement>(null);
    const mediaStreamRef = useRef<MediaStream | null>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);

    const captureFrames = useCallback((): string[] => {
        const frames: string[] = [];
        const video = videoRef.current;
        if (!video || video.videoHeight === 0) return frames;

        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const context = canvas.getContext('2d');

        if (!context) return frames;
        
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        frames.push(canvas.toDataURL('image/jpeg', 0.8));
        
        return frames;
    }, []);

    const runAnalysis = useCallback(async (audioBlob: Blob) => {
        if (isProcessing) return;

        const frames = captureFrames();
        if(frames.length === 0) {
            return;
        }

        setIsProcessing(true);
        try {
            const result = await analyzeRealtimeSnippet(frames, audioBlob);
            setFeedback(prev => [...prev, { ...result, id: Date.now().toString() }]);
            setError(null);
        } catch (err) {
            console.error("Real-time analysis failed:", err);
            // Avoid flooding UI with repeated errors, log to console instead.
        } finally {
            setIsProcessing(false);
        }

    }, [captureFrames, isProcessing]);

    const handleStartSession = async () => {
        setError(null);
        setFeedback([]);
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
            mediaStreamRef.current = stream;
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
            }

            mediaRecorderRef.current = new MediaRecorder(stream);
            mediaRecorderRef.current.ondataavailable = (event) => {
                if(event.data.size > 0) {
                    runAnalysis(event.data);
                }
            };
            
            // Start recording and trigger ondataavailable every ANALYSIS_INTERVAL milliseconds
            mediaRecorderRef.current.start(ANALYSIS_INTERVAL);
            
            setIsSessionActive(true);
        } catch (err) {
            setError("Could not access camera or microphone. Please check permissions.");
            console.error(err);
        }
    };

    const handleStopSession = () => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
            mediaRecorderRef.current.stop();
        }
        if (mediaStreamRef.current) {
            mediaStreamRef.current.getTracks().forEach(track => track.stop());
        }
        setIsSessionActive(false);
        setIsProcessing(false);
    };

    return (
        <div className="w-full max-w-5xl mx-auto p-4 md:p-6 space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-4">
                     <div className="aspect-video w-full bg-gray-800 rounded-lg overflow-hidden border-2 border-gray-700 relative">
                        <video ref={videoRef} autoPlay muted className="w-full h-full object-cover transform scaleX-[-1]"></video>
                        {!isSessionActive && (
                            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                                <p className="text-gray-400">Your camera feed will appear here</p>
                            </div>
                        )}
                        {isProcessing && (
                            <div className="absolute bottom-4 right-4 bg-black/50 text-white px-3 py-1 rounded-full text-sm flex items-center">
                                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Analyzing...
                            </div>
                        )}
                    </div>
                    <ScriptDisplay 
                        scriptText={scriptText} 
                        setScriptText={setScriptText}
                        isSessionActive={isSessionActive}
                    />
                    <div className="flex justify-center">
                        {!isSessionActive ? (
                            <button onClick={handleStartSession} className="px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-400 transition-transform transform hover:scale-105">
                                Start Live Session
                            </button>
                        ) : (
                             <button onClick={handleStopSession} className="px-6 py-3 bg-red-600 text-white font-semibold rounded-lg shadow-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-400 transition-transform transform hover:scale-105">
                                Stop Session
                            </button>
                        )}
                    </div>
                </div>
                <div className="lg:col-span-1 h-[60vh]">
                    <FeedbackStream feedbackItems={feedback} />
                </div>
            </div>
             {error && (
                <div className="mt-4 p-3 bg-red-500/20 text-red-300 border border-red-500 rounded-lg text-sm">
                    <p><span className="font-bold">Error:</span> {error}</p>
                </div>
            )}
        </div>
    );
};

export default LiveCoach;