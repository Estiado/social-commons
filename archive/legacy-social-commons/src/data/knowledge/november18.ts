import { EDITORIAL } from '../../../.artifacts/editorial/knowledge/november18.ts';
import type { IDailyKnowledge, IEssayMaterial } from '../types';
import type { EssayExample } from '../essayExamples';
const studies = [
  {
    id: 'd151',
    conceptId: 'e121',
    concept: '行政负担',
    category: '社会学 · 公共服务',
    title: EDITORIAL['d151.title'],
    topics: ['服务与尊严', '规则与可及性'],
    source:
      'Donald Moynihan、Pamela Herd、Hope Harvey：Administrative Burden，2015，JPART 25(1)，43—69',
    url: 'https://doi.org/10.1093/jopart/muu009',
    summary: EDITORIAL['d151.summary'],
    content: EDITORIAL['d151.content'],
  },
  {
    id: 'd152',
    conceptId: 'e122',
    concept: '统计口径与服务体验',
    category: '社会学 · 数据理解',
    title: EDITORIAL['d152.title'],
    topics: ['数据与证据', '规则与可及性'],
    source: 'KFF：Claims Denials and Appeals in ACA Marketplace Plans in 2024，2026年发布',
    url: 'https://www.kff.org/patient-consumer-protections/claims-denials-and-appeals-in-aca-marketplace-plans-in-2024/',
    summary: EDITORIAL['d152.summary'],
    content: EDITORIAL['d152.content'],
  },
  {
    id: 'd153',
    conceptId: 'e123',
    concept: '数字痕迹的推断边界',
    category: '媒介研究 · 人机互动',
    title: EDITORIAL['d153.title'],
    topics: ['AI与理解', '隐私', '证据边界'],
    source: 'Xiaohan Ding等：Seeing Is Not Knowing，arXiv:2611.08565，2026年11月5日预印本',
    url: 'https://arxiv.org/abs/2611.08565',
    summary: EDITORIAL['d153.summary'],
    content: EDITORIAL['d153.content'],
  },
];
export const NOV18_KNOWLEDGE: IDailyKnowledge[] = studies.map((s) => ({
  id: s.id,
  date: '2026-11-18',
  title: s.title,
  category: s.category,
  summary: s.summary,
  content: s.content,
  source: s.source + '。' + s.url,
}));
export const NOV18_ESSAYS: IEssayMaterial[] = studies.map((s) => ({
  id: s.conceptId,
  concept: s.concept,
  category: s.category,
  description: s.summary,
  applicableTopics: s.topics,
  references: [{ title: s.source, url: s.url }],
  materials: [],
}));
export const NOV18_EXAMPLES: EssayExample[] = studies.map((s) => ({
  id: 'example-' + s.id,
  conceptId: s.conceptId,
  title: s.title,
  content: s.content,
  source: s.source,
  sourceUrl: s.url,
  usageHint: '',
}));
