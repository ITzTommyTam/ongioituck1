import { useCallback, useEffect, useState } from 'react';
import { HandbookView } from './components/HandbookView';
import { MistakesView } from './components/MistakesView';
import { MockExamSetupView } from './components/MockExamSetupView';
import { PracticeSetupView } from './components/PracticeSetupView';
import { QuickDrillView } from './components/QuickDrillView';
import { QuizResultView } from './components/QuizResultView';
import { QuizSessionView } from './components/QuizSessionView';
import { AppTab, TopBar } from './components/TopBar';
import { QUESTIONS } from './data/questions';
import {
  ExamQuestion,
  QuizResult,
  QuizSessionConfig,
  UnitId,
  UserProgress,
} from './types/exam';
import {
  buildQuizSession,
  calculateQuizResult,
  createEmptyProgress,
  loadProgress,
  recordAnswerProgress,
  recordSessionComplete,
  removeMistake,
  saveProgress,
  toggleBookmark,
} from './utils/quizEngine';

interface ActiveSession {
  config: QuizSessionConfig;
  questions: ExamQuestion[];
}

interface CompletedSession {
  config: QuizSessionConfig;
  questions: ExamQuestion[];
  answers: Record<string, number>;
  result: QuizResult;
  elapsedSeconds: number;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('practice');
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [activeSession, setActiveSession] = useState<ActiveSession | null>(null);
  const [completedSession, setCompletedSession] = useState<CompletedSession | null>(null);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const startSession = useCallback(
    (config: QuizSessionConfig) => {
      const questions = buildQuizSession(QUESTIONS, config, progress);
      if (questions.length === 0) return;
      setCompletedSession(null);
      setActiveSession({ config, questions });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [progress]
  );

  // Support ?autostart=1 to jump straight into a balanced practice session
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      const questions = buildQuizSession(
        QUESTIONS,
        {
          mode: 'practice',
          units: [1, 2, 3, 4],
          formats: [
            'fill_blank',
            'cloze',
            'synonym_antonym',
            'error_id',
            'confusable_rewrite',
          ],
          questionCount: 15,
          seed: 2025,
        },
        loadProgress()
      );
      if (questions.length > 0) {
        setActiveSession({
          config: {
            mode: 'practice',
            units: [1, 2, 3, 4],
            formats: [
              'fill_blank',
              'cloze',
              'synonym_antonym',
              'error_id',
              'confusable_rewrite',
            ],
            questionCount: 15,
          },
          questions,
        });
      }
    }
  }, []);

  const handleQuickStart = () => {
    setActiveTab('practice');
    startSession({
      mode: 'practice',
      units: [1, 2, 3, 4],
      formats: [
        'fill_blank',
        'cloze',
        'synonym_antonym',
        'error_id',
        'confusable_rewrite',
      ],
      questionCount: 15,
    });
  };

  const handleSelectTab = (tab: AppTab) => {
    setActiveSession(null);
    setCompletedSession(null);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRecordPracticeAnswer = useCallback(
    (questionId: string, isCorrect: boolean) => {
      setProgress((prev) => recordAnswerProgress(prev, questionId, isCorrect));
    },
    []
  );

  const handleToggleBookmark = useCallback((questionId: string) => {
    setProgress((prev) => toggleBookmark(prev, questionId));
  }, []);

  const handleRemoveMistake = useCallback((questionId: string) => {
    setProgress((prev) => removeMistake(prev, questionId));
  }, []);

  const handleFinishSession = useCallback(
    (answers: Record<string, number>, elapsedSeconds: number) => {
      if (!activeSession) return;
      const result = calculateQuizResult(activeSession.questions, answers);

      // Update progress for all questions in mock exam (and session stats for both modes)
      setProgress((prev) => {
        let next = prev;
        if (activeSession.config.mode === 'mock_exam') {
          for (const q of activeSession.questions) {
            const chosen = answers[q.id];
            const isCorrect = typeof chosen === 'number' && chosen === q.correctIndex;
            next = recordAnswerProgress(next, q.id, isCorrect);
          }
        }
        return recordSessionComplete(next, activeSession.config.mode, result.score10);
      });

      setCompletedSession({
        config: activeSession.config,
        questions: activeSession.questions,
        answers,
        result,
        elapsedSeconds,
      });
      setActiveSession(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [activeSession]
  );

  const handleRetryMissed = () => {
    if (!completedSession) return;
    const missedSet = new Set(completedSession.result.missedQuestionIds);
    const missedQuestions = completedSession.questions.filter((q) =>
      missedSet.has(q.id)
    );
    if (missedQuestions.length === 0) return;
    setCompletedSession(null);
    setActiveSession({
      config: {
        ...completedSession.config,
        mode: 'practice',
        questionCount: missedQuestions.length,
        timeLimitSeconds: undefined,
      },
      questions: missedQuestions,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePracticeUnitFromHandbook = (unit: UnitId) => {
    setActiveTab('practice');
    startSession({
      mode: 'practice',
      units: [unit],
      formats: [
        'fill_blank',
        'cloze',
        'synonym_antonym',
        'error_id',
        'confusable_rewrite',
      ],
      questionCount: 15,
    });
  };

  const handlePracticeCollection = (type: 'mistakes' | 'bookmarks') => {
    startSession({
      mode: 'practice',
      units: [1, 2, 3, 4],
      formats: [
        'fill_blank',
        'cloze',
        'synonym_antonym',
        'error_id',
        'confusable_rewrite',
      ],
      questionCount: 60,
      onlyMistakes: type === 'mistakes',
      onlyBookmarks: type === 'bookmarks',
    });
  };

  const handleResetProgress = () => {
    setProgress(createEmptyProgress());
  };

  return (
    <div className="min-h-screen flex flex-col bg-notebook-grid text-slate-900">
      <TopBar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        onQuickStart={handleQuickStart}
        mistakeCount={progress.mistakeIds.length}
      />

      <main className="flex-1">
        {activeSession ? (
          <QuizSessionView
            mode={activeSession.config.mode}
            questions={activeSession.questions}
            timeLimitSeconds={activeSession.config.timeLimitSeconds}
            bookmarkedIds={progress.bookmarkedIds}
            onRecordPracticeAnswer={handleRecordPracticeAnswer}
            onToggleBookmark={handleToggleBookmark}
            onFinishSession={handleFinishSession}
            onExitSession={() => setActiveSession(null)}
          />
        ) : completedSession ? (
          <QuizResultView
            mode={completedSession.config.mode}
            questions={completedSession.questions}
            answers={completedSession.answers}
            result={completedSession.result}
            elapsedSeconds={completedSession.elapsedSeconds}
            bookmarkedIds={progress.bookmarkedIds}
            onToggleBookmark={handleToggleBookmark}
            onRetryMissed={handleRetryMissed}
            onStartNewSession={() => startSession(completedSession.config)}
            onBackHome={() => {
              setCompletedSession(null);
              setActiveTab('practice');
            }}
          />
        ) : activeTab === 'practice' ? (
          <PracticeSetupView
            progress={progress}
            onStartSession={startSession}
            onOpenHandbook={() => handleSelectTab('handbook')}
            onOpenMistakes={() => handleSelectTab('mistakes')}
            onResetProgress={handleResetProgress}
          />
        ) : activeTab === 'quick_drill' ? (
          <QuickDrillView />
        ) : activeTab === 'mock_exam' ? (
          <MockExamSetupView
            progress={progress}
            onStartMockExam={startSession}
          />
        ) : activeTab === 'handbook' ? (
          <HandbookView onPracticeUnit={handlePracticeUnitFromHandbook} />
        ) : (
          <MistakesView
            progress={progress}
            onPracticeCollection={handlePracticeCollection}
            onRemoveMistake={handleRemoveMistake}
            onToggleBookmark={handleToggleBookmark}
            onGoPractice={() => handleSelectTab('practice')}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>Ôn Thi Giới Từ — Unit 1–4 · Chuyên đề Trắc nghiệm Tiếng Anh</span>
          <span>Dữ liệu ôn tập được lưu tự động trên thiết bị của bạn</span>
        </div>
      </footer>
    </div>
  );
}
