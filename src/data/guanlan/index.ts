import type { GuanlanEvent } from './types';

const loaders: Record<string, () => Promise<{ default: GuanlanEvent }>> = {
  'energy-efficiency-2026': () => import('./energyDecember.ts'),
  'bepicolombo-arrival-2026': () => import('./mercuryDecember.ts'),
  'ai-prompting-followup-2026': () => import('./promptingDecember.ts'),
  'double11-aftercare-2026': () => import('./refundNovember.ts'),
  'ai-companion-boundaries-2026': () => import('./aiCompanionNovember.ts'),
  'swift-reentry-2026': () => import('./swiftReentry.ts'),
  'rare-disciplines-2026': () => import('./rareDisciplines.ts'),
  'cop31-november-2026': () => import('./cop31.ts'),
  'kakeya-proof': () => import('./kakeya.ts'),
  'resume-label-audit': () => import('./resumeAudit.ts'),
  'short-drama-overseas': () => import('./shortDrama.ts'),
  'ai-learning-guardrails': () => import('./aiLearning.ts'),
  'global-risk-2026': () => import('./globalRisk.ts'),
  'heritage-short-video': () => import('./heritage.ts'),
  'ai-at-work': () => import('./aiAtWork.ts'),
  'academic-bars': () => import('./academicBars.ts'),
  'online-personas': () => import('./onlinePersonas.ts'),
  'freshman-belonging': () => import('./freshmanBelonging.ts'),
  'xibei-trust': () => import('./xibeiTrust.ts'),
  'concert-cities': () => import('./concertCities.ts'),
  'reverse-tourism': () => import('./reverseTourism.ts'),
  'labubu-collecting': () => import('./labubuCollecting.ts'),
  'wuzhen-theatre': () => import('./wuzhenTheatre.ts'),
  'facebook-emotion': () => import('./facebookEmotion.ts'),
  'gpt-sycophancy': () => import('./gptSycophancy.ts'),
};

export async function getGuanlanEvent(id: string): Promise<GuanlanEvent | undefined> {
  const load = Object.hasOwn(loaders, id) ? loaders[id] : undefined;
  return load ? (await load()).default : undefined;
}
