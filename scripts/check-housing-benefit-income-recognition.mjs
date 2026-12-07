import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {defaultYear, restoreYear, standardRentFor, rentBenefit, repairRatio} from '../public/scripts/housing-benefit-income-recognition-core.js';

assert.equal(defaultYear(new Date('2026-12-31T14:59:59Z')), '2026');
assert.equal(defaultYear(new Date('2026-12-31T15:00:00Z')), '2027');
assert.equal(restoreYear(new URLSearchParams('hh=4'), '2027'), '2026');
assert.equal(restoreYear(new URLSearchParams('year=2027&hh=4'), '2026'), '2027');
assert.equal(restoreYear(new URLSearchParams('year=2028'), '2027'), '2027');
const testRents = {zone1: {4:596000,6:731000}};
for (const [size, rent] of [[4,596000],[6,731000],[7,731000],[8,804100],[9,804100],[10,877200]]) {
  assert.equal(standardRentFor(testRents,'zone1',size),rent);
}
const base = {monthlyRent:450000,deposit:0,standardRent:596000,income:2217563,livelihood:2217563,eligible:true};
assert.equal(rentBenefit(base).estimatedBenefit,450000);
assert.equal(rentBenefit({...base,deposit:30000000}).estimatedBenefit,550000);
assert.equal(rentBenefit({...base,monthlyRent:0,deposit:120000000}).estimatedBenefit,400000);
assert.equal(rentBenefit({...base,income:2517564}).estimatedBenefit,360000);
assert.equal(rentBenefit({...base,monthlyRent:2990000}).estimatedBenefit,10000);
assert.equal(rentBenefit({...base,monthlyRent:5000}).estimatedBenefit,10000);
assert.equal(rentBenefit({...base,eligible:false}).estimatedBenefit,0);
assert.equal(rentBenefit({...base,monthlyRent:0}).estimatedBenefit,0);
const limits = {livelihood:2217563,medical:2771954,housing:3326345};
for (const [income, ratio] of [[2217563,1],[2217564,0.9],[2771954,0.9],[2771955,0.8],[3326345,0.8],[3326346,0]]) {
  assert.equal(repairRatio(income,limits),ratio);
}

const output = 'dist/tools/housing-benefit-income-recognition/index.html';
if (existsSync(output)) {
  const html = readFileSync(output,'utf8');
  const config = JSON.parse(html.match(/<script[^>]*id="hbirc-data"[^>]*>(.*?)<\/script>/s)[1]);
  assert.equal(config.thresholds['2026'][3].housing,3117474);
  assert.equal(config.thresholds['2027'][3].housing,3326345);
  assert.equal(config.thresholds['2027'][7].housing,5364542);
  assert.equal(config.standardRent['2026'].zone1[4],571000);
  assert.equal(config.standardRent['2027'].zone1[4],596000);
  assert.deepEqual(Object.values(config.repairTable).map(row=>row.baseAmount),[5900000,10950000,16010000]);
  assert.ok(html.includes('data-hbirc="year"') && html.includes('data-hbirc="rentDeposit"'));
}
console.log('주거급여 검증 통과: 적용 연도·기존 링크·급지별 임대료·보증금·자기부담·수선비 경계');
