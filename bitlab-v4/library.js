// Device-only library. Audio bytes never leave this browser.
export const MAX_FILE=80*1024*1024, MAX_TOTAL=250*1024*1024, MAX_TRACKS=150;
export function fileMetadata(name){const stem=String(name).replace(/\.[^.]+$/,'').trim();const m=stem.match(/^(.+?)\s+-\s+(.+)$/);return m?{artist:m[1].trim(),title:m[2].trim()}:{artist:'File pribadi',title:stem||'Audio lokal'}}
export function isAudio(file){return Boolean(file&&(file.type?.startsWith('audio/')||/\.(mp3|m4a|wav|flac|aac|ogg|opus)$/i.test(file.name)))}
export function localTrack(record,makeURL=URL.createObjectURL){return {id:record.id,title:record.title,artist:record.artist,source:'Local',stream:makeURL(record.file),duration:0}}
function open(){return new Promise((resolve,reject)=>{const r=indexedDB.open('deni-bitlab-local',1);r.onupgradeneeded=()=>r.result.createObjectStore('audio',{keyPath:'id'});r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('Database sedang dipakai tab lain'))})}
async function transaction(mode,fn){const db=await open();try{return await new Promise((resolve,reject)=>{const tx=db.transaction('audio',mode);let result;tx.oncomplete=()=>resolve(result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('Transaksi dibatalkan'));const req=fn(tx.objectStore('audio'));req.onsuccess=()=>{result=req.result};})}finally{db.close()}}
export const listFiles=()=>transaction('readonly',s=>s.getAll());
export const saveFile=r=>transaction('readwrite',s=>s.put(r));
export const deleteFile=id=>transaction('readwrite',s=>s.delete(id));
export function withinLimit(records,file){return records.length<MAX_TRACKS&&file.size<=MAX_FILE&&records.reduce((a,r)=>a+r.file.size,0)+file.size<=MAX_TOTAL}
