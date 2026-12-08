import { useEffect, useState } from 'react';
import { useBookStore } from '../store/useBookStore';
import { useToastStore } from '../store/useToastStore';
import { useSiteContentStore } from '../store/useSiteContentStore';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { Button } from '../components/ui/Button';

export default function ExamPage() {
  useDocumentTitle('Exam');
  const { books, fetchBooks, isLoading } = useBookStore();
  const { addToast } = useToastStore();
  const examText = useSiteContentStore((state) => state.content.exam);
  const customExams = useSiteContentStore((state) => state.content.customExams || []);

  const [selectedExamIdx, setSelectedExamIdx] = useState(0);
  const [questionIdx, setQuestionIdx] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    if (!books.length) {
      fetchBooks();
    }
  }, [books.length, fetchBooks]);

  const hasCustomExams = customExams.length > 0;
  const activeCustomExam = hasCustomExams ? customExams[selectedExamIdx] || customExams[0] : null;
  const activeCustomQuestion = activeCustomExam?.questions?.[questionIdx] || null;

  if (!hasCustomExams && isLoading && !books.length) {
    return <div className="text-center py-20">Loading exam data...</div>;
  }
  if (!hasCustomExams && !books.length) {
    return <div className="text-center py-20 text-gray-500">{examText.emptyMessage}</div>;
  }

  // Fallback to book-author quiz when no custom exams are configured
  const questionBook = books[questionIdx % Math.max(books.length, 1)];
  const uniqueAuthors = Array.from(new Set(books.map((b) => b.author)));

  const currentQuestionText = activeCustomQuestion
    ? activeCustomQuestion.question
    : `Who is the author of "${questionBook?.title}"?`;

  const currentOptions = activeCustomQuestion
    ? activeCustomQuestion.options.filter((opt) => opt.trim() !== '')
    : uniqueAuthors;

  const correctOptionValue = activeCustomQuestion
    ? activeCustomQuestion.options[activeCustomQuestion.correctAnswer]
    : questionBook?.author;

  const isCorrect = selectedAnswer === correctOptionValue;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (selectedAnswer === null) return;

    setIsSubmitted(true);
    if (isCorrect) {
      addToast('Great job! That is correct.', 'success');
    } else {
      addToast('Not quite right. Try again next time.', 'error');
    }
  };

  const handleNext = () => {
    setIsSubmitted(false);
    setSelectedAnswer(null);
    if (activeCustomExam?.questions?.length) {
      setQuestionIdx((prev) => (prev + 1) % activeCustomExam.questions.length);
    } else if (books.length) {
      setQuestionIdx((prev) => (prev + 1) % books.length);
    }
  };

  return (
    <div className="max-w-2xl mx-auto animate-in fade-in duration-500 w-full">
      <span className="text-xs font-bold tracking-widest text-brand-accentDark mb-4 block">
        {examText.badge}
      </span>
      <h1 className="text-4xl text-brand-primary mb-4">{examText.heading}</h1>
      <p className="text-gray-600 mb-6 whitespace-pre-line">{examText.description}</p>

      {hasCustomExams && customExams.length > 1 && (
        <div className="flex flex-wrap gap-2 mb-6">
          {customExams.map((ex, idx) => (
            <button
              key={ex.id || idx}
              type="button"
              onClick={() => {
                setSelectedExamIdx(idx);
                setQuestionIdx(0);
                setSelectedAnswer(null);
                setIsSubmitted(false);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                idx === selectedExamIdx
                  ? 'bg-brand-primary text-white border-brand-primary'
                  : 'bg-white text-gray-600 border-gray-200 hover:border-brand-primary'
              }`}
            >
              {ex.title}
            </button>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white border border-brand-border p-8 rounded-xl shadow-sm">
        {activeCustomExam && (
          <div className="flex items-center justify-between text-xs text-gray-400 font-semibold uppercase mb-3">
            <span>{activeCustomExam.title}</span>
            <span>
              Question {questionIdx + 1} of {activeCustomExam.questions.length}
            </span>
          </div>
        )}

        <h3 className="text-xl font-serif text-brand-dark mb-6">{currentQuestionText}</h3>

        <div className="flex flex-col gap-3 mb-8">
          {currentOptions.map((option, idx) => (
            <label
              key={`${option}-${idx}`}
              className={`p-4 border rounded-lg cursor-pointer transition-all flex items-center gap-3
                ${selectedAnswer === option ? 'border-brand-primary bg-brand-primary/5' : 'border-gray-200 hover:border-brand-accent'}
                ${isSubmitted && option === correctOptionValue ? '!border-green-500 !bg-green-50' : ''}
                ${isSubmitted && selectedAnswer === option && !isCorrect ? '!border-red-500 !bg-red-50' : ''}
              `}
            >
              <input
                type="radio"
                name="exam-option"
                value={option}
                checked={selectedAnswer === option}
                disabled={isSubmitted}
                onChange={(e) => setSelectedAnswer(e.target.value)}
                className="w-4 h-4 text-brand-primary focus:ring-brand-primary"
              />
              <span className="font-medium text-gray-800">{option}</span>
            </label>
          ))}
        </div>

        {!isSubmitted ? (
          <Button type="submit" disabled={!selectedAnswer}>
            Submit Answer
          </Button>
        ) : (
          <div
            className={`p-4 rounded border flex items-center justify-between gap-4 ${
              isCorrect
                ? 'bg-green-50 border-green-200 text-green-800'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            <span className="text-sm font-medium">
              {isCorrect ? 'Correct answer!' : `Correct answer: ${correctOptionValue}`}
            </span>
            <Button type="button" variant="outline" onClick={handleNext}>
              Next Question
            </Button>
          </div>
        )}
      </form>
    </div>
  );
}
