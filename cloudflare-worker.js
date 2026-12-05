const corsHeaders = {
  "Access-Control-Allow-Origin": "https://mundhegv15.github.io",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Vary": "Origin"
};
function json(data,status=200){return new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8",...corsHeaders}})}
export default {async fetch(request,env){
  const origin=request.headers.get("Origin");
  if(origin && origin!=="https://mundhegv15.github.io") return json({error:"Origin not allowed"},403);
  if(request.method==="OPTIONS") return new Response(null,{status:204,headers:corsHeaders});
  const url=new URL(request.url);
  if(url.pathname==="/"||url.pathname==="/health") return json({ok:true,service:"MyDrive YouTube search API"});
  if(url.pathname!=="/search"||request.method!=="GET") return json({error:"Not found"},404);
  if(!env.YOUTUBE_API_KEY) return json({error:"Server API key is not configured"},500);
  const q=(url.searchParams.get("q")||"").trim();
  if(!q||q.length>100) return json({error:"Enter a search term up to 100 characters"},400);
  const api=new URL("https://www.googleapis.com/youtube/v3/search");
  api.search=new URLSearchParams({part:"snippet",type:"video",maxResults:"10",q,key:env.YOUTUBE_API_KEY}).toString();
  const upstream=await fetch(api.toString()),body=await upstream.json();
  if(!upstream.ok) return json({error:body?.error?.message||"YouTube API request failed"},upstream.status);
  const items=(body.items||[]).map(item=>({videoId:item.id?.videoId,title:item.snippet?.title||"",channelTitle:item.snippet?.channelTitle||"",thumbnail:item.snippet?.thumbnails?.medium?.url||item.snippet?.thumbnails?.default?.url||""})).filter(x=>x.videoId);
  return json({items});
}};
