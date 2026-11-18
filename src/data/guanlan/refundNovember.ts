import { EDITORIAL, paragraphCopy } from '../../../.artifacts/editorial/guanlan/refundNovember.ts';
import type { GuanlanEvent } from './types';
import { NOV18_EVENTS } from './november18Summaries.ts';
const event: GuanlanEvent = {
  ...NOV18_EVENTS.find((e) => e.id === 'double11-aftercare-2026')!,
  ...{
    recap: {
      title: EDITORIAL['recap.title'],
      paragraphs: paragraphCopy('recap.paragraphs'),
      sourceIds: ['complaints', 'fraud'],
    },
    background: {
      title: EDITORIAL['background.title'],
      paragraphs: paragraphCopy('background.paragraphs'),
      sourceIds: ['complaints'],
    },
    perspectives: [
      {
        title: EDITORIAL['views.0.title'],
        paragraphs: paragraphCopy('views.0.paragraphs'),
        sourceIds: ['complaints'],
        level: '现象',
        keywords: ['服务', '样本'],
      },
      {
        title: EDITORIAL['views.1.title'],
        paragraphs: paragraphCopy('views.1.paragraphs'),
        sourceIds: ['fraud'],
        level: '社会',
        keywords: ['数字证据', '信任'],
      },
      {
        title: EDITORIAL['views.2.title'],
        paragraphs: paragraphCopy('views.2.paragraphs'),
        sourceIds: ['burden'],
        level: '思想',
        keywords: ['行政负担', '程序公平'],
      },
    ],
    reconsiderations: [
      {
        title: EDITORIAL['rethink.0.title'],
        paragraphs: paragraphCopy('rethink.0.paragraphs'),
        sourceIds: ['fraud', 'complaints'],
      },
      {
        title: EDITORIAL['rethink.1.title'],
        paragraphs: paragraphCopy('rethink.1.paragraphs'),
        sourceIds: ['burden'],
      },
    ],
    sources: [
      {
        id: 'complaints',
        title: '从“比价算账”到“履约拉锯”：人民网“人民投诉”平台发布2026“双11”消费维权数据报告',
        author: '人民网“人民投诉”平台',
        publication: '人民网',
        date: '2026-11-15',
        kind: '报道',
        url: 'https://health.people.com.cn/n1/2026/1115/c14739-40834062.html',
        description: EDITORIAL['sources.complaints.description'],
        digest: paragraphCopy('sources.complaints.digest'),
        importMode: 'paste',
      },
      {
        id: 'fraud',
        title:
          'Generative AI-Enabled Refund Fraud in Chinese E-Commerce: Investigation on Merchants and Platform Workers',
        author: 'Shuning Zhang、Eve He、Xiao Zhan、Shijing He、Robert Xiao、Xin Yi、Hewu Li',
        publication: 'arXiv:2606.03215，预印本',
        date: '2026-06-02',
        kind: '研究',
        url: 'https://arxiv.org/abs/2606.03215',
        fullText: { title: '研究原文PDF · CC BY 4.0原件', url: 'https://social-commons.pages.dev/readings/research/refund-evidence-2026.pdf' },
        description: EDITORIAL['sources.fraud.description'],
        digest: paragraphCopy('sources.fraud.digest'),
        importMode: 'paste',
      },
      {
        id: 'burden',
        title:
          'Administrative Burden: Learning, Psychological, and Compliance Costs in Citizen-State Interactions',
        author: 'Donald Moynihan、Pamela Herd、Hope Harvey',
        publication: 'JPART 25(1)，43—69',
        date: '2015',
        kind: '研究',
        url: 'https://doi.org/10.1093/jopart/muu009',
        description: EDITORIAL['sources.burden.description'],
        digest: paragraphCopy('sources.burden.digest'),
        importMode: 'paste',
      },
    ],
    relatedDailyIds: ['d151', 'd152', 'd127'],
    relatedQuoteIds: ['q119', 'q120'],
  },
};
export default event;
