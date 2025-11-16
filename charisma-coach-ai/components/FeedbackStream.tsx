import React from 'react';
import type { RealtimeFeedback } from '../types';

interface FeedbackStreamProps {
    feedbackItems: RealtimeFeedback[];
}

const BodyLanguageIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
);

const HandGesturesIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M7 11.5V14m0-2.5v-6a1.5 1.5 0 113 0m-3 6a1.5 1.5 0 00-3 0v2a7.5 7.5 0 0015 0v-5a1.5 1.5 0 00-3 0m-6-3V11m0-5.5v-1a1.5 1.5 0 013 0v1m0 0V11m0-5.5a1.5 1.5 0 013 0v3m0 0V11" />
    </svg>
);

const FacialExpressionsIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

const VocalVarietyIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.636 5.636a9 9 0 0112.728 0M8.464 15.536a5 5 0 010-7.072" />
    </svg>
);

const categoryInfo: { [key: string]: { icon: React.ReactNode; color: string } } = {
  'Body Language': { icon: <BodyLanguageIcon />, color: 'text-blue-400' },
  'Hand Gestures': { icon: <HandGesturesIcon />, color: 'text-green-400' },
  'Facial Expressions': { icon: <FacialExpressionsIcon />, color: 'text-yellow-400' },
  'Vocal Variety': { icon: <VocalVarietyIcon />, color: 'text-purple-400' },
};

const FeedbackCard: React.FC<{ item: RealtimeFeedback }> = ({ item }) => {
    const info = categoryInfo[item.category] || { icon: <div className="h-5 w-5" />, color: 'text-gray-400' };
    return (
        <div className="bg-gray-800/80 backdrop-blur-sm border border-gray-700 rounded-lg p-4 animate-fade-in-up">
            <div className="flex items-center mb-2">
                <div className={`mr-3 ${info.color}`}>
                    {info.icon}
                </div>
                <h4 className={`font-semibold ${info.color}`}>{item.category}</h4>
            </div>
            <p className="text-gray-300">{item.feedback}</p>
        </div>
    );
};

const FeedbackStream: React.FC<FeedbackStreamProps> = ({ feedbackItems }) => {
    return (
        <div className="w-full h-full bg-gray-900/50 border border-gray-700 rounded-lg p-4 flex flex-col">
            <h3 className="text-xl font-bold text-indigo-400 mb-4 text-center">Live Feedback</h3>
            <div className="flex-grow overflow-y-auto space-y-4 pr-2">
                {feedbackItems.length === 0 && (
                    <div className="flex items-center justify-center h-full text-gray-500">
                        <p>Waiting for feedback...</p>
                    </div>
                )}
                {feedbackItems.map((item) => (
                    <FeedbackCard key={item.id} item={item} />
                ))}
            </div>
        </div>
    );
};

export default FeedbackStream;
