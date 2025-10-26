
import React from 'react';

interface FeedbackDisplayProps {
  message: string;
  isCorrect: boolean;
}

const FeedbackDisplay: React.FC<FeedbackDisplayProps> = ({ message, isCorrect }) => {
  const bgColor = isCorrect ? 'bg-green-100' : 'bg-red-100';
  const textColor = isCorrect ? 'text-green-700' : 'text-red-700';
  const icon = isCorrect ? '✅' : '❌';

  return (
    <div className={`w-full max-w-md p-4 rounded-xl shadow-md ${bgColor} transition-opacity duration-300`}>
      <p className={`text-center font-semibold text-lg ${textColor}`}>
        <span className="mr-2">{icon}</span>
        {message}
      </p>
    </div>
  );
};

export default FeedbackDisplay;
