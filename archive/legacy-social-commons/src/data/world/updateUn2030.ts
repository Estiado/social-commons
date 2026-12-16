import { EDITORIAL, paragraphCopy } from '../../../.artifacts/editorial/world/updateUn2030.ts';
import type { StoryUpdate } from './appendUpdate.ts';
export const UPDATE: StoryUpdate = {
  chapter: {
    id: 'december-2026',
    title: EDITORIAL['chapter.title'],
    paragraphs: paragraphCopy('chapter.paragraphs'),
    sourceIds: ['december-un20300'],
    timelineIds: ['december-2026'],
  },
  point: {
    id: 'december-2026',
    date: '2026-11-23',
    dateLabel: '2026年11月23日报告',
    title: EDITORIAL['point.title'],
    sourceIds: ['december-un20300'],
  },
  sources: [
    {
      id: 'december-un20300',
      url: 'https://www.iea.org/reports/energy-efficiency-2026/executive-summary',
      title: 'Energy Efficiency 2026 — Executive summary',
      publication: 'IEA',
      date: '2026-11-23',
    },
  ],
  latest: paragraphCopy('latest'),
};
