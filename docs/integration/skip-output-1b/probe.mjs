import '../phase-1b/env.mjs';
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { addGameDays } from '../../../src/runtime/gameDates.js';

// Replace one invocation in the *test driver* only. Never patch the running game.
const step = new URL('../phase-1b/step.mjs', import.meta.url).href;
registerHooks({load(url, ctx, next) {
  if (url !== step) return next(url, ctx);
  const source = readFileSync(new URL(url), 'utf8');
  const call = 'await simulateTimelineJump({days:+param,cannedTurn:false});';
  assert.equal(source.split(call).length, 2);
  return {format:'module', shortCircuit:true, source:source.replace(call,
    'await globalThis.measure(b, simulateTimelineJump, +param);')};
}});

const original = 'A minor event runs to two or three full paragraphs';
const candidate = 'A routine event runs to one vivid paragraph';
const life = [
  ['A spare key in the post',
    'The workshop changed its side lock. A free brass workshop key for Morgan arrived in a padded envelope, with a red dot marking which side faces up.',
    'The old lock had started to catch whenever the door was cold. The caretaker had been letting people through the front entrance all week.\n\n'],
  ['The machinist wants a drawing',
    'A cancelled job freed up the lathe in Bow. The machinist offered Morgan the slot until Friday for £90, subject to seeing a drawing. No booking has been made.',
    'An email came in with a photograph of a clean bench and a steel blank. In the background the old belt drive was still visible above the machine.\n\n'],
  ['A parts supplier finds a bad batch',
    'The supplier found a cracked seal on the test rig and offered Morgan a free inspection of any bearings stamped B17. The offer stays open until March.',
    'One photograph in the bulletin showed a hairline split at the rim. In the second, the same seal had come away in two pieces.\n\n'],
  ['A school asks for a demonstration',
    'A teacher in Camden lost a guest speaker. She asked Morgan for a ten-minute robotics demonstration in February and is waiting for an answer.',
    'The school hall still had a stage and a screen booked. The teacher sent a sketch of the layout with a star where the mains sockets were.\n\n'],
  ['A neighbour offers bench space',
    'A neighbour clearing a garage offered Morgan a bench by the window for £15 a week. She wants a decision before she advertises it.',
    'Daylight reaches the bench just past breakfast. A strip of masking tape on the wall still marks the length of the old shelves.\n\n'],
  ['A repair café needs advice',
    'After two donated motors seized, the repair café emailed Morgan for advice on buying replacements. Its budget is £60 for the pair.',
    'Both motors were still in their original blue boxes. The volunteers had photographed the rating plates and attached them to the email.\n\n'],
];
const country = [
  ['Extra trains for Leeds',
    'Crowded platforms in Leeds prompted the operator to add two morning trains. The extra services will run on weekdays through February.',
    'By eight the queue reached the ticket office. Station staff opened the side entrance to let arriving passengers through.\n\n'],
  ['Bristol opens the old market hall',
    'Bristol reopened the market hall after roof repairs. Twenty stalls can trade again, with the west aisle closed until the glass is replaced.',
    'Traders wheeled their tables across the cobbles before sunrise. The first delivery van pulled up beside the east gate just as the shutters rose.\n\n'],
];
const feature = ['A breakthrough on the Manchester test bench', [
  'A Manchester laboratory has shown a working sensor that can read the force of a fingertip through a thick glove.',
  'Earlier prototypes lost their calibration as the glove warmed. After ten minutes the instruments registered pressure even when the hand was open.',
  'The team put a second strip of the same material on the back of the glove. It measures the drift from heat alone.',
  'Subtracting that reading let the team repeat the test for an hour, long enough for an independent engineer to reproduce it.',
  'Two local workshops have agreed to try the glove on their assembly lines. Neither has agreed to buy it.'
].join('\n\n')];
const world = [
  ['Around the world, early January', 'French rail crews reopened a flooded line near Lyon. German workshops in Hamburg took on a new intake of apprentices.'],
  ['Around the world, late January', 'A new evening train linked two suburbs of Paris. In Berlin, a library extended its winter hours after a trial filled every seat.']
];

globalThis.measure = async (bundle, jump, days) => {
  const mock = globalThis.provider;
  const variant = process.env.PROBE;
  assert.ok(['full','short','retry'].includes(variant));
  let requests = 0, metrics;
  globalThis.provider = async (prompt, history, opts) => {
    assert.equal(opts.taskKey,'jumpForward');
    assert.ok(++requests <= 2);
    const brief = variant === 'full' ? prompt : prompt.replace(original,candidate);
    assert.equal(prompt.split(original).length,2);
    assert.ok(brief.length <= prompt.length);
    assert.ok(Buffer.byteLength(brief) <= Buffer.byteLength(prompt));
    const mix = ['life','country','world'].map(key => {
      const m = brief.match(new RegExp('- '+key+' \\((?:about|exactly) (\\d+)'));
      assert.ok(m,key);
      return Number(m[1]);
    });
    if (variant === 'retry' && requests === 1) {
      return {rawText:'{"characterUpdates":["item add | name: Rejected token | category: Gear | quantity: 1"],"events":[{"title":"Incomplete'};
    }
    const {toolInput:answer} = await mock(brief,history,opts);
    const [personal,home,abroad] = mix;
    const domestic = days === 28 ? [feature,...country] : country;
    const rows = [life,domestic,world].flatMap((pool,k) => {
      assert.ok(mix[k] <= pool.length);
      return pool.slice(0,mix[k]).map(row => ({row,kind:['life','country','world'][k]}));
    });
    // Synthetic replies. The two styles share all facts, records and event slots.
    answer.events = rows.map(({row,kind},i) => ({
      id:'probe-'+i, date:addGameDays(bundle.game.gameDate,Math.floor(i*days/rows.length)),
      title:row[0], description:(brief.includes(candidate) ? '' : row[2] || '')+row[1],
      life:kind, playerRelated:kind==='life', public:kind!=='life', knownBy:[],
      importance:row===feature ? 'major' : 'minor', because:'others',
      concerns:kind==='world'?['France','Germany']:['United Kingdom']
    }));
    answer.characterUpdates = ['item add | name: Brass workshop key | category: Gear | quantity: 1'];
    answer.summary = 'A new workshop key arrives and a machinist offers a Friday deadline.';
    const json = JSON.stringify(answer);
    metrics = {requests, mix:{personal,home,abroad}, chars:json.length, bytes:Buffer.byteLength(json),
      promptDelta:brief.length-prompt.length, events:answer.events, cores:rows.map(({row})=>row[1])};
    return {rawText:json};
  };
  await jump({days,cannedTurn:false});
  assert.equal(requests,variant==='retry'?2:1);
  assert.ok(metrics);
  console.log('MEASURE',JSON.stringify(metrics));
};
