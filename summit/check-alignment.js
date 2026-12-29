#!/usr/bin/env node
/**
 * Summit rules ↔ playable version alignment checker.
 *
 * Run: node summit/check-alignment.js
 */

const fs = require('fs');
const path = require('path');

const rulesPath = path.join(__dirname, 'RULES.md');
const playPath = path.join(__dirname, 'play.js');
const tutorialPath = path.join(__dirname, 'tutorial.js');

const rules = fs.readFileSync(rulesPath, 'utf8');
const play = fs.readFileSync(playPath, 'utf8');
const tutorial = fs.readFileSync(tutorialPath, 'utf8');

const checks = [];

function check(name, pass, detail = '') {
  checks.push({ name, pass, detail });
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`);
}

// Scoring
check('Ace = 1', /A:\s*1/.test(play) || /A:1/.test(play));
check('Face cards = 10', /J:\s*10/.test(play) && /Q:\s*10/.test(play) && /K:\s*10/.test(play));
check('Three-of-a-kind scores 0', /isThree/.test(play) && /isThree\(bottom\)/.test(play));
check('Ordered run scores 0', /isOrderedRun/.test(play) && /isRun\(bottom/.test(play) && /in order left to right/.test(rules));
check('Only trump faces are wild', /isWild/.test(play) && /J.*Q.*K.*trump|trump face/.test(rules));
check('Trump faces wild in bottom runs', /isWild/.test(play) && /isRun/.test(play) && /trump face cards are wild|Trump face cards are wild/.test(rules));
check('Middle pair scores 0', /isPair/.test(play) && /isPair\(mid/.test(play));
check('Trump faces wild in middle pair', /isPair\(cards, trump\)/.test(play) && /trump face/.test(rules));
check('Any trump scores 0 on top', /m\[0\]\.s !== trump/.test(play) && /Any trump suit card/.test(rules));

// Setup
check('6-card pyramid', /for \(let j = 0; j < 6/.test(play));
check('2 cards start face-up', /while \(faceUp\.size < 2\)/.test(play) || /faceUp\.size < 2/.test(play));
check('Trump from starter discard', /trumpCard = deck\.pop\(\)/.test(play) && /trump = trumpCard\.s/.test(play));

// Turn flow
check('Draw from deck or discard', /drawFrom\('deck'\)/.test(play) && /drawFrom\('discard'\)/.test(play));
check('First player cannot take opening discard', /firstPlayerTurn/.test(play) && /cannot take the opening discard|cannot\*\* take the opening/.test(rules));
check('No knock', !/function knock\(/.test(play) && !/knockBtn/.test(play) && !/Knock/.test(rules));
check('Last face-down flip ends round', /down\.length === 0/.test(play) && /flipped their last card/.test(play));
check('Others get final turn', /finalTurnsLeft = state\.players\.length - 1/.test(play));

// Tutorial consistency
check('Tutorial: ordered runs', /in order left to right/.test(tutorial));
check('Tutorial: trump faces wild', /trump face|J.*Q.*K.*trump|wild/.test(tutorial));
check('Tutorial: trump faces wild in pair', /trump face|wild for the pair|wild in the middle/.test(tutorial));
check('Tutorial: any trump scores 0 on top', /any trump|Any trump/.test(tutorial));
check('Tutorial: no knock', !/knocking/.test(tutorial) && !/Knock/.test(tutorial));
check('Tutorial: first-player discard lock', /cannot.*opening discard|First player exception/.test(tutorial));

const failed = checks.filter(c => !c.pass);
console.log('\n' + (failed.length === 0 ? 'All checks passed.' : `${failed.length} check(s) failed.`));
process.exit(failed.length === 0 ? 0 : 1);
