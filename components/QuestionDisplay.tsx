import React from 'react';

interface QuestionDisplayProps {
  num1: number;
  num2: number;
  answerLength: number;
  userAnswer: string[];
  onAnswerChange: (index: number, value: string) => void;
  onAnswerKeyDown: (index: number, e: React.KeyboardEvent<HTMLInputElement>) => void;
  inputRefs: React.MutableRefObject<(HTMLInputElement | null)[]>;
  isDisabled: boolean;
  // Carry props
  carryLength: number;
  userCarry: string[];
  onCarryChange: (index: number, value: string) => void;
  onCarryKeyDown: (index: number, e: React.KeyboardEvent<HTMLInputElement>) => void;
  carryInputRefs: React.MutableRefObject<(HTMLInputElement | null)[]>;
}

const DigitBox: React.FC<{ children: React.ReactNode; isSpacer?: boolean }> = ({ children, isSpacer }) => (
  <div className={`flex items-center justify-center w-16 h-16 md:w-20 md:h-20 ${isSpacer ? '' : 'bg-slate-100 rounded-lg shadow-inner'}`}>
    <span className={`text-4xl md:text-5xl font-bold text-slate-800`}>{children}</span>
  </div>
);

const getPlaceValueLabel = (index: number, totalLength: number): string => {
    const place = totalLength - 1 - index;
    switch (place) {
        case 0: return 'units digit';
        case 1: return 'tens digit';
        case 2: return 'hundreds digit';
        default: return `digit ${place + 1} from the right`;
    }
};

const getCarryPlaceValueLabel = (index: number, totalCols: number): string => {
    const place = totalCols - 1 - index;
     switch (place) {
        case 1: return 'carry for tens column';
        case 2: return 'carry for hundreds column';
        default: return `carry for column ${place}`;
    }
}

const QuestionDisplay: React.FC<QuestionDisplayProps> = ({ 
  num1, 
  num2, 
  answerLength,
  userAnswer,
  onAnswerChange,
  onAnswerKeyDown,
  inputRefs,
  isDisabled,
  carryLength,
  userCarry,
  onCarryChange,
  onCarryKeyDown,
  carryInputRefs
}) => {
  const num1Str = String(num1);
  const num2Str = String(num2);
  const maxLength = Math.max(num1Str.length, num2Str.length, answerLength);

  const padDigits = (numStr: string) => {
    return numStr.padStart(maxLength, ' ').split('');
  };

  const num1Digits = padDigits(num1Str);
  const num2Digits = padDigits(num2Str);

  return (
    <div className="font-sans bg-gray-700 p-6 rounded-2xl shadow-xl border-4 border-amber-800 inline-block" role="math" aria-label={`Question: ${num1} plus ${num2}`}>
      <div className="flex flex-col items-end space-y-2">

        {/* Row 0: Carry Inputs */}
        <div className="flex items-center justify-end space-x-2 h-14 w-full">
            {Array.from({ length: carryLength }).map((_, index) => (
                 <input
                    key={`carry-${index}`}
                    ref={el => carryInputRefs.current[index] = el}
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]"
                    maxLength={1}
                    value={userCarry[index] || ''}
                    onChange={(e) => onCarryChange(index, e.target.value)}
                    onKeyDown={(e) => onCarryKeyDown(index, e)}
                    disabled={isDisabled}
                    className="w-12 h-12 md:w-14 md:h-14 bg-sky-200 rounded-lg shadow-inner text-center text-3xl md:text-4xl font-bold text-sky-800 focus:outline-none focus:ring-4 focus:ring-yellow-300 transition"
                    aria-label={getCarryPlaceValueLabel(index, maxLength)}
                 />
            ))}
            {/* Spacer for units column which has no carry box */}
            <div className="w-16 h-14 md:w-20 md:h-14"></div>
        </div>

        {/* Row 1: First Number */}
        <div className="flex items-center space-x-2">
            {num1Digits.map((digit, i) => <DigitBox key={`n1-${i}`} isSpacer={digit === ' '}>{digit}</DigitBox>)}
        </div>
        
        {/* Row 2: Second Number */}
        <div className="flex items-center space-x-2">
          <span className="text-4xl md:text-5xl font-bold text-white w-10 text-center">+</span>
          {num2Digits.map((digit, i) => <DigitBox key={`n2-${i}`} isSpacer={digit === ' '}>{digit}</DigitBox>)}
        </div>
        
        {/* Separator Line */}
        <div className="w-full h-1.5 bg-slate-500 rounded-full my-2"></div>

        {/* Row 3: Answer Inputs */}
        <div className="flex items-center space-x-2">
            <div className="w-10"></div> {/* Spacer for '+' sign */}
            {Array.from({ length: maxLength }).map((_, index) => {
                const answerIndex = index - (maxLength - answerLength);
                if (answerIndex < 0) {
                    return <div key={`spacer-${index}`} className="w-16 h-16 md:w-20 md:h-20"></div>;
                }
                return (
                    <input
                      key={`ans-${answerIndex}`}
                      ref={el => inputRefs.current[answerIndex] = el}
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]"
                      maxLength={1}
                      value={userAnswer[answerIndex] || ''}
                      onChange={(e) => onAnswerChange(answerIndex, e.target.value)}
                      onKeyDown={(e) => onAnswerKeyDown(answerIndex, e)}
                      disabled={isDisabled}
                      className="w-16 h-16 md:w-20 md:h-20 bg-white rounded-lg shadow-inner text-center text-4xl md:text-5xl font-bold text-slate-800 focus:outline-none focus:ring-4 focus:ring-yellow-300 transition"
                      aria-label={getPlaceValueLabel(answerIndex, answerLength)}
                    />
                );
            })}
        </div>
      </div>
    </div>
  );
};

export default QuestionDisplay;