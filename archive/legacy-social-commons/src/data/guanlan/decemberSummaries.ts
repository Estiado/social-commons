import { EDITORIAL } from '../../../.artifacts/editorial/guanlan/decemberSummaries.ts';
import type { GuanlanEventSummary } from './types';
export const DECEMBER_EVENTS: GuanlanEventSummary[] = [
  {
    id: 'ai-prompting-followup-2026',
    title: EDITORIAL['ai-prompting-followup-2026.title'],
    summary: EDITORIAL['ai-prompting-followup-2026.summary'],
    question: EDITORIAL['ai-prompting-followup-2026.question'],
    sortDate: '2026-11-28',
    dateLabel: '2026年11月28日论文；对照11月10日证据综述',
    topicIds: ['tech-ai', 'education-growth', 'youth-university'],
    keywords: ['AI学习', '提示', '迁移', '随机试验'],
    sourceNames: ['Scientific Reports', 'Stanford SCALE'],
  },
  {
    id: 'bepicolombo-arrival-2026',
    title: EDITORIAL['bepicolombo-arrival-2026.title'],
    summary: EDITORIAL['bepicolombo-arrival-2026.summary'],
    question: EDITORIAL['bepicolombo-arrival-2026.question'],
    sortDate: '2026-11-23',
    dateLabel: '2026年11月21日入轨；23日任务通报',
    topicIds: ['tech-ai', 'international-global'],
    keywords: ['水星', '贝皮科伦坡', '工程', '科学任务'],
    sourceNames: ['欧洲航天局 ESA'],
  },
  {
    id: 'energy-efficiency-2026',
    title: EDITORIAL['energy-efficiency-2026.title'],
    summary: EDITORIAL['energy-efficiency-2026.summary'],
    question: EDITORIAL['energy-efficiency-2026.question'],
    sortDate: '2026-11-23',
    dateLabel: '2026年11月23日效率报告；对照19日能源展望',
    topicIds: ['economy-development', 'ecology-future', 'society-fairness'],
    keywords: ['能源', '效率', '统计', '生活成本'],
    sourceNames: ['国际能源署'],
  },
];
