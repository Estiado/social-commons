import { EDITORIAL, paragraphCopy } from '../../../.artifacts/editorial/world/updateFrance.ts';
import type { StoryUpdate } from './appendUpdate.ts';
export const UPDATE: StoryUpdate = {
  chapter: {
    id: 'december-2026',
    title: EDITORIAL['chapter.title'],
    paragraphs: paragraphCopy('chapter.paragraphs'),
    sourceIds: ['december-france0'],
    timelineIds: ['december-2026'],
  },
  point: {
    id: 'december-2026',
    date: '2026-11-10',
    dateLabel: '2026年11月10日报道',
    title: EDITORIAL['point.title'],
    sourceIds: ['december-france0'],
  },
  sources: [
    {
      id: 'december-france0',
      url: 'https://www.euronews.com/2026/11/10/french-pupils-step-up-protests-as-government-concessions-fall-flat',
      title: 'French pupils step up protests as government concessions fall flat',
      publication: 'Euronews',
      date: '2026-11-10',
    },
  ],
  latest: paragraphCopy('latest'),
};
