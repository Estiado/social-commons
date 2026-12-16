import {
  EDITORIAL,
  paragraphCopy,
} from '../../../.artifacts/editorial/guanlan/aiCompanionNovember.ts';
import type { GuanlanEvent } from './types';
import { NOV18_EVENTS } from './november18Summaries.ts';
const event: GuanlanEvent = {
  ...NOV18_EVENTS.find((e) => e.id === 'ai-companion-boundaries-2026')!,
  ...{
    recap: {
      title: EDITORIAL['recap.title'],
      paragraphs: paragraphCopy('recap.paragraphs'),
      sourceIds: ['xinmin', 'journal'],
    },
    background: {
      title: EDITORIAL['background.title'],
      paragraphs: paragraphCopy('background.paragraphs'),
      sourceIds: ['xinmin'],
    },
    perspectives: [
      {
        title: EDITORIAL['views.0.title'],
        paragraphs: paragraphCopy('views.0.paragraphs'),
        sourceIds: ['xinmin'],
        level: '现象',
        keywords: ['处境', '支持'],
      },
      {
        title: EDITORIAL['views.1.title'],
        paragraphs: paragraphCopy('views.1.paragraphs'),
        sourceIds: ['journal'],
        level: '社会',
        keywords: ['可及性', '可靠性'],
      },
      {
        title: EDITORIAL['views.2.title'],
        paragraphs: paragraphCopy('views.2.paragraphs'),
        sourceIds: ['inference'],
        level: '思想',
        keywords: ['证据', '主体经验'],
      },
    ],
    reconsiderations: [
      {
        title: EDITORIAL['rethink.0.title'],
        paragraphs: paragraphCopy('rethink.0.paragraphs'),
        sourceIds: ['xinmin', 'journal'],
      },
      {
        title: EDITORIAL['rethink.1.title'],
        paragraphs: paragraphCopy('rethink.1.paragraphs'),
        sourceIds: ['inference'],
      },
    ],
    sources: [
      {
        id: 'xinmin',
        title: 'AI时代的主权之问：当“永远有空的朋友”成为唯一出口',
        author: '吴雪',
        publication: '新民周刊，第11版',
        date: '2026-10-05',
        kind: '报道',
        url: 'https://paper.xinmin.cn/html/xmzk/2026-10-05/11/67097.html',
        description: EDITORIAL['sources.xinmin.description'],
        digest: paragraphCopy('sources.xinmin.digest'),
        importMode: 'paste',
      },
      {
        id: 'journal',
        title: 'AI赋能青年情绪健康的策略',
        author: '李娜、邓丽娜、李瑜婷、王丹阳',
        publication: '大众心理学 33(10)，29—30，公开摘要',
        date: '2026-10-10',
        kind: '研究',
        url: 'https://dzxlx.ecnu.edu.cn/CN/Y2026/V33/I10/29',
        description: EDITORIAL['sources.journal.description'],
        digest: paragraphCopy('sources.journal.digest'),
        importMode: 'paste',
      },
      {
        id: 'inference',
        title:
          'Seeing Is Not Knowing: The Epistemic Limits of LLM-Based Mental Health Inference from Youth Social Media Conversations',
        author:
          'Xiaohan Ding、Mengting Tu、Andrew H. Zhao、Jamie Zelazny、Candice L. Biernesser、Munmun De Choudhury',
        publication: 'arXiv:2611.08565，预印本',
        date: '2026-11-05',
        kind: '研究',
        url: 'https://arxiv.org/abs/2611.08565',
        fullText: { title: '研究原文PDF · CC BY 4.0原件', url: 'https://social-commons.pages.dev/readings/research/seeing-is-not-knowing-2026.pdf' },
        description: EDITORIAL['sources.inference.description'],
        digest: paragraphCopy('sources.inference.digest'),
        importMode: 'paste',
      },
    ],
    relatedDailyIds: ['d153', 'd111', 'd116'],
    relatedQuoteIds: ['q119', 'q120'],
  },
};
export default event;
