import {
  EDITORIAL,
  paragraphCopy,
} from '../../../.artifacts/editorial/guanlan/november18Summaries.ts';
import type { GuanlanEventSummary } from './types';
export const NOV18_EVENTS: GuanlanEventSummary[] = [
  {
    id: 'double11-aftercare-2026',
    title: EDITORIAL['double11-aftercare-2026.title'],
    summary: EDITORIAL['double11-aftercare-2026.summary'],
    question: EDITORIAL['double11-aftercare-2026.question'],
    sortDate: '2026-11-15',
    dateLabel: '2026年11月15日消费投诉报告；对照6月研究',
    topicIds: ['economy-development', 'society-fairness'],
    keywords: ['双十一', '售后', 'AI客服', '数字证据', '服务可及性'],
    sourceNames: ['人民网', 'arXiv', 'JPART'],
  },
  {
    id: 'ai-companion-boundaries-2026',
    title: EDITORIAL['ai-companion-boundaries-2026.title'],
    summary: EDITORIAL['ai-companion-boundaries-2026.summary'],
    question: EDITORIAL['ai-companion-boundaries-2026.question'],
    sortDate: '2026-11-05',
    dateLabel: '2026年11月5日研究；对照10月报道与期刊',
    topicIds: ['tech-ai', 'youth-university'],
    keywords: ['AI陪伴', '青年', '情感', '数字痕迹', '隐私'],
    sourceNames: ['新民周刊', '大众心理学', 'arXiv'],
  },
];
