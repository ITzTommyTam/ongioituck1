import { ExamQuestion } from '../types/exam';
import { FILL_AND_CLOZE_QUESTIONS } from './questionsPart1';
import { ADVANCED_FORMAT_QUESTIONS } from './questionsPart2';

export const QUESTIONS: ExamQuestion[] = [
  ...FILL_AND_CLOZE_QUESTIONS,
  ...ADVANCED_FORMAT_QUESTIONS,
];
