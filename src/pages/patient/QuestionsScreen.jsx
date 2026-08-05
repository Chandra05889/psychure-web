import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, CheckCircle, Sparkles, RefreshCw } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { submitTestResult } from '../../services/api';

const questions = [
  { id: 1, text: "How would you rate your mood today?", options: ["Sad", "Meh", "Okay", "Good", "Great"], type: "choice" },
  { id: 2, text: "Did you manage to stay focused today?", options: ["Not at all", "Somewhat", "Mostly", "Completely"], type: "choice" },
  { id: 3, text: "How much sleep did you get last night?", options: ["< 4h", "4-6h", "6-8h", "> 8h"], type: "choice" },
  { id: 4, text: "Did you feel anxious at any point today?", options: ["Yes, frequently", "A few times", "Rarely", "Not at all"], type: "choice" }
];

export default function QuestionsScreen() {
  const navigate = useNavigate();
  const location = useLocation();
  const { testId, testName } = location.state || {};

  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});
  const [completed, setCompleted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const calculateScore = () => {
    // Simple mock scoring based on index
    let total = 0;
    Object.values(answers).forEach(val => {
      const q = questions.find(q => q.options.includes(val));
      if (q) total += q.options.indexOf(val) * 2.5; // Out of 10 per q
    });
    return Math.round(total);
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    const score = calculateScore();
    const res = await submitTestResult({
      test_name: testName || 'Daily Check-in',
      score: score,
      answers: answers,
      assignedTestId: testId
    });
    
    if (res.status === 'success') {
      setCompleted(true);
    } else {
      alert('Failed to save assessment: ' + res.message);
    }
    setSubmitting(false);
  };

  const handleSelect = (option) => {
    setAnswers({ ...answers, [questions[current].id]: option });
    if (current < questions.length - 1) {
      setTimeout(() => setCurrent(current + 1), 300);
    }
  };

  if (completed) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-8 text-center animate-fade-in">
        <div className="w-24 h-24 bg-teal-100 rounded-full flex items-center justify-center mb-6 animate-breathe">
           <CheckCircle className="w-12 h-12 text-teal-600" />
        </div>
        <h1 className="text-3xl font-black text-gray-900 mb-2 tracking-tight">Well Done!</h1>
        <p className="text-gray-500 mb-8 max-w-xs">Your assessment is complete. This helps your doctor track your progress.</p>
        <button 
          onClick={() => navigate('/patient/mind')}
          className="w-full max-w-xs bg-teal-600 text-white py-4 rounded-2xl font-bold shadow-lg shadow-teal-100 active:scale-95 transition-all"
        >
          Back to Home
        </button>
      </div>
    );
  }

  const q = questions[current];
  const progress = ((current + 1) / questions.length) * 100;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <div className="p-6 pt-12 flex items-center justify-between bg-white shadow-sm">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 text-gray-400"><ChevronLeft className="w-6 h-6" /></button>
        <div className="flex-1 mx-4">
           <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest text-center mb-1">{testName || 'Daily Check-in'}</p>
           <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
             <div className="h-full bg-teal-500 transition-all duration-500" style={{ width: `${progress}%` }} />
           </div>
        </div>
        <span className="text-xs font-black text-teal-600 uppercase tracking-widest">{current + 1}/{questions.length}</span>
      </div>

      <div className="flex-1 flex flex-col p-8 justify-center">
        <div className="mb-12 animate-fade-in-up">
          <div className="w-12 h-12 bg-teal-50 rounded-2xl flex items-center justify-center mb-6">
             <Sparkles className="w-6 h-6 text-teal-500" />
          </div>
          <h2 className="text-3xl font-black text-gray-900 leading-tight">{q.text}</h2>
        </div>

        <div className="space-y-3">
          {q.options.map((opt, idx) => (
            <button 
              key={idx}
              onClick={() => handleSelect(opt)}
              className={`w-full text-left p-6 rounded-3xl border-2 transition-all duration-300 font-bold text-lg flex justify-between items-center ${
                answers[q.id] === opt 
                ? 'bg-teal-600 border-teal-600 text-white shadow-lg shadow-teal-100 scale-[1.02]' 
                : 'bg-white border-gray-100 text-gray-700 hover:border-teal-200'
              }`}
            >
              {opt}
              {answers[q.id] === opt && <CheckCircle className="w-5 h-5 text-white" />}
            </button>
          ))}
        </div>
      </div>

      <div className="p-8 flex justify-between items-center bg-white border-t border-gray-100">
         <button 
           disabled={current === 0}
           onClick={() => setCurrent(current - 1)}
           className="text-gray-400 font-bold uppercase text-xs tracking-widest disabled:opacity-30"
         >
           Previous
         </button>
         
         {current === questions.length - 1 ? (
            <button 
              onClick={handleSubmit}
              disabled={!answers[q.id] || submitting}
              className="bg-teal-600 text-white px-8 py-3 rounded-2xl font-bold uppercase text-xs tracking-widest shadow-lg shadow-teal-100 flex items-center gap-2"
            >
              {submitting ? <RefreshCw className="w-4 h-4 animate-spin" /> : 'Finish'}
            </button>
         ) : (
            <button 
              onClick={() => setCurrent(current + 1)}
              className="text-teal-600 font-bold uppercase text-xs tracking-widest"
            >
              Skip
            </button>
         )}
      </div>
    </div>
  );
}

