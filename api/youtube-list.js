'use strict';
module.exports=async(req,res)=>{
 const reply=(status,data,cache='no-store')=>{res.setHeader('Cache-Control',cache);return res.status(status).json(data)};
 if(req.method!=='GET')return reply(405,{error:'GET only'});
 const id=req.query?.id;if(typeof id!=='string'||!(/^[A-Za-z0-9_-]{10,150}$/.test(id)))return reply(400,{error:'Playlist ID tidak valid'});
 const key=process.env.YOUTUBE_API_KEY;if(!key)return reply(503,{error:'YOUTUBE_API_KEY belum diatur di Vercel.'});
 const u=new URL('https://www.googleapis.com/youtube/v3/playlistItems');u.search=new URLSearchParams({part:'snippet',playlistId:id,maxResults:'50',key}).toString();
 try{const r=await fetch(u,{signal:AbortSignal.timeout(8000)});if(!r.ok)return reply(502,{error:'YouTube Data API HTTP '+r.status+' — periksa key, kuota dan akses playlist.'});const j=await r.json();const items=(j.items||[]).map(x=>x.snippet).filter(x=>/^[A-Za-z0-9_-]{11}$/.test(x?.resourceId?.videoId||'')).map(x=>({id:x.resourceId.videoId,title:String(x.title||'').slice(0,250),artist:String(x.videoOwnerChannelTitle||'').slice(0,150)}));return reply(200,{items,more:!!j.nextPageToken},'public, max-age=60, s-maxage=120')}catch{return reply(502,{error:'YouTube Data API tidak dapat dihubungi'})}
};
