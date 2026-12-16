import { EDITORIAL, paragraphCopy } from '../../../.artifacts/editorial/guanlan/mercuryDecember.ts';
import type { GuanlanEvent } from './types';
import { DECEMBER_EVENTS } from './decemberSummaries.ts';
const event: GuanlanEvent = {
  ...DECEMBER_EVENTS.find((e) => e.id === 'bepicolombo-arrival-2026')!,
  ...{
    recap: {
      title: EDITORIAL['recap.title'],
      paragraphs: paragraphCopy('recap.paragraphs'),
      sourceIds: ['arrival'],
    },
    background: {
      title: EDITORIAL['background.title'],
      paragraphs: paragraphCopy('background.paragraphs'),
      sourceIds: ['arrival', 'schedule'],
    },
    perspectives: [
      {
        title: EDITORIAL['views.0.title'],
        paragraphs: paragraphCopy('views.0.paragraphs'),
        sourceIds: ['arrival', 'schedule'],
        level: '现象',
        keywords: ['水星', '贝皮科伦坡'],
      },
      {
        title: EDITORIAL['views.1.title'],
        paragraphs: paragraphCopy('views.1.paragraphs'),
        sourceIds: ['arrival', 'schedule'],
        level: '社会',
        keywords: ['水星', '贝皮科伦坡'],
      },
      {
        title: EDITORIAL['views.2.title'],
        paragraphs: paragraphCopy('views.2.paragraphs'),
        sourceIds: ['arrival', 'schedule'],
        level: '思想',
        keywords: ['水星', '贝皮科伦坡'],
      },
    ],
    reconsiderations: [
      {
        title: EDITORIAL['rethink.title'],
        paragraphs: paragraphCopy('rethink.paragraphs'),
        sourceIds: ['arrival', 'schedule'],
      },
    ],
    sources: [
      {
        id: 'arrival',
        title: 'Latest updates: BepiColombo’s arrival at Mercury',
        author: 'ESA任务团队',
        publication: '欧洲航天局 ESA',
        date: '2026-11-23',
        kind: '自述',
        url: 'https://www.esa.int/articles/about-us/directorates/science/bepicolombo/latest-updates-bepicolombo-s-arrival-at-mercury',
        description: EDITORIAL['sources.arrival.description'],
        digest: paragraphCopy('sources.arrival.digest'),
        importMode: 'paste',
      },
      {
        id: 'schedule',
        title: 'BepiColombo timeline',
        author: 'ESA',
        publication: '欧洲航天局 ESA',
        date: '2026-09',
        kind: '自述',
        url: 'https://www.esa.int/media/bepicolombo-timeline',
        description: EDITORIAL['sources.schedule.description'],
        digest: paragraphCopy('sources.schedule.digest'),
        importMode: 'paste',
      },
    ],
    relatedDailyIds: ['d156', 'd161'],
    relatedQuoteIds: ['q121', 'q124'],
  },
};
export default event;
