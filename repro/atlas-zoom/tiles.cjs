// Stand-in map servers: heights and streets drawn from Natural Earth's land, each answer kept back a while.
const http=process.env.TLS?{createServer:h=>require("https").createServer({key:require("fs").readFileSync(__dirname+"/k.pem"),cert:require("fs").readFileSync(__dirname+"/c.pem")},(q,r)=>{q.url=q.url.replace("/elevation-tiles-prod/terrarium/","/h/");h(q,r)}),request:require("http").request}:require("http"),{PNG}=require("pngjs"),topo=require("topojson-client"),gv=require("geojson-vt"),vt=require("vt-pbf");
const G=gv.default||gv, wait=+process.env.WAIT||250, port=+process.env.TPORT||5301;
const t=require("world-atlas/land-50m.json"), land=topo.feature(t,t.objects.land);
const idx=G(land,{maxZoom:14,indexMaxZoom:5,tolerance:2,extent:4096,buffer:64});
const rings=(z,x,y)=>{const f=idx.getTile(z,x,y); return f?f.features.flatMap(q=>q.geometry):[]};
const area=r=>{let s=0;for(let i=0,j=r.length-1;i<r.length;j=i++)s+=(r[j][0]-r[i][0])*(r[i][1]+r[j][1]);return s};
function png(z,x,y){const p=new PNG({width:256,height:256}),R=rings(z,x,y);
 for(let j=0;j<256;j++){const Y=(j+.5)*16,xs=[];for(const r of R)for(let i=0,k=r.length-1;i<r.length;k=i++){const a=r[k],b=r[i];if((a[1]>Y)!==(b[1]>Y))xs.push((a[0]+(Y-a[1])*(b[0]-a[0])/(b[1]-a[1]))/16)}
  xs.sort((a,b)=>a-b);let n=0;for(let i=0;i<256;i++){while(n<xs.length&&xs[n]<i+.5)n++;
   const e=32768+(n%2?200:-3500),o=(j*256+i)*4;p.data[o]=e>>8;p.data[o+1]=e&255;p.data[o+2]=0;p.data[o+3]=255}}
 return PNG.sync.write(p)}
function pbf(z,x,y){const R=rings(z,x,y),geometry=[];
 for(let j=0;j<256;j++){const Y=(j+.5)*16,xs=[-64];for(const r of R)for(let i=0,k=r.length-1;i<r.length;k=i++){const a=r[k],b=r[i];if((a[1]>Y)!==(b[1]>Y))xs.push(a[0]+(Y-a[1])*(b[0]-a[0])/(b[1]-a[1]))}
  xs.push(4160);xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2){const a=Math.round(xs[i]),b=Math.round(xs[i+1]);if(b>a)geometry.push([[a,j*16],[b,j*16],[b,j*16+16],[a,j*16+16],[a,j*16]])}}
 const water={features:geometry.map(g=>({type:3,geometry:[g],tags:{class:"ocean"}}))};
 const roads={features:[]};if(z>=9)for(let i=0;i<8;i++){roads.features.push({type:2,geometry:[[[0,i*512+200],[4096,i*512+300]]],tags:{class:"primary"}},{type:2,geometry:[[[i*512+100,0],[i*512+250,4096]]],tags:{class:"primary"}})}
 return Buffer.from(vt.fromGeojsonVt({water,transportation:roads},{version:2}))}
const kept=new Map();let asked=0,dropped=0;
http.createServer((q,r)=>{r.setHeader("access-control-allow-origin","*");
 if(q.url==="/count"){r.end(JSON.stringify({asked,dropped}));asked=dropped=0;return}
 if(q.url==="/planet"){r.setHeader("content-type","application/json");return r.end(JSON.stringify({tilejson:"3.0.0",tiles:[process.env.TLS?"https://tiles.openfreemap.org/v/{z}/{x}/{y}.pbf":`http://127.0.0.1:${port+1}/v/{z}/{x}/{y}.pbf`],minzoom:0,maxzoom:14,vector_layers:[]}))}
 const m=q.url.match(/^\/(h|v)\/(\d+)\/(\d+)\/(\d+)/);if(!m){r.statusCode=404;return r.end()}
 asked++;let gone=false;r.on("close",()=>{if(!r.writableEnded){gone=true;dropped++}});
 setTimeout(()=>{if(gone)return;let b=kept.get(q.url);if(!b){b=(m[1]==="h"?png:pbf)(+m[2],+m[3],+m[4]);kept.set(q.url,b)}
  r.setHeader("content-type",m[1]==="h"?"image/png":"application/x-protobuf");r.setHeader("cache-control","public, max-age=86400");r.end(b)},wait*(.6+Math.random()*.8));
}).listen(port).on("error",e=>{console.error(e);process.exit(1)});
if(!process.env.TLS)http.createServer((q,r)=>{const o=http.request({port,path:q.url},a=>{r.writeHead(a.statusCode,a.headers);a.pipe(r)});r.on("close",()=>o.destroy());o.on("error",()=>r.destroy());o.end()}).listen(port+1);
const fs=require("fs"),c=require("world-atlas/countries-50m.json"),fc=topo.feature(c,c.objects.countries);
fc.features.forEach((f,i)=>f.properties={c:["#8a7f99","#c98b4b","#6f9b7a","#c9627c","#7d93c0","#c8b25a","#9a7fb5"][i%7]});fs.writeFileSync(__dirname+"/site/countries.json",JSON.stringify(fc));console.log("up");
