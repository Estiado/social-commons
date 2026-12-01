import test from 'node:test';
import assert from 'node:assert/strict';
import { DAILY_KNOWLEDGE } from '../src/data/daily.ts';
import { ESSAY_MATERIALS } from '../src/data/essay.ts';
import { ESSAY_EXAMPLES } from '../src/data/essayExamples.ts';
import { QUOTES } from '../src/data/quotes.ts';
import { quoteIndexFor } from '../src/features/book/quoteDirectory.ts';
import { WORLD_STORIES } from '../src/data/world/catalogue.ts';
import { getWorldStory } from '../src/data/world/index.ts';
import { worldStoryBookmarks, worldStoryDocument } from '../src/features/world/storyDocument.ts';

test('十二月增补保留同源概念和示例，完整古诗不伪造已发表赏析', () => {
  for (let i = 0; i < 8; i++) {
    const daily = DAILY_KNOWLEDGE.find((x) => x.id === 'd' + (154 + i))!;
    const concept = ESSAY_MATERIALS.find((x) => x.id === 'e' + (124 + i))!;
    const example = ESSAY_EXAMPLES.find((x) => x.conceptId === concept.id)!;
    assert.equal(daily.date, '2026-12-01');
    assert.equal(example.content, daily.content);
    assert.equal(example.sourceUrl, concept.references![0].url);
    assert.equal(concept.description, daily.summary);
  }
  for (let n = 121; n <= 124; n++) {
    const poem = QUOTES.find((x) => x.id === 'q' + n)!;
    assert.ok(poem.sourceUrl && poem.sourceNote && poem.text.includes('。'));
    assert.equal(poem.commentary, undefined);
    assert.equal(quoteIndexFor(poem.author).region, '中国');
    assert.notEqual(quoteIndexFor(poem.author).period, '待考');
  }
});

test('八篇长读新增书签实际指向新章，来源日期与核对日期不混同', async () => {
  const updated = WORLD_STORIES.filter((x) => x.updatedAt === '2026-12-01');
  assert.equal(updated.length, 8);
  for (const summary of updated) {
    const story = (await getWorldStory(summary.id))!;
    const point = story.timeline.find((x) => x.id === 'december-2026')!;
    assert.equal(point.date, summary.latestEventDate);
    assert.ok(worldStoryBookmarks(story, worldStoryDocument(story)).some((x) => x.id === point.id));
    assert.ok(
      story.narrative.some((x) => x.id === 'december-2026' && x.timelineIds.includes(point.id)),
    );
  }
  assert.equal(WORLD_STORIES.find((x) => x.id === 'luigi-mangione')!.latestEventDate, '2026-10-09');
  const weather = (await getWorldStory('weather-prediction'))!;
  assert.match(weather.timeline.at(-1)!.dateLabel, /未标具体日/);
});
