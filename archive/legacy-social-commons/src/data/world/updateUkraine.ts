import { EDITORIAL, paragraphCopy } from '../../../.artifacts/editorial/world/updateUkraine.ts';
import type { StoryUpdate } from './appendUpdate.ts';
export const UPDATE: StoryUpdate = {
  chapter: {
    id: 'december-2026',
    title: EDITORIAL['chapter.title'],
    paragraphs: paragraphCopy('chapter.paragraphs'),
    sourceIds: ['december-ukraine0'],
    timelineIds: ['december-2026'],
  },
  point: {
    id: 'december-2026',
    date: '2026-11-30',
    dateLabel: '2026年11月30日',
    title: EDITORIAL['point.title'],
    sourceIds: ['december-ukraine0'],
  },
  sources: [
    {
      id: 'december-ukraine0',
      url: 'https://apnews.com/article/8cc882d6e15214e161dbd3990936a6f3',
      title:
        'Russia hits Ukrainian energy sites in 6 regions before EU and NATO officials meet in Kyiv',
      publication: 'Associated Press',
      date: '2026-11-30',
    },
  ],
  latest: paragraphCopy('latest'),
};
