import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Question, GameState } from './types';
import { TOTAL_QUESTIONS } from './constants';
import Scoreboard from './components/Scoreboard';
import QuestionDisplay from './components/QuestionDisplay';
import FeedbackDisplay from './components/FeedbackDisplay';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>('start');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [userAnswer, setUserAnswer] = useState<string[]>([]);
  const [userCarry, setUserCarry] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{ message: string; isCorrect: boolean } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const answerInputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const carryInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const generateQuestions = useCallback(() => {
    const newQuestions: Question[] = [];
    for (let i = 0; i < TOTAL_QUESTIONS; i++) {
      const num1 = Math.floor(Math.random() * 90) + 10;
      const num2 = Math.floor(Math.random() * 90) + 10;
      newQuestions.push({ num1, num2, answer: num1 + num2 });
    }
    setQuestions(newQuestions);
  }, []);

  useEffect(() => {
    generateQuestions();
  }, [generateQuestions]);
  
  // Effect to handle new questions
  useEffect(() => {
    if (gameState === 'playing' && questions.length > 0 && !isSubmitting) {
        const q = questions[currentQuestionIndex];
        if (!q) return;
        const answerLen = String(q.answer).length;
        const maxLen = Math.max(String(q.num1).length, String(q.num2).length, answerLen);
        const carryLen = maxLen > 1 ? maxLen - 1 : 0;
        
        setUserAnswer(Array(answerLen).fill(''));
        setUserCarry(Array(carryLen).fill(''));
        
        answerInputRefs.current = [];
        carryInputRefs.current = [];
        
        setTimeout(() => {
            if (answerInputRefs.current.length > 0) {
                answerInputRefs.current[answerInputRefs.current.length - 1]?.focus();
            }
        }, 100);
    }
  }, [currentQuestionIndex, gameState, isSubmitting, questions]);

  const handleStartGame = () => {
    setGameState('playing');
  };

  const handlePlayAgain = () => {
    generateQuestions();
    setScore(0);
    setCurrentQuestionIndex(0);
    setFeedback(null);
    setIsSubmitting(false);
    setGameState('playing');
  };
  
  const handleCarryChange = (index: number, value: string) => {
    if (!/^[0-9]$/.test(value) && value !== '') return;

    const newCarry = [...userCarry];
    newCarry[index] = value;
    setUserCarry(newCarry);

    // Focus the answer box in the column to the right of the carry
    // carry[i] is for the column of answer[i]
    if (value) {
      answerInputRefs.current[index]?.focus();
    }
  };
  
  const handleAnswerChange = (index: number, value: string) => {
    if (!/^[0-9]$/.test(value) && value !== '') return;

    const newAnswer = [...userAnswer];
    newAnswer[index] = value;
    setUserAnswer(newAnswer);

    // After entering an answer digit, move focus to the carry box for this column
    // The carry for answer[i] is at carry[i-1]
    if (value && index > 0) {
      carryInputRefs.current[index - 1]?.focus();
    }
  };
  
  const handleCarryKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    // On backspace in empty carry, move to answer box to the right
    if (e.key === 'Backspace' && userCarry[index] === '') {
      answerInputRefs.current[index + 1]?.focus();
    }
  };
  
  const handleAnswerKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    // On backspace in empty answer box, move to carry box above and to the left
    if (e.key === 'Backspace' && userAnswer[index] === '' && index > 0) {
        carryInputRefs.current[index-1]?.focus();
    }
  };


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (userAnswer.includes('') || isSubmitting) return;

    setIsSubmitting(true);
    const answerStr = userAnswer.join('');
    const answerNum = parseInt(answerStr, 10);
    const currentQuestion = questions[currentQuestionIndex];
    const isCorrect = answerNum === currentQuestion.answer;

    if (isCorrect) {
      setScore(prev => prev + 1);
      setFeedback({ message: "Excellent! You got it right! +1 mark 🎉", isCorrect: true });
    } else {
      setFeedback({ message: `Good try! The correct answer is ${currentQuestion.answer}. You’re learning well!`, isCorrect: false });
    }

    setTimeout(() => {
      if (currentQuestionIndex < TOTAL_QUESTIONS - 1) {
        setCurrentQuestionIndex(prev => prev + 1);
        setFeedback(null);
        setIsSubmitting(false);
      } else {
        setGameState('finished');
      }
    }, 2500);
  };

  const renderContent = () => {
    switch (gameState) {
      case 'start':
        return (
          <div className="text-center bg-white p-8 rounded-2xl shadow-2xl max-w-lg mx-auto animate-fade-in">
            <h1 className="text-4xl font-bold text-blue-600 mb-4">👋 Hello little learner!</h1>
            <p className="text-lg text-gray-700 mb-6">
              Let’s solve some addition sums together on the board. You’ll get 10 fun questions — one at a time!
            </p>
            <button
              onClick={handleStartGame}
              className="bg-yellow-400 text-yellow-900 font-bold py-3 px-8 rounded-full text-xl shadow-lg hover:bg-yellow-500 transform hover:scale-105 transition-transform duration-300"
            >
              Let's Start! ✨
            </button>
          </div>
        );

      case 'playing':
        const currentQuestion = questions[currentQuestionIndex];
        if (!currentQuestion) return null;
        
        const answerLen = String(currentQuestion.answer).length;
        const maxLen = Math.max(String(currentQuestion.num1).length, String(currentQuestion.num2).length, answerLen);
        const carryLen = maxLen > 1 ? maxLen - 1 : 0;
        
        return (
          <div className="w-full max-w-md mx-auto flex flex-col items-center gap-6 animate-fade-in">
            <Scoreboard currentQuestion={currentQuestionIndex + 1} totalQuestions={TOTAL_QUESTIONS} score={score} />
            <form onSubmit={handleSubmit} className="w-full flex flex-col items-center gap-4">
                <QuestionDisplay 
                    num1={currentQuestion.num1} 
                    num2={currentQuestion.num2} 
                    answerLength={answerLen}
                    userAnswer={userAnswer}
                    onAnswerChange={handleAnswerChange}
                    onAnswerKeyDown={handleAnswerKeyDown}
                    inputRefs={answerInputRefs}
                    isDisabled={isSubmitting || !!feedback}
                    carryLength={carryLen}
                    userCarry={userCarry}
                    onCarryChange={handleCarryChange}
                    onCarryKeyDown={handleCarryKeyDown}
                    carryInputRefs={carryInputRefs}
                />
                {feedback ? (
                    <FeedbackDisplay message={feedback.message} isCorrect={feedback.isCorrect} />
                ) : (
                    <button 
                      type="submit" 
                      disabled={isSubmitting || userAnswer.includes('')} 
                      className="w-full max-w-xs mt-4 bg-green-500 text-white font-bold py-4 px-8 rounded-xl text-2xl shadow-lg hover:bg-green-600 disabled:bg-gray-400 disabled:cursor-not-allowed transform hover:scale-105 transition-transform duration-300"
                    >
                      Check!
                    </button>
                )}
            </form>
          </div>
        );

      case 'finished':
        return (
          <div className="text-center bg-white p-8 rounded-2xl shadow-2xl max-w-lg mx-auto animate-fade-in">
            <h1 className="text-5xl mb-4">🏆</h1>
            <h2 className="text-3xl font-bold text-blue-600 mb-2">Fantastic work!</h2>
            <p className="text-xl text-gray-700 mb-4">Your final score is <span className="font-bold text-yellow-500">{score}</span> out of {TOTAL_QUESTIONS}!</p>
            <p className="text-lg text-gray-600 mb-8">🌟 You’re a math superstar! Keep practicing every day. 🌟</p>
            <button
              onClick={handlePlayAgain}
              className="bg-blue-500 text-white font-bold py-3 px-8 rounded-full text-xl shadow-lg hover:bg-blue-600 transform hover:scale-105 transition-transform duration-300"
            >
              Play Again
            </button>
          </div>
        );
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-200 to-cyan-200 flex items-center justify-center p-4" role="main">
      {renderContent()}
    </main>
  );
};

export default App;