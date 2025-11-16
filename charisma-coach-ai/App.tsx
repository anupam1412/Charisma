import React, { useState, useCallback } from 'react';
import VideoUpload from './components/VideoUpload';
import AnalysisResults from './components/AnalysisResults';
import YouTubeInput from './components/YouTubeInput';
import LiveCoach from './components/LiveCoach';
import { analyzeVideoWithGemini } from './services/geminiService';
import type { AnalysisReport } from './types';

type Mode = 'upload' | 'youtube' | 'live';

const App: React.FC = () => {
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoSrc, setVideoSrc] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalysisReport | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<string>('');
  const [loadingProgress, setLoadingProgress] = useState<number | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>('upload');
  const [youtubeUrl, setYoutubeUrl] = useState<string>('');


  const handleFileSelect = useCallback((file: File) => {
    setVideoFile(file);
    const url = URL.createObjectURL(file);
    setVideoSrc(url);
    setAnalysisResult(null);
    setError(null);
  }, []);

  const handleAnalyze = async () => {
    if (mode === 'youtube' && youtubeUrl) {
        setError("Direct analysis from YouTube is not supported due to browser limitations. Please download the video and use the 'Upload File' option to analyze it.");
        return;
    }

    if (!videoFile) return;

    setIsLoading(true);
    setAnalysisResult(null);
    setError(null);
    setLoadingMessage("Starting analysis...");
    setLoadingProgress(undefined);

    const onProgress = (message: string, progress?: number) => {
        setLoadingMessage(message);
        setLoadingProgress(progress);
    };

    try {
      const result = await analyzeVideoWithGemini(videoFile, onProgress);
      setAnalysisResult(result);
    } catch (err) {
        if(err instanceof Error) {
            setError(err.message);
        } else {
            setError("An unexpected error occurred.");
        }
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleModeChange = (newMode: Mode) => {
    setMode(newMode);
    resetState();
  }

  const resetState = () => {
    setVideoFile(null);
    if(videoSrc) {
        URL.revokeObjectURL(videoSrc);
    }
    setVideoSrc(null);
    setAnalysisResult(null);
    setError(null);
    setIsLoading(false);
    setYoutubeUrl('');
  };
  
  const LoadingIndicator: React.FC = () => (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-80 flex flex-col items-center justify-center z-50">
        <svg className="animate-spin -ml-1 mr-3 h-10 w-10 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <p className="mt-4 text-lg">{loadingMessage}</p>
        {loadingProgress !== undefined && (
             <div className="w-64 bg-gray-700 rounded-full h-2.5 mt-2">
                <div className="bg-indigo-500 h-2.5 rounded-full" style={{ width: `${loadingProgress}%` }}></div>
            </div>
        )}
    </div>
  );
  
  const renderContent = () => {
      if (analysisResult) {
          return <AnalysisResults report={analysisResult} />;
      }
      
      if(mode === 'live') {
          return <LiveCoach />;
      }

      return (
         <div className="w-full max-w-2xl">
            {mode === 'upload' && (
                <VideoUpload onFileSelect={handleFileSelect} videoSrc={videoSrc} disabled={isLoading} />
            )}

            {mode === 'youtube' && (
                <>
                    <YouTubeInput url={youtubeUrl} setUrl={setYoutubeUrl} disabled={isLoading} />
                     <p className="text-sm text-yellow-400/80 mt-4 text-center max-w-md mx-auto p-3 bg-yellow-900/20 border border-yellow-700/30 rounded-lg">
                        <strong>Note:</strong> Direct analysis from YouTube is not supported due to browser limitations. Please download the video and use the "Upload File" option.
                    </p>
                </>
            )}
            
            {error && (
                <div className="mt-6 p-4 bg-red-500/20 text-red-300 border border-red-500 rounded-lg w-full max-w-2xl">
                    <p className="font-bold">Error</p>
                    <p className="text-sm">{error}</p>
                </div>
            )}
        </div>
      )
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans flex flex-col items-center p-4 md:p-8">
       {isLoading && <LoadingIndicator />}
      <header className="w-full max-w-5xl text-center mb-8">
        <h1 className="text-4xl md:text-5xl font-extrabold">
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-500">
            Charisma Coach AI
          </span>
        </h1>
        <p className="mt-2 text-gray-400">
          Get AI-powered feedback on your public speaking performance.
        </p>
      </header>
      
      <main className="w-full max-w-5xl flex-grow flex flex-col items-center">
          <div className="w-full max-w-2xl">
            <div className="flex justify-center mb-6 border-b border-gray-700">
              <button
                onClick={() => handleModeChange('upload')}
                disabled={isLoading}
                className={`px-4 py-2 text-lg font-medium transition-colors disabled:cursor-not-allowed ${mode === 'upload' ? 'text-indigo-400 border-b-2 border-indigo-400' : 'text-gray-400 hover:text-white'}`}
              >
                Upload File
              </button>
              <button
                onClick={() => handleModeChange('youtube')}
                disabled={isLoading}
                className={`px-4 py-2 text-lg font-medium transition-colors disabled:cursor-not-allowed ${mode === 'youtube' ? 'text-indigo-400 border-b-2 border-indigo-400' : 'text-gray-400 hover:text-white'}`}
              >
                From YouTube
              </button>
               <button
                onClick={() => handleModeChange('live')}
                disabled={isLoading}
                className={`px-4 py-2 text-lg font-medium transition-colors disabled:cursor-not-allowed ${mode === 'live' ? 'text-indigo-400 border-b-2 border-indigo-400' : 'text-gray-400 hover:text-white'}`}
              >
                Live Coaching
              </button>
            </div>
          </div>
          
        {renderContent()}
      </main>

      <footer className="w-full max-w-5xl mt-8 py-4">
        <div className="flex justify-center">
        {analysisResult ? (
          <button
              onClick={() => {
                  resetState();
                  setMode('upload');
              }}
              className="px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-opacity-75 transition-transform transform hover:scale-105"
            >
              Analyze Another Video
          </button>
        ) : mode !== 'live' && (
          <button
            onClick={handleAnalyze}
            disabled={isLoading || (mode === 'upload' && !videoFile) || (mode === 'youtube' && !youtubeUrl)}
            className="px-8 py-4 bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-lg font-bold rounded-lg shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed disabled:saturate-50 transition-all duration-300 transform hover:scale-105"
          >
            Analyze Charisma
          </button>
        )}
        </div>
      </footer>
    </div>
  );
};

export default App;
