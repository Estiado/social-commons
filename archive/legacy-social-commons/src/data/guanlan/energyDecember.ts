import { EDITORIAL, paragraphCopy } from '../../../.artifacts/editorial/guanlan/energyDecember.ts';
import type { GuanlanEvent } from './types';
import { DECEMBER_EVENTS } from './decemberSummaries.ts';
const event: GuanlanEvent = {
  ...DECEMBER_EVENTS.find((e) => e.id === 'energy-efficiency-2026')!,
  ...{
    recap: {
      title: EDITORIAL['recap.title'],
      paragraphs: paragraphCopy('recap.paragraphs'),
      sourceIds: ['efficiency'],
    },
    background: {
      title: EDITORIAL['background.title'],
      paragraphs: paragraphCopy('background.paragraphs'),
      sourceIds: ['efficiency', 'outlook'],
    },
    perspectives: [
      {
        title: EDITORIAL['views.0.title'],
        paragraphs: paragraphCopy('views.0.paragraphs'),
        sourceIds: ['efficiency', 'outlook'],
        level: '现象',
        keywords: ['能源', '效率'],
      },
      {
        title: EDITORIAL['views.1.title'],
        paragraphs: paragraphCopy('views.1.paragraphs'),
        sourceIds: ['efficiency', 'outlook'],
        level: '社会',
        keywords: ['能源', '效率'],
      },
      {
        title: EDITORIAL['views.2.title'],
        paragraphs: paragraphCopy('views.2.paragraphs'),
        sourceIds: ['efficiency', 'outlook'],
        level: '思想',
        keywords: ['能源', '效率'],
      },
    ],
    reconsiderations: [
      {
        title: EDITORIAL['rethink.title'],
        paragraphs: paragraphCopy('rethink.paragraphs'),
        sourceIds: ['efficiency', 'outlook'],
      },
    ],
    sources: [
      {
        id: 'climate',
        title: 'State of the Climate Update for COP31',
        author: 'WMO',
        publication: '世界气象组织',
        date: '2026-11-09',
        kind: '研究',
        url: 'https://wmo.int/resources/publication-series/state-of-climate-update-cop/state-of-climate-update-cop31',
        description: EDITORIAL['sources.climate.description'],
        digest: paragraphCopy('sources.climate.digest'),
        importMode: 'paste',
      },
      {
        id: 'efficiency',
        title: 'Energy Efficiency 2026 — Executive summary',
        author: 'IEA',
        publication: '国际能源署',
        date: '2026-11-23',
        kind: '研究',
        url: 'https://www.iea.org/reports/energy-efficiency-2026/executive-summary',
        description: EDITORIAL['sources.efficiency.description'],
        digest: paragraphCopy('sources.efficiency.digest'),
        importMode: 'paste',
      },
      {
        id: 'outlook',
        title: 'World Energy Outlook 2026 — Executive summary',
        author: 'IEA',
        publication: '国际能源署',
        date: '2026-11-19',
        kind: '研究',
        url: 'https://www.iea.org/reports/world-energy-outlook-2026/executive-summary',
        description: EDITORIAL['sources.outlook.description'],
        digest: paragraphCopy('sources.outlook.digest'),
        importMode: 'paste',
      },
    ],
    relatedDailyIds: ['d155', 'd159'],
    relatedQuoteIds: ['q123', 'q124'],
  },
};
export default event;
