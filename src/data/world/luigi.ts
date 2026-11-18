import { EDITORIAL, paragraphCopy } from '../../../.artifacts/editorial/world/luigi.ts';
import { LUIGI_SUMMARY } from './luigiSummary.ts';
import type { WorldStory } from './types';
const story: WorldStory = {
  ...LUIGI_SUMMARY,
  ...{
    intro: paragraphCopy('intro'),
    narrative: [
      {
        id: 'shooting',
        title: EDITORIAL['chapters.shooting.title'],
        paragraphs: paragraphCopy('chapters.shooting.paragraphs'),
        sourceIds: ['cctv', 'nbd'],
        timelineIds: ['shooting', 'arrest'],
      },
      {
        id: 'insurance',
        title: EDITORIAL['chapters.insurance.title'],
        paragraphs: paragraphCopy('chapters.insurance.paragraphs'),
        sourceIds: ['kff', 'burden'],
        timelineIds: [],
      },
      {
        id: 'public',
        title: EDITORIAL['chapters.public.title'],
        paragraphs: paragraphCopy('chapters.public.paragraphs'),
        sourceIds: ['nbd', 'burden'],
        timelineIds: [],
      },
      {
        id: 'plea',
        title: EDITORIAL['chapters.plea.title'],
        paragraphs: paragraphCopy('chapters.plea.paragraphs'),
        sourceIds: ['state-decision', 'doj'],
        timelineIds: ['federal-charges', 'state-counts', 'plea'],
      },
      {
        id: 'courts',
        title: EDITORIAL['chapters.courts.title'],
        paragraphs: paragraphCopy('chapters.courts.paragraphs'),
        sourceIds: ['order', 'ap'],
        timelineIds: ['order', 'response'],
      },
      {
        id: 'understand',
        title: EDITORIAL['chapters.understand.title'],
        paragraphs: paragraphCopy('chapters.understand.paragraphs'),
        sourceIds: ['kff', 'burden', 'order'],
        timelineIds: [],
      },
    ],
    latest: paragraphCopy('latest'),
    context: [
      {
        title: EDITORIAL['context.courts.title'],
        paragraphs: paragraphCopy('context.courts.paragraphs'),
        sourceIds: ['order', 'doj'],
      },
      {
        title: EDITORIAL['context.statistics.title'],
        paragraphs: paragraphCopy('context.statistics.paragraphs'),
        sourceIds: ['kff'],
      },
      {
        title: EDITORIAL['context.title'],
        paragraphs: paragraphCopy('context.paragraphs'),
        sourceIds: ['nbd', 'order'],
      },
    ],
    excerpts: [
      {
        text: 'The next adjourn date will be December 10, 2026.',
        sourceId: 'order',
        locator: '2026年8月17日命令，第2项；指下一次延期后出庭日期。',
      },
    ],
    terms: [
      { term: '联邦与州案件', definition: EDITORIAL['terms.0'] },
      { term: '认罪与量刑', definition: EDITORIAL['terms.1'] },
      { term: '理赔与事前授权', definition: EDITORIAL['terms.2'] },
      { term: '行政负担', definition: EDITORIAL['terms.3'] },
      { term: '样本与总体', definition: EDITORIAL['terms.4'] },
    ],
    timeline: [
      {
        id: 'shooting',
        date: '2024-12-04',
        dateLabel: '2024年12月4日',
        title: EDITORIAL['timeline.shooting'],
        sourceIds: ['cctv'],
      },
      {
        id: 'arrest',
        date: '2024-12-09',
        dateLabel: '2024年12月9日',
        title: EDITORIAL['timeline.arrest'],
        sourceIds: ['cctv'],
      },
      {
        id: 'federal-charges',
        date: '2024-12-19',
        dateLabel: '2024年12月19日',
        title: EDITORIAL['timeline.federal'],
        sourceIds: ['state-decision'],
      },
      {
        id: 'state-counts',
        date: '2025-09-16',
        dateLabel: '2025年9月16日',
        title: EDITORIAL['timeline.state'],
        sourceIds: ['state-decision'],
      },
      {
        id: 'plea',
        date: '2026-08-14',
        dateLabel: '2026年8月14日',
        title: EDITORIAL['timeline.plea'],
        sourceIds: ['doj'],
      },
      {
        id: 'order',
        date: '2026-08-17',
        dateLabel: '2026年8月17日',
        title: EDITORIAL['timeline.order'],
        sourceIds: ['order'],
      },
      {
        id: 'response',
        date: '2026-10-09',
        dateLabel: '2026年10月9日',
        title: EDITORIAL['timeline.response'],
        sourceIds: ['ap'],
      },
    ],
    perspectives: [
      {
        title: EDITORIAL['perspectives.service.title'],
        paragraphs: paragraphCopy('perspectives.service.paragraphs'),
        sourceIds: ['burden'],
      },
      {
        title: EDITORIAL['perspectives.procedure.title'],
        paragraphs: paragraphCopy('perspectives.procedure.paragraphs'),
        sourceIds: ['order', 'doj'],
      },
    ],
    questions: [
      {
        title: EDITORIAL['questions.time.title'],
        paragraphs: paragraphCopy('questions.time.paragraphs'),
        sourceIds: ['cctv', 'doj'],
      },
      {
        title: EDITORIAL['questions.0.title'],
        paragraphs: paragraphCopy('questions.0.paragraphs'),
        sourceIds: ['kff'],
      },
      {
        title: EDITORIAL['questions.1.title'],
        paragraphs: paragraphCopy('questions.1.paragraphs'),
        sourceIds: ['ap', 'order'],
      },
    ],
    watch: paragraphCopy('watch'),
    sources: [
      {
        id: 'state-decision',
        title: 'People v Luigi Mangione：2025年9月16日决定与命令',
        publication: '纽约州法院',
        date: '2025-09-16',
        url: 'https://www.nycourts.gov/legacypdfs/press/pdfs/PeoplevLuigiMangione-omnidecision-091625.pdf',
      },
      {
        id: 'cctv',
        title: '枪杀美国医保巨头高管的嫌疑人被逮捕',
        publication: '央视新闻客户端；川观新闻转载',
        date: '2024-12-10',
        url: 'https://cbgc.scol.com.cn/news/5726520',
      },
      {
        id: 'nbd',
        title:
          '保险巨头CEO被高材生当街枪杀，官帖下竟有3.5万份“哈哈”表情！美国民众为何欢呼？其拒赔率达32%，是同行2倍',
        publication: '每日经济新闻',
        author: '蔡鼎',
        date: '2024-12-13',
        url: 'https://www.nbd.com.cn/articles/2024-12-13/3684625.html',
      },
      {
        id: 'doj',
        title:
          'Luigi Mangione Pleads Guilty In Connection With His Murder Of United Healthcare CEO Brian Thompson',
        publication: '美国司法部纽约南区检察官办公室',
        date: '2026-08-14',
        url: 'https://www.justice.gov/usao-sdny/pr/luigi-mangione-pleads-guilty-connection-his-murder-united-healthcare-ceo-brian',
      },
      {
        id: 'order',
        title: 'People v Luigi Mangione：2026年8月17日程序命令',
        publication: '纽约州法院',
        date: '2026-08-17',
        url: 'https://www.nycourts.gov/LegacyPDFS/press/pdfs/order-081726.pdf',
      },
      {
        id: 'ap',
        title:
          'New York prosecutors seek to sustain their case against Luigi Mangione, despite his federal plea',
        publication: '美联社',
        date: '2026-10-09',
        url: 'https://apnews.com/article/31fb34e3db99727cb31ae30fa26a23de',
      },
      {
        id: 'kff',
        title: 'Claims Denials and Appeals in ACA Marketplace Plans in 2024',
        publication: 'KFF',
        date: '2026-03',
        url: 'https://www.kff.org/patient-consumer-protections/claims-denials-and-appeals-in-aca-marketplace-plans-in-2024/',
      },
      {
        id: 'burden',
        title:
          'Administrative Burden: Learning, Psychological, and Compliance Costs in Citizen-State Interactions',
        author: 'Donald Moynihan、Pamela Herd、Hope Harvey',
        publication: 'Journal of Public Administration Research and Theory 25(1)，43—69',
        date: '2015',
        url: 'https://doi.org/10.1093/jopart/muu009',
      },
    ],
    relatedEventIds: [],
  },
};
export default story;
