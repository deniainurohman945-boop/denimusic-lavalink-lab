'use strict';
// Only an explicitly controlled HTTPS directory, never an arbitrary remote URL.
const pathOK=/^\/[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_-]+)*\/[A-Za-z0-9_-]+\.(mp3|m4a|aac|wav|ogg|opus|flac)$/i;
function allowedAudio(value,base){
  try {const u=new URL(value), b=new URL(base);if(b.protocol!=='https:'||b.username||b.password||b.search||b.hash||!b.pathname.endsWith('/')||b.pathname==='/')return null;
    if(u.protocol!=='https:'||u.origin!==b.origin||u.username||u.password||u.search||u.hash||!u.pathname.startsWith(b.pathname)||!pathOK.test(u.pathname)||value.length>1000)return null;
    return u.href;
  }catch{return null}
}
function reply(res,status,data,cache='no-store'){res.setHeader('Cache-Control',cache);return res.status(status).json(data)}
async function handler(req,res){
  if(req.method!=='GET')return reply(res,405,{error:'GET only'});
  const origin=process.env.LAVALINK_URL, password=process.env.LAVALINK_PASSWORD;
  let base;try{base=new URL(origin);if(base.protocol!=='https:'||base.username||base.password||base.pathname!=='/'||base.search||base.hash||!password||password.length<24||password.startsWith('GANTI_'))throw Error()}catch{return reply(res,503,{error:'Atur LAVALINK_URL dan LAVALINK_PASSWORD (min. 24 karakter) di Vercel.'})}
  const mode=req.query?.mode||'status';let url=null, target;
  if(mode==='status')target=new URL('/v4/info',base);
  else if(mode==='load'){
    url=allowedAudio(req.query?.url,process.env.AUDIO_BASE_URL);if(!url)return reply(res,400,{error:'Link harus ada di AUDIO_BASE_URL (folder HTTPS milikmu, tanpa token/query).'});
    target=new URL('/v4/loadtracks',base);target.searchParams.set('identifier',url);
  }else return reply(res,400,{error:'Mode tidak dikenal'});
  try{const r=await fetch(target,{headers:{Authorization:password,Accept:'application/json'},redirect:'error',signal:AbortSignal.timeout(8000)});
    if(!r.ok)return reply(res,502,{error:'Lavalink HTTP '+r.status+' — periksa domain, password, dan log Railway.'});
    const j=await r.json();
    if(mode==='status')return reply(res,200,{ok:true,version:String(j.version?.semver||'4.x')},'public, max-age=10, s-maxage=30');
    if(j.loadType!=='track'||!j.data?.info)return reply(res,422,{error:'Lavalink tidak menemukan track audio yang didukung.'});
    const i=j.data.info;
    return reply(res,200,{url,title:String(i.title||'').slice(0,200),artist:String(i.author||'').slice(0,200),duration:Math.max(0,Number(i.length)||0)/1000},'public, max-age=60, s-maxage=120');
  }catch{return reply(res,502,{error:'Railway tidak dapat dihubungi / timeout. Periksa deployment.'})}
}
module.exports=handler;
