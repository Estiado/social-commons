import { EDITORIAL, paragraphCopy } from '../../../.artifacts/editorial/world/updatePalestine.ts';
import type { StoryUpdate } from './appendUpdate.ts';
export const UPDATE: StoryUpdate = {
  chapter: {
    id: 'december-2026',
    title: EDITORIAL['chapter.title'],
    paragraphs: paragraphCopy('chapter.paragraphs'),
    sourceIds: ['december-palestine0'],
    timelineIds: ['december-2026'],
  },
  point: {
    id: 'december-2026',
    date: '2026-11-26',
    dateLabel: '2026年11月26日人道情况报告',
    title: EDITORIAL['point.title'],
    sourceIds: ['december-palestine0'],
  },
  sources: [
    {
      id: 'december-palestine0',
      url: 'https://www.ochaopt.org/content/humanitarian-situation-report-26-november-2026',
      title: 'Humanitarian Situation Report | 26 November 2026',
      publication: '联合国人道主义事务协调厅 OCHA',
      date: '2026-11-26',
    },
  ],
  latest: paragraphCopy('latest'),
};
