// Server-side metadata only. A page of recent uploads is never evidence
// that a video outside the window has been removed.
import {channel} from './catalog.mjs';

const idOk=id=>typeof id==='string'&&/^[\w-]{11}$/.test(id);
const ensure=(ok,message)=>{if(!ok)throw new Error(message)};
const states=['available','private','removed','unavailable','missing','duplicate'];

export function youtube(key,request=fetch){
  ensure(key,'A server-side YouTube API key is required');
  return async (resource,params)=>{
    const url=new URL('https://www.googleapis.com/youtube/v3/'+resource);
    url.search=new URLSearchParams(params);
    // Keep the key out of URLs and errors, including deployment logs.
    const r=await request(url,{headers:{'X-Goog-Api-Key':key},signal:AbortSignal.timeout(18000),redirect:'error'});
    ensure(r.ok,'Metadata request failed for '+resource+' ('+r.status+')');
    return r.json();
  };
}

export async function collectUploads(api,mode='full'){
  ensure(['full','recent'].includes(mode),'Unknown scan mode');
  const info=await api('channels',{part:'contentDetails,statistics',id:channel});
  const ch=info.items?.[0],uploads=ch?.contentDetails?.relatedPlaylists?.uploads;
  const videoCount=Number(ch?.statistics?.videoCount);
  ensure(ch?.id===channel&&uploads&&Number.isSafeInteger(videoCount)&&videoCount>=0,'Wrong channel or missing count');
  const seen=new Set(),listed=[],records=new Map(),duplicates=new Set();
  let token='',total,pages=0;
  do{
    ensure(typeof token==='string'&&!seen.has(token),'Repeated page token');
    seen.add(token);
    const result=await api('playlistItems',{part:'contentDetails,status',playlistId:uploads,maxResults:50,
      ...(token?{pageToken:token}:{})});
    const n=result.pageInfo?.totalResults;
    ensure(Number.isSafeInteger(n)&&n>=0&&Array.isArray(result.items),'Missing playlist page');
    total??=n;pages++;
    ensure(n===total&&result.items.length<=50,'Playlist changed during read');
    ensure(!result.nextPageToken||result.items.length,'Empty intermediate page');
    for(const entry of result.items){
      const id=entry.contentDetails?.videoId;
      ensure(idOk(id),'Invalid playlist ID');
      listed.push(id);
      if(records.has(id))duplicates.add(id);
      else records.set(id,{id,availability:entry.status?.privacyStatus==='public'?'unavailable':'private'});
    }
    ensure(listed.length<=total,'Page overflow');
    token=result.nextPageToken;
    if(mode==='recent')break;
  }while(token);
  ensure(listed.length===(mode==='full'?total:Math.min(50,total)),'Incomplete playlist');
  const ids=[...records.keys()];
  for(let i=0;i<ids.length;i+=50){
    const batch=ids.slice(i,i+50),expected=new Set(batch);
    const details=await api('videos',{part:'snippet,contentDetails,status',id:batch.join(','),
      fields:'items(id,snippet(channelId,title),contentDetails(duration,caption),status(privacyStatus,uploadStatus,embeddable))'});
    ensure(Array.isArray(details.items),'Missing video response');
    for(const video of details.items){
      const {id,status,snippet,contentDetails}=video;
      ensure(expected.delete(id),'Duplicate or unexpected video detail');
      const row=records.get(id);
      if(status?.uploadStatus==='deleted')row.availability='removed';
      else if(status?.privacyStatus!=='public'||row.availability==='private')row.availability='private';
      else if(status.uploadStatus==='processed'&&snippet?.channelId===channel&&
        typeof snippet.title==='string'&&snippet.title.trim()&&contentDetails?.duration){
        const caption=contentDetails.caption;
        Object.assign(row,{availability:'available',originalTitle:snippet.title,duration:contentDetails.duration,
          embeddable:typeof status.embeddable==='boolean'?status.embeddable:null,
          captionsListed:caption==='true'||caption===true?true:caption==='false'||caption===false?false:null});
      }
    }
  }
  for(const id of duplicates)records.set(id,{id,availability:'duplicate'});
  return {mode,channelId:channel,pages,videoCount,total,listed,records:[...records.values()]};
}

export function reconcile(previous,scan){
  ensure(scan.channelId===channel&&['full','recent'].includes(scan.mode),'Wrong channel or mode');
  const rows=new Map(),reported=new Set();
  for(const record of previous){
    const {id,availability,originalTitle,duration,captionsListed,embeddable}=record;
    ensure(idOk(id)&&!rows.has(id)&&states.includes(availability),'Invalid previous snapshot');
    rows.set(id,{id,availability,...(availability==='available'?{originalTitle,duration,
      embeddable:typeof embeddable==='boolean'?embeddable:null,
      captionsListed:typeof captionsListed==='boolean'?captionsListed:null}:{})});
  }
  for(const item of scan.records){
    ensure(idOk(item.id)&&!reported.has(item.id)&&states.includes(item.availability),'Invalid scan row');
    reported.add(item.id);rows.set(item.id,item);
  }
  if(scan.mode==='full')for(const id of rows.keys()){
    if(!reported.has(id))rows.set(id,{id,availability:'missing'});
  }
  // Review decisions live separately, keyed by ID. Reconciliation never
  // assigns an approval or changes a withheld decision.
  return [...rows.values()];
}

export function summary(scan,known=[]){
  const counts=Object.fromEntries(states.map(k=>[k,0]));
  const previous=known.map(id=>({id,availability:'unavailable'}));
  const found=new Set();
  for(const row of reconcile(previous,scan)){
    counts[row.availability]++;
    if(row.availability==='available')found.add(row.id);
  }
  return {mode:scan.mode,pages:scan.pages,reported:scan.videoCount,total:scan.total,entries:scan.listed.length,
    unique:scan.records.length,...counts,matched:known.filter(id=>found.has(id)).length};
}
