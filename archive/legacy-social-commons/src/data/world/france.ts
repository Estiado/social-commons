import { appendStoryUpdate } from './appendUpdate.ts';
import { UPDATE } from './updateFrance.ts';
import { EDITORIAL } from '../../../.artifacts/editorial/world/france.ts';
import type { WorldStory } from './types';
import { WORLD_STORIES } from './catalogue.ts';

const story: WorldStory = {
  ...WORLD_STORIES.find((item) => item.id === 'france-protests-2026')!,
  ...{
    intro: [EDITORIAL['intro.0'], EDITORIAL['intro.1']],
    context: [
      {
        title: EDITORIAL['context.0.title'],
        paragraphs: [EDITORIAL['context.0.paragraphs.0'], EDITORIAL['context.0.paragraphs.1']],
        sourceIds: ['xinhua-analysis', 'reuters-schools'],
      },
      {
        title: EDITORIAL['context.1.title'],
        paragraphs: [EDITORIAL['context.1.paragraphs.0'], EDITORIAL['context.1.paragraphs.1']],
        sourceIds: ['xinhua-analysis', 'ap-protest', 'lemonde-followup'],
      },
      {
        title: EDITORIAL['context.2.title'],
        paragraphs: [EDITORIAL['context.2.paragraphs.0'], EDITORIAL['context.2.paragraphs.1']],
        sourceIds: ['xinhua-curfew', 'ap-court', 'reuters-schools'],
      },
    ],
    excerpts: [
      {
        text: '问题长期存在，不满情绪才会爆发。',
        sourceId: 'xinhua-analysis',
        locator:
          '法比安·张，孙毅《国际观察｜法国社会动荡背后的现实矛盾和深层困境》所引发言，新华社，2026年10月19日，“教育问题”部分，节引。',
      },
    ],
    latest: [EDITORIAL['latest.0'], EDITORIAL['latest.1']],
    terms: [
      { term: EDITORIAL['terms.0.term'], definition: EDITORIAL['terms.0.definition'] },
      { term: EDITORIAL['terms.1.term'], definition: EDITORIAL['terms.1.definition'] },
      { term: EDITORIAL['terms.2.term'], definition: EDITORIAL['terms.2.definition'] },
      { term: EDITORIAL['terms.3.term'], definition: EDITORIAL['terms.3.definition'] },
      { term: EDITORIAL['terms.4.term'], definition: EDITORIAL['terms.4.definition'] },
    ],
    timeline: [
      {
        id: 'school-start',
        date: '2026-09-15',
        dateLabel: '2026年9月中旬',
        title: EDITORIAL['timeline.0.title'],
        sourceIds: ['xinhua-analysis', 'reuters-schools'],
      },
      {
        id: 'october8',
        date: '2026-10-08',
        dateLabel: '2026年10月8日',
        title: EDITORIAL['timeline.1.title'],
        sourceIds: ['reuters-schools'],
      },
      {
        id: 'october17',
        date: '2026-10-17',
        dateLabel: '2026年10月17日',
        title: EDITORIAL['timeline.2.title'],
        sourceIds: ['xinhua-protests'],
      },
      {
        id: 'october18',
        date: '2026-10-18',
        dateLabel: '2026年10月18日',
        title: EDITORIAL['timeline.3.title'],
        sourceIds: ['xinhua-analysis'],
      },
      {
        id: 'october19',
        date: '2026-10-19',
        dateLabel: '2026年10月19日至20日',
        title: EDITORIAL['timeline.4.title'],
        sourceIds: ['xinhua-curfew'],
      },
      {
        id: 'october22',
        date: '2026-10-22',
        dateLabel: '2026年10月22日',
        title: EDITORIAL['timeline.5.title'],
        sourceIds: ['ap-court'],
      },
      {
        id: 'october24',
        date: '2026-10-24',
        dateLabel: '2026年10月24日',
        title: EDITORIAL['timeline.6.title'],
        sourceIds: ['ap-protest', 'reuters-oct24'],
      },
      {
        id: 'october26',
        date: '2026-10-26',
        dateLabel: '2026年10月26日',
        title: EDITORIAL['timeline.7.title'],
        sourceIds: ['education-response', 'lemonde-plan'],
      },
      {
        id: 'october27',
        date: '2026-10-27',
        dateLabel: '2026年10月27日',
        title: EDITORIAL['timeline.8.title'],
        sourceIds: ['student-response'],
      },
    ],
    perspectives: [
      {
        title: EDITORIAL['perspectives.0.title'],
        paragraphs: [
          EDITORIAL['perspectives.0.paragraphs.0'],
          EDITORIAL['perspectives.0.paragraphs.1'],
        ],
        sourceIds: ['xinhua-analysis'],
      },
      {
        title: EDITORIAL['perspectives.1.title'],
        paragraphs: [
          EDITORIAL['perspectives.1.paragraphs.0'],
          EDITORIAL['perspectives.1.paragraphs.1'],
        ],
        sourceIds: ['reuters-schools'],
      },
      {
        title: EDITORIAL['perspectives.2.title'],
        paragraphs: [
          EDITORIAL['perspectives.2.paragraphs.0'],
          EDITORIAL['perspectives.2.paragraphs.1'],
        ],
        sourceIds: ['ap-court', 'ap-protest', 'lemonde-plan'],
      },
    ],
    questions: [
      {
        title: EDITORIAL['questions.0.title'],
        paragraphs: [EDITORIAL['questions.0.paragraphs.0']],
        sourceIds: ['xinhua-analysis', 'reuters-schools', 'previous-2023'],
      },
      {
        title: EDITORIAL['questions.1.title'],
        paragraphs: [EDITORIAL['questions.1.paragraphs.0']],
        sourceIds: ['xinhua-protests', 'ap-protest'],
      },
      {
        title: EDITORIAL['questions.2.title'],
        paragraphs: [EDITORIAL['questions.2.paragraphs.0']],
        sourceIds: ['education-response', 'lemonde-plan'],
      },
    ],
    watch: [EDITORIAL['watch.0'], EDITORIAL['watch.1'], EDITORIAL['watch.2']],
    sources: [
      {
        id: 'xinhua-analysis',
        title: '国际观察｜法国社会动荡背后的现实矛盾和深层困境',
        publication: '新华社',
        date: '2026-10-19',
        url: 'https://www3.xinhuanet.com/world/20261019/be40ca8e958b464cb09b6cf2b7abe1c3/c.html',
        author: '孙毅',
      },
      {
        id: 'xinhua-protests',
        title: '法国多地发生大规模抗议 数百人被捕',
        publication: '新华社',
        date: '2026-10-18',
        url: 'https://www1.xinhuanet.com/world/20261018/26bd823cc7d04994b5e5b1bfa49edf9a/c.html',
        author: '孙毅',
      },
      {
        id: 'xinhua-curfew',
        title: '法国多城实施局部宵禁防止骚乱重演',
        publication: '新华社',
        date: '2026-10-20',
        url: 'https://www.xinhuanet.com/20261020/1d40c941682043448724c71bd02e3135/c.html',
        author: '乔本孝',
      },
      {
        id: 'reuters-schools',
        title: 'French students keep up protest pressure with some demonstrations hit by violence',
        publication: 'Reuters · Investing.com刊载',
        date: '2026-10-08',
        url: 'https://www.investing.com/news/economy-news/french-teens-march-for-decent-schools-despite-governments-pledge-to-act-4938931',
        author: 'Manon Cruz、Dominique Vidalon',
      },
      {
        id: 'ap-court',
        title:
          'Thousands gather in Paris after a court lifts a protest ban despite fears of new violence',
        publication: 'Associated Press',
        date: '2026-10-22',
        url: 'https://apnews.com/article/cc47cffe54c65934dd7920bc3847c9ae',
      },
      {
        id: 'ap-protest',
        title:
          'Police and protesters clash in Paris as an estimated 410,000 demonstrate across France',
        publication: 'Associated Press',
        date: '2026-10-24',
        url: 'https://apnews.com/article/france-protests-paris-unrest-ad2fb9206e72e5d1b4ae43fdf7aa96a9',
      },
      {
        id: 'reuters-oct24',
        title: 'Violence flares in Paris after largely peaceful protests across France',
        publication: 'Reuters · Investing.com刊载',
        date: '2026-10-24',
        url: 'https://www.investing.com/news/world-news/france-mounts-huge-security-operation-to-prevent-protest-violence-4970771',
      },
      {
        id: 'lemonde-followup',
        title: 'After October 24 protests, French government braces for long fall of unrest',
        publication: 'Le Monde',
        date: '2026-10-26',
        url: 'https://www.lemonde.fr/en/politics/article/2026/10/26/after-october-24-protests-french-government-braces-for-long-fall-of-unrest_6764683_5.html',
        author: 'Mariama Darame',
      },
      {
        id: 'lemonde-plan',
        title: 'French government announces measures to address student protests',
        publication: 'Le Monde',
        date: '2026-10-27',
        url: 'https://www.lemonde.fr/en/france/article/2026/10/27/french-government-announces-measures-to-address-student-protests_6765310_7.html',
      },
      {
        id: 'education-response',
        title: '法国教育与高教部门：面向青年群体的教育措施说明',
        publication: '法国高等教育与研究部',
        date: '2026-10-26',
        url: 'https://www.enseignementsup-recherche.gouv.fr/fr/remplacement-de-la-plateforme-parcoursup-plafonnement-du-nombre-d-eleves-par-classe-etat-des-104451',
      },
      {
        id: 'previous-2023',
        title: '警方枪击17岁少年后的抗议：2023年原始报道（日文）',
        publication: 'AFP · AFPBB News',
        date: '2023-06-28',
        url: 'https://www.afpbb.com/articles/-/3470207',
      },
      {
        id: 'insee-debt',
        title: '2026年第二季度末法国公共债务占GDP的119.0%',
        publication: '法国国家统计与经济研究所 INSEE',
        date: '2026-09-29；2026年第二季度',
        url: 'https://www.insee.fr/fr/statistiques/9053525',
      },
      {
        id: 'insee-income',
        title: '2026年第二季度GDP与家庭购买力详细结果',
        publication: '法国国家统计与经济研究所 INSEE',
        date: '2026-08-28；2026年第二季度',
        url: 'https://www.insee.fr/fr/statistiques/9039499',
      },
      {
        id: 'student-response',
        title: '法国学生不满政府提出的教育改革方案 誓言继续抗议',
        publication: '香港电台',
        date: '2026-10-27',
        url: 'https://gbcode.rthk.hk/TuniS/news.rthk.hk/rthk/ch/component/k2/1875427-20261027.htm',
      },
      {
        id: 'cna-schools',
        title: '全法国学生动员示威提翻新校舍等10诉求 教师家长声援',
        publication: '中央社',
        date: '2026-10-07',
        url: 'https://www.cna.com.tw/news/aopl/202610070013.aspx',
        author: '曾依璇',
      },
    ],
    relatedEventIds: ['global-risk-2026'],
    narrative: [
      {
        id: 'a-missing-teacher',
        title: EDITORIAL['narrative.0.title'],
        paragraphs: [
          EDITORIAL['narrative.0.paragraphs.0'],
          EDITORIAL['narrative.0.paragraphs.1'],
          EDITORIAL['narrative.0.paragraphs.2'],
          EDITORIAL['narrative.0.paragraphs.3'],
          EDITORIAL['narrative.0.paragraphs.4'],
        ],
        sourceIds: ['xinhua-analysis', 'cna-schools', 'reuters-schools'],
        timelineIds: ['school-start', 'october8'],
      },
      {
        id: 'public-service-and-budgets',
        title: EDITORIAL['narrative.1.title'],
        paragraphs: [
          EDITORIAL['narrative.1.paragraphs.0'],
          EDITORIAL['narrative.1.paragraphs.1'],
          EDITORIAL['narrative.1.paragraphs.2'],
          EDITORIAL['narrative.1.paragraphs.3'],
          EDITORIAL['narrative.1.paragraphs.4'],
        ],
        sourceIds: ['xinhua-analysis', 'insee-income', 'insee-debt', 'reuters-schools'],
        timelineIds: [],
      },
      {
        id: 'protest-and-violence',
        title: EDITORIAL['narrative.2.title'],
        paragraphs: [
          EDITORIAL['narrative.2.paragraphs.0'],
          EDITORIAL['narrative.2.paragraphs.1'],
          EDITORIAL['narrative.2.paragraphs.2'],
          EDITORIAL['narrative.2.paragraphs.3'],
          EDITORIAL['narrative.2.paragraphs.4'],
        ],
        sourceIds: ['xinhua-protests', 'xinhua-analysis', 'xinhua-curfew'],
        timelineIds: ['october17', 'october18', 'october19'],
      },
      {
        id: 'courts-and-the-next-march',
        title: EDITORIAL['narrative.3.title'],
        paragraphs: [
          EDITORIAL['narrative.3.paragraphs.0'],
          EDITORIAL['narrative.3.paragraphs.1'],
          EDITORIAL['narrative.3.paragraphs.2'],
          EDITORIAL['narrative.3.paragraphs.3'],
          EDITORIAL['narrative.3.paragraphs.4'],
        ],
        sourceIds: ['ap-court', 'reuters-oct24', 'ap-protest', 'lemonde-followup'],
        timelineIds: ['october22', 'october24'],
      },
      {
        id: 'promises-and-acceptance',
        title: EDITORIAL['narrative.4.title'],
        paragraphs: [
          EDITORIAL['narrative.4.paragraphs.0'],
          EDITORIAL['narrative.4.paragraphs.1'],
          EDITORIAL['narrative.4.paragraphs.2'],
          EDITORIAL['narrative.4.paragraphs.3'],
          EDITORIAL['narrative.4.paragraphs.4'],
        ],
        sourceIds: ['education-response', 'lemonde-plan', 'student-response', 'insee-debt'],
        timelineIds: ['october26', 'october27'],
      },
    ],
  },
};
export default appendStoryUpdate(story, UPDATE);
