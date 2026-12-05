import test from 'node:test';
import assert from 'node:assert/strict';
import {createPublicPageLoader} from '../lib/public-page-cache.js';
function harness(maxEntries=2){let t=0,result={kind:'found',page:{heading:'Test'}},calls=0;const load=createPublicPageLoader({fetchPage:async()=>{calls++;return result},now:()=>t,maxEntries,staleMs:300000});return {load,time:v=>t=v,reply:v=>result=v,calls:()=>calls};}
const outage={kind:'unavailable',retryable:true};
test('fresh updates are always fetched and cached separately',async()=>{const h=harness();assert.equal((await h.load('a')).stale,false);h.reply({kind:'found',page:{heading:'Changed'}});assert.equal((await h.load('a')).page.heading,'Changed');assert.equal(h.calls(),2);});
test('transient errors use last published snapshot for less than five minutes',async()=>{const h=harness();await h.load('a');h.reply(outage);h.time(299999);assert.equal((await h.load('a')).stale,true);h.time(300000);assert.equal((await h.load('a')).kind,'unavailable');});
test('confirmed missing or unpublished pages invalidate snapshots',async()=>{const h=harness();await h.load('a');h.reply({kind:'missing'});assert.equal((await h.load('a')).kind,'missing');h.reply(outage);assert.equal((await h.load('a')).kind,'unavailable');});
test('nonretryable failures invalidate snapshots',async()=>{const h=harness();await h.load('a');h.reply({kind:'unavailable',retryable:false});assert.equal((await h.load('a')).kind,'unavailable');h.reply(outage);assert.equal((await h.load('a')).kind,'unavailable');});
test('bounded cache evicts oldest and isolates slugs',async()=>{const h=harness();await h.load('a');await h.load('b');await h.load('c');h.reply(outage);assert.equal((await h.load('a')).kind,'unavailable');assert.equal((await h.load('b')).stale,true);assert.equal((await h.load('unknown')).kind,'unavailable');});
test('invalid slugs do not query database',async()=>{const h=harness();assert.equal((await h.load('../bad')).kind,'missing');assert.equal(h.calls(),0);});
test('simultaneous reads share a single fetch',async()=>{const h=harness();await Promise.all([h.load('a'),h.load('a')]);assert.equal(h.calls(),1);});
