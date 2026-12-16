import { EDITORIAL, paragraphCopy } from '../../../.artifacts/editorial/world/updateRedsea.ts';
import type { StoryUpdate } from './appendUpdate.ts';
export const UPDATE: StoryUpdate = {
  chapter: {
    id: 'december-2026',
    title: EDITORIAL['chapter.title'],
    paragraphs: paragraphCopy('chapter.paragraphs'),
    sourceIds: ['december-redsea0', 'december-redsea1'],
    timelineIds: ['december-2026'],
  },
  point: {
    id: 'december-2026',
    date: '2026-11-19',
    dateLabel: '2026年11月6日航商更新；19日能源展望',
    title: EDITORIAL['point.title'],
    sourceIds: ['december-redsea0', 'december-redsea1'],
  },
  sources: [
    {
      id: 'december-redsea0',
      url: 'https://www.maersk.com/news/articles/2026/11/06/europe-market-update-november',
      title: 'Maersk Europe Market Update November 2026',
      publication: '马士基客户通告',
      date: '2026-11-06',
    },
    {
      id: 'december-redsea1',
      url: 'https://www.iea.org/reports/world-energy-outlook-2026/executive-summary',
      title: 'World Energy Outlook 2026 — Executive summary',
      publication: 'IEA',
      date: '2026-11-19',
    },
  ],
  latest: paragraphCopy('latest'),
};
