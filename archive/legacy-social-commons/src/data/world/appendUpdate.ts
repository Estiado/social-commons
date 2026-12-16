import type { WorldChapter, WorldSource, WorldStory, WorldTimelinePoint } from './types';
export interface StoryUpdate {
  chapter: WorldChapter;
  point: WorldTimelinePoint;
  sources: WorldSource[];
  latest: string[];
}
/** Public revisions create a new saved-content version; existing private snapshots stay intact. */
export function appendStoryUpdate(story: WorldStory, update: StoryUpdate): WorldStory {
  return {
    ...story,
    narrative: [...story.narrative, update.chapter],
    timeline: [...story.timeline, update.point],
    sources: [...story.sources, ...update.sources],
    latest: update.latest,
  };
}
