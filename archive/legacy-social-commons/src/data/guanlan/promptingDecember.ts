import {
  EDITORIAL,
  paragraphCopy,
} from '../../../.artifacts/editorial/guanlan/promptingDecember.ts';
import type { GuanlanEvent } from './types';
import { DECEMBER_EVENTS } from './decemberSummaries.ts';
const event: GuanlanEvent = {
  ...DECEMBER_EVENTS.find((e) => e.id === 'ai-prompting-followup-2026')!,
  ...{
    recap: {
      title: EDITORIAL['recap.title'],
      paragraphs: paragraphCopy('recap.paragraphs'),
      sourceIds: ['trial'],
    },
    background: {
      title: EDITORIAL['background.title'],
      paragraphs: paragraphCopy('background.paragraphs'),
      sourceIds: ['trial', 'review'],
    },
    perspectives: [
      {
        title: EDITORIAL['views.0.title'],
        paragraphs: paragraphCopy('views.0.paragraphs'),
        sourceIds: ['trial', 'review'],
        level: '现象',
        keywords: ['AI学习', '提示'],
      },
      {
        title: EDITORIAL['views.1.title'],
        paragraphs: paragraphCopy('views.1.paragraphs'),
        sourceIds: ['trial', 'review'],
        level: '社会',
        keywords: ['AI学习', '提示'],
      },
      {
        title: EDITORIAL['views.2.title'],
        paragraphs: paragraphCopy('views.2.paragraphs'),
        sourceIds: ['trial', 'review'],
        level: '思想',
        keywords: ['AI学习', '提示'],
      },
    ],
    reconsiderations: [
      {
        title: EDITORIAL['rethink.title'],
        paragraphs: paragraphCopy('rethink.paragraphs'),
        sourceIds: ['trial', 'review'],
      },
    ],
    sources: [
      {
        id: 'trial',
        title:
          'Brief instruction durably improves students’ generative AI prompting skills but not academic performance',
        author:
          'Ruiwei Xiao、Runlong Ye、Xinying Hou、Jessica Wen、Harsh Kumar、Michael Liut、John Stamper',
        publication: 'Scientific Reports',
        date: '2026-11-28',
        kind: '研究',
        url: 'https://www.nature.com/articles/s41598-026-81859-2',
        description: EDITORIAL['sources.trial.description'],
        digest: paragraphCopy('sources.trial.digest'),
        importMode: 'paste',
      },
      {
        id: 'review',
        title: 'The Evidence Base on AI in K-12: A November 2026 Review',
        author: 'Seth Walker、Lily Fesler、JP Martinez Claeys、Chris Agnew、Susanna Loeb',
        publication: 'Stanford SCALE',
        date: '2026-11-10',
        kind: '研究',
        url: 'https://scale.stanford.edu/ai/evidence-base-review/evidence-base-ai-k12-november-review',
        description: EDITORIAL['sources.review.description'],
        digest: paragraphCopy('sources.review.digest'),
        importMode: 'paste',
      },
    ],
    relatedDailyIds: ['d154', 'd157'],
    relatedQuoteIds: ['q121', 'q122'],
  },
};
export default event;
