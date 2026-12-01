import { EDITORIAL, paragraphCopy } from '../../../.artifacts/editorial/world/updateAiEnergy.ts';
import type { StoryUpdate } from './appendUpdate.ts';
export const UPDATE: StoryUpdate = {
  chapter: {
    id: 'december-2026',
    title: EDITORIAL['chapter.title'],
    paragraphs: paragraphCopy('chapter.paragraphs'),
    sourceIds: ['december-aiEnergy0'],
    timelineIds: ['december-2026'],
  },
  point: {
    id: 'december-2026',
    date: '2026-11-19',
    dateLabel: '2026年11月19日报告',
    title: EDITORIAL['point.title'],
    sourceIds: ['december-aiEnergy0'],
  },
  sources: [
    {
      id: 'december-aiEnergy0',
      url: 'https://www.iea.org/reports/world-energy-outlook-2026/executive-summary',
      title: 'World Energy Outlook 2026 — Executive summary',
      publication: 'IEA',
      date: '2026-11-19',
    },
  ],
  latest: paragraphCopy('latest'),
};
