import React from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import type { AnalysisReport, Score } from '../types';

interface AnalysisResultsProps {
  report: AnalysisReport;
}

// --- Icons for Score Cards ---
const BodyLanguageIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
);

const HandGesturesIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M7 11.5V14m0-2.5v-6a1.5 1.5 0 113 0m-3 6a1.5 1.5 0 00-3 0v2a7.5 7.5 0 0015 0v-5a1.5 1.5 0 00-3 0m-6-3V11m0-5.5v-1a1.5 1.5 0 013 0v1m0 0V11m0-5.5a1.5 1.5 0 013 0v3m0 0V11" />
    </svg>
);

const FacialExpressionsIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

const VocalVarietyIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.636 5.636a9 9 0 0112.728 0M8.464 15.536a5 5 0 010-7.072" />
    </svg>
);

const categoryIcons: { [key: string]: React.ReactNode } = {
  'Body Language': <BodyLanguageIcon />,
  'Hand Gestures': <HandGesturesIcon />,
  'Facial Expressions': <FacialExpressionsIcon />,
  'Vocal Variety': <VocalVarietyIcon />,
};

// --- Helper to determine rating color and text ---
const getRating = (score: number) => {
  if (score >= 8) return { text: 'Excellent', color: 'text-green-400', gradientFrom: 'from-green-500', gradientTo: 'to-green-400' };
  if (score >= 5) return { text: 'Good', color: 'text-yellow-400', gradientFrom: 'from-yellow-500', gradientTo: 'to-yellow-400' };
  return { text: 'Needs Improvement', color: 'text-red-400', gradientFrom: 'from-red-500', gradientTo: 'to-red-400' };
};

const ScoreCard: React.FC<{ scoreItem: Score }> = ({ scoreItem }) => {
  const rating = getRating(scoreItem.score);
  
  return (
    <div className="p-5 rounded-xl bg-gray-800 border border-gray-700 transition-all duration-300 hover:border-indigo-500 hover:shadow-lg hover:-translate-y-1">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-full bg-gray-900/50 ${rating.color}`}>
             {categoryIcons[scoreItem.category] || <div className="h-6 w-6" />}
          </div>
          <h3 className="text-lg font-semibold text-white">{scoreItem.category}</h3>
        </div>
        <p className={`text-2xl font-bold ${rating.color}`}>{scoreItem.score}<span className="text-base text-gray-400">/10</span></p>
      </div>
      
      <div className="mb-3">
         <div className="w-full bg-gray-700 rounded-full h-3">
          <div 
            className={`h-3 rounded-full bg-gradient-to-r ${rating.gradientFrom} ${rating.gradientTo}`} 
            style={{ width: `${scoreItem.score * 10}%`, transition: 'width 0.5s ease-in-out' }}
          ></div>
        </div>
        <div className={`text-right text-sm font-medium mt-1 ${rating.color}`}>{rating.text}</div>
      </div>
      
      <p className="text-gray-300 text-sm">{scoreItem.feedback}</p>
    </div>
  );
};


const AnalysisResults: React.FC<AnalysisResultsProps> = ({ report }) => {
  const chartData = report.scores.map(s => ({
    subject: s.category,
    score: s.score,
    fullMark: 10,
  }));

  return (
    <div className="w-full max-w-5xl mx-auto p-4 md:p-6 space-y-8 animate-fade-in">
      <div>
        <h2 className="text-2xl font-bold text-center text-indigo-400 mb-2">Analysis Report</h2>
        <p className="text-center text-gray-400 max-w-3xl mx-auto">{report.overallFeedback}</p>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
        <div className="w-full h-80 md:h-96 bg-gray-800/50 p-4 rounded-lg border border-gray-700">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData}>
              <PolarGrid stroke="#4A5568" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#A0AEC0' }} />
              <PolarRadiusAxis angle={30} domain={[0, 10]} tick={{ fill: 'none' }} axisLine={{ stroke: 'none' }}/>
              <Radar name="Score" dataKey="score" stroke="#818CF8" fill="#818CF8" fillOpacity={0.6} />
              <Tooltip
                contentStyle={{ backgroundColor: '#1A202C', border: '1px solid #4A5568', borderRadius: '0.5rem' }}
                labelStyle={{ color: '#E2E8F0' }}
              />
              <Legend wrapperStyle={{ color: '#A0AEC0' }}/>
            </RadarChart>
          </ResponsiveContainer>
        </div>
        <div className="space-y-4">
          {report.scores.map((scoreItem, index) => (
            <ScoreCard key={index} scoreItem={scoreItem} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default AnalysisResults;