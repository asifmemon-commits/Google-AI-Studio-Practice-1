
import React from 'react';

interface ScoreboardProps {
  currentQuestion: number;
  totalQuestions: number;
  score: number;
}

const Scoreboard: React.FC<ScoreboardProps> = ({ currentQuestion, totalQuestions, score }) => {
  return (
    <div className="w-full max-w-md bg-white/50 backdrop-blur-sm rounded-xl shadow-lg p-4 text-center">
      <p className="text-xl md:text-2xl font-bold text-blue-800">
        Question {currentQuestion} of {totalQuestions} | <span className="text-yellow-500">Score: {score}</span>
      </p>
    </div>
  );
};

export default Scoreboard;
