import {
  EDITORIAL,
  paragraphCopy,
} from '../../../.artifacts/editorial/world/updateWeatherPrediction.ts';
import type { StoryUpdate } from './appendUpdate.ts';
export const UPDATE: StoryUpdate = {
  chapter: {
    id: 'december-2026',
    title: EDITORIAL['chapter.title'],
    paragraphs: paragraphCopy('chapter.paragraphs'),
    sourceIds: ['december-weatherPrediction0'],
    timelineIds: ['december-2026'],
  },
  point: {
    id: 'december-2026',
    date: '2026-11-01',
    dateLabel: '2026年11月技术备忘录；未标具体日',
    title: EDITORIAL['point.title'],
    sourceIds: ['december-weatherPrediction0'],
  },
  sources: [
    {
      id: 'december-weatherPrediction0',
      url: 'https://www.ecmwf.int/sites/default/files/elibrary/112026/81753-forecast-sensitivity-to-observations-in-oops.pdf',
      title: 'Forecast sensitivity to observations in OOPS，Technical Memorandum 939',
      publication: 'ECMWF',
      date: '2026-11',
    },
  ],
  latest: paragraphCopy('latest'),
};
