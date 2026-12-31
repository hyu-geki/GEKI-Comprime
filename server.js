const http=require('http');
const KEY=process.env.FFMPEG_MICRO_KEY;
const API='https://api.ffmpeg-micro.com';
function send(res,code,obj){res.writeHead(code,{'Content-Type':'application/json','Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Content-Type','Access-Control-Allow-Methods':'GET,POST,OPTIONS'});res.end(JSON.stringify(obj))}
async function api(path,opts={}){const r=await fetch(API+path,{...opts,headers:{Authorization:'Bearer '+KEY,'Content-Type':'application/json',...(opts.headers||{})}});const t=await r.text();let j;try{j=JSON.parse(t)}catch{j={raw:t}}return{status:r.status,body:j}}
const srv=http.createServer(async(req,res)=>{
 if(req.method==='OPTIONS')return send(res,200,{ok:true});
 const u=new URL(req.url,'http://x');
 if(u.pathname==='/')return send(res,200,{ok:true,service:'GEKI Comprime API'});
 let body='';req.on('data',c=>body+=c);req.on('end',async()=>{
  try{
   const data=body?JSON.parse(body):{};
   if(u.pathname==='/upload-url'){const r=await api('/v1/upload/presigned-url',{method:'POST',body:JSON.stringify(data)});return send(res,r.status,r.body)}
   if(u.pathname==='/confirm'){const r=await api('/v1/upload/confirm',{method:'POST',body:JSON.stringify(data)});return send(res,r.status,r.body)}
   if(u.pathname==='/compress'){const r=await api('/v1/transcodes',{method:'POST',body:JSON.stringify({inputs:[{url:data.fileUrl}],output:{format:'mp4',quality:'medium'}})});return send(res,r.status,r.body)}
   if(u.pathname.startsWith('/status/')){const id=u.pathname.split('/')[2];const r=await api('/v1/transcodes/'+id);return send(res,r.status,r.body)}
   if(u.pathname.startsWith('/download/')){const id=u.pathname.split('/')[2];const r=await api('/v1/transcodes/'+id+'/download');return send(res,r.status,r.body)}
   send(res,404,{error:'not found'});
  }catch(e){send(res,500,{error:String(e)})}
 });
});
srv.listen(process.env.PORT||3000);
