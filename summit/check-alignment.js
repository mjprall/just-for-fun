#!/usr/bin/env node
/**
 * Summit rules ↔ playable version alignment checker.
 *
 * Run: node summit/check-alignment.js
 *
 * Verifies that the scoring and key rule behaviors described in RULES.md
 * match the logic implemented in play.js.
 */

const fs = require('fs');
const path = require('path');

const rulesPath = path.join(__dirname, 'RULES.md');
const playPath = path.join(__dirname, 'play.js');

const rules = fs.readFileSync(rulesPath, 'utf8');
const play = fs.readFileSync(playPath, 'utf8');

const checks = [];

function check(name, pass, detail = '') {
  checks.push({ name, pass, detail });
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`);
}

// --- Scoring presence ---
check('Ace = 1', /A:\s*1/.test(play) || /A:1/.test(play));
check('Face cards = 10', /J:\s*10/.test(play) && /Q:\s*10/.test(play) && /K:\s*10/.test(play));
check('Three-of-a-kind scores 0', /isThree/.test(play) && /isThree\(bottom\)/.test(play));
check('Same-suit run scores 0', /isRun/.test(play) && /same suit|isRun\(bottom\)/.test(play));
check('Middle pair scores 0', /isPair/.test(play) && /isPair\(mid\)/.test(play));
check('Trump scores 0', /c\.s !== trump/.test(play) || /!== trump/.test(play));

// --- Setup ---
check('6-card pyramid', /for \(let j = 0; j < 6/.test(play));
check('2 cards start face-up', /while \(faceUp\.size < 2\)/.test(play));
check('Trump from starter discard', /trumpCard = deck\.pop\(\)/.test(play) && /trump = trumpCard\.s/.test(play));

// --- Turn flow ---
check('Draw from deck or discard', /drawFrom\('deck'\)/.test(play) && /drawFrom\('discard'\)/.test(play));
check('Knock ends round', /function knock\(/.test(play) && /finalTurnsLeft/.test(play));
check('Last face-down flip ends round', /checkLastCard/.test(play) && /down\.length === 0/.test(play));
check('Others get final turn', /finalTurnsLeft = state\.players\.length - 1/.test(play));

// --- Known discrepancies (documented) ---
const alwaysFaceDownOnReplace = /faceUp\.delete\(idx\)/.test(play);
check(
  'Replace face-up keeps distinction (rules allow exception)',
  !alwaysFaceDownOnReplace,
  alwaysFaceDownOnReplace ? 'code always forces new card face-down' : 'ok'
);

const freeFlip = /flipCard\(idx\)/.test(play) && /phase === 'action'/.test(play);
check(
  'Only final card flip is special (rules)',
  !freeFlip,
  freeFlip ? 'code allows flipping any face-down card' : 'ok'
);

// Summary
const failed = checks.filter(c => !c.pass);
console.log('\n' + (failed.length === 0 ? 'All checks passed.' : `${failed.length} check(s) failed.`));
process.exit(failed.length === 0 ? 0 : 1);
