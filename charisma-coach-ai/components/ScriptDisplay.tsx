import React from 'react';

interface ScriptDisplayProps {
  scriptText: string;
  setScriptText: (text: string) => void;
  isSessionActive: boolean;
}

const ScriptDisplay: React.FC<ScriptDisplayProps> = ({ scriptText, setScriptText, isSessionActive }) => {
  return (
    <div className="w-full bg-gray-800 rounded-lg border-2 border-gray-700 p-4">
      <h3 className="text-lg font-semibold text-indigo-400 mb-3">Your Script</h3>
      {isSessionActive ? (
        <div 
          className="h-48 overflow-y-auto p-3 text-gray-300 text-lg leading-relaxed font-serif bg-gray-900/50 rounded-md"
          aria-label="Practice script"
        >
          {scriptText.split('\n').map((line, index) => (
            <p key={index} className="mb-2">{line || '\u00A0'}</p> // Use non-breaking space for empty lines
          ))}
        </div>
      ) : (
        <textarea
          value={scriptText}
          onChange={(e) => setScriptText(e.target.value)}
          placeholder="Enter your script here..."
          className="w-full h-48 p-3 bg-gray-900/50 text-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
          aria-label="Script input"
        />
      )}
    </div>
  );
};

export default ScriptDisplay;
