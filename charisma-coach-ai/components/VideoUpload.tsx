
import React, { useRef } from 'react';

interface VideoUploadProps {
  onFileSelect: (file: File) => void;
  videoSrc: string | null;
  disabled: boolean;
}

const UploadIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-gray-500 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
    </svg>
);


const VideoUpload: React.FC<VideoUploadProps> = ({ onFileSelect, videoSrc, disabled }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onFileSelect(file);
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (disabled) return;
    const file = event.dataTransfer.files?.[0];
    if (file && file.type.startsWith('video/')) {
      onFileSelect(file);
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
  };
  
  const handleClick = () => {
    if(!disabled) {
        fileInputRef.current?.click();
    }
  }

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div 
        onClick={handleClick}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        className={`relative border-2 border-dashed border-gray-600 rounded-lg p-6 text-center cursor-pointer hover:border-indigo-500 transition-colors duration-300 ${disabled ? 'cursor-not-allowed opacity-50' : ''}`}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="video/*"
          className="hidden"
          disabled={disabled}
        />
        {videoSrc ? (
          <video src={videoSrc} controls className="w-full h-auto rounded-md aspect-video object-cover"></video>
        ) : (
          <div className="flex flex-col items-center justify-center h-48">
            <UploadIcon />
            <p className="text-gray-400">
              <span className="font-semibold text-indigo-400">Click to upload</span> or drag and drop a video
            </p>
            <p className="text-xs text-gray-500 mt-1">MP4, MOV, or WEBM</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default VideoUpload;
