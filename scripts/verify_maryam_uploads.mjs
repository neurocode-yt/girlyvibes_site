import assert from 'node:assert/strict';
import {channel} from './maryam-episodes/catalog.mjs';
import {collectUploads,reconcile,summary,youtube} from './maryam-episodes/uploads.mjs';

const id=n=>'test'+String(n).padStart(7,'0');
const ids=Array.from({length:123},(_,i)=>id(i));
function source({list=ids,privacy={},upload={},missing=[],channelId=channel,alter=x=>x}={}){
  return async (resource,params)=>{
    if(resource==='channels'){
      assert.equal(params.id,channel);
      return {items:[{id:channelId,contentDetails:{relatedPlaylists:{uploads:'fixture'}},statistics:{videoCount:list.length}}]};
    }
    if(resource==='playlistItems'){
      assert.equal(params.playlistId,'fixture');
      const offset=Number(params.pageToken||0),end=offset+50;
      const items=list.slice(offset,end).map(videoId=>({contentDetails:{videoId},status:{privacyStatus:privacy[videoId]||'public'}}));
      return alter({pageInfo:{totalResults:list.length},items,nextPageToken:list.length>end?String(end):undefined},offset);
    }
    assert.equal(resource,'videos');
    const group=params.id.split(',');
    assert(group.length&&group.length<=50);
    return {items:group.filter(v=>!missing.includes(v)).reverse().map(id=>({
      id,snippet:{title:'Example '+id,channelId},contentDetails:{duration:'PT1M31S',
        caption:['true','false',undefined][Number(id.slice(-2))%3]},
      status:{privacyStatus:privacy[id]||'public',uploadStatus:upload[id]||'processed',
        embeddable:[true,false,undefined][Number(id.slice(-2))%3]},
    }))};
  };
}
const full=await collectUploads(source()),recent=await collectUploads(source(),'recent');
assert.deepEqual(full.listed,ids);
assert.equal(full.pages,3);assert.equal(recent.pages,1);
assert.deepEqual(full.records.slice(0,3).map(r=>r.captionsListed),[true,false,null]);
assert.deepEqual(full.records.slice(0,3).map(r=>r.embeddable),[true,false,null]);
assert.deepEqual(full.records.slice(0,50),recent.records);
assert.equal(summary(full,ids).matched,123);
assert.equal(summary(full,ids.slice(0,3)).available,123);
const after=await collectUploads(source({list:[id(500),...ids.slice(1)],privacy:{[id(1)]:'private',[id(2)]:'unlisted'},
  upload:{[id(3)]:'deleted'},missing:[id(4)]}));
assert.equal(after.records[0].id,id(500));
const old=structuredClone(full.records),rows=reconcile(old,after);
assert.deepEqual(old,full.records);assert.equal(rows.length,124);
assert.deepEqual(rows.slice(0,5).map(r=>r.availability),['missing','private','private','removed','unavailable']);
for(const row of rows.slice(0,5))assert.deepEqual(Object.keys(row),['id','availability']);
assert.equal(summary(after,ids).missing,1);
const rolling=reconcile(old,await collectUploads(source({list:[id(500),...ids.slice(1)]}),'recent'));
assert.equal(rolling.length,124);assert.deepEqual(rolling[0],old[0]);assert.deepEqual(rolling[122],old[122]);
assert.equal(reconcile(rows,full)[0].availability,'available');
const overlap=await collectUploads(source({list:[...ids,id(0)]}));
assert.equal(summary(overlap).duplicate,1);assert.equal(summary(overlap).unique,123);
assert.deepEqual(overlap.records[0],{id:id(0),availability:'duplicate'});
assert.throws(()=>reconcile([old[0],old[0]],full));
assert.throws(()=>reconcile([],{...full,channelId:'wrong'}));
await assert.rejects(collectUploads(source({channelId:'another'})),/Wrong channel/);
await assert.rejects(collectUploads(source({list:['bad']})),/Invalid playlist/);
await assert.rejects(collectUploads(source({alter:p=>({...p,nextPageToken:null})})),/Incomplete/);
await assert.rejects(collectUploads(source({alter:p=>({...p,nextPageToken:'50'})})),/Repeated/);
await assert.rejects(collectUploads(source({alter:(p,n)=>({...p,pageInfo:{totalResults:123+n}})})),/changed/);
await assert.rejects(collectUploads(source({alter:p=>({...p,items:[]})})),/Empty/);
await assert.rejects(collectUploads(source({alter:p=>({...p,items:p.items.slice(1)})}),'recent'),/Incomplete/);
assert.throws(()=>youtube(''));
const simulated=youtube('unit-test-only',async(url,opts)=>{
  assert.equal(opts.headers['X-Goog-Api-Key'],'unit-test-only');
  assert.equal(url.origin,'https://www.googleapis.com');
  assert(!url.href.includes('unit-test-only'));assert.equal(opts.redirect,'error');
  return {ok:false,status:403};
});
await assert.rejects(collectUploads(simulated),err=>err.message==='Metadata request failed for channels (403)');
console.log('Recent and full inventories, reordered details, hidden, missing, duplicate and deleted uploads, incomplete pages and redacted errors passed.');
