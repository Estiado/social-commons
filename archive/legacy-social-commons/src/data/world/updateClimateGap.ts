import { EDITORIAL, paragraphCopy } from '../../../.artifacts/editorial/world/updateClimateGap.ts';
import type { StoryUpdate } from './appendUpdate.ts';
export const UPDATE: StoryUpdate = {
  chapter: {
    id: 'december-2026',
    title: EDITORIAL['chapter.title'],
    paragraphs: paragraphCopy('chapter.paragraphs'),
    sourceIds: ['december-climateGap0', 'december-climateGap1'],
    timelineIds: ['december-2026'],
  },
  point: {
    id: 'december-2026',
    date: '2026-11-22',
    dateLabel: '2026年11月22日闭幕；23日秘书处更新',
    title: EDITORIAL['point.title'],
    sourceIds: ['december-climateGap0', 'december-climateGap1'],
  },
  sources: [
    {
      id: 'december-climateGap0',
      url: 'https://unfccc.int/es/node/630981',
      title: 'COP31会议更新',
      publication: 'UNFCCC',
      date: '2026-11-23',
    },
    {
      id: 'december-climateGap1',
      url: 'https://www.news.cn/20261124/9736ad1a97b44f1ea67e2bf80a8bcbdf/c.html',
      title: '国际观察丨COP31落下帷幕 气候多边主义承压前行',
      publication: '新华社',
      date: '2026-11-24',
    },
  ],
  latest: paragraphCopy('latest'),
};
