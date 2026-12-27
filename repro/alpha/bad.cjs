// 5309 refuses the key, 5310 never answers, 5311 answers nonsense
const h=require("http"),cors=r=>{r.setHeader("Access-Control-Allow-Origin","*");r.setHeader("Access-Control-Allow-Headers","*")};
h.createServer((q,r)=>{cors(r);if(q.method==="OPTIONS")return r.end();q.resume();r.statusCode=401;r.setHeader("Content-Type","application/json");r.end(JSON.stringify({error:{message:"Incorrect API key provided.",type:"invalid_request_error",code:"invalid_api_key"}}))}).listen(5309);
h.createServer((q,r)=>{cors(r);if(q.method==="OPTIONS")return r.end();q.resume()}).listen(5310);
h.createServer((q,r)=>{cors(r);if(q.method==="OPTIONS")return r.end();q.resume();r.setHeader("Content-Type","application/json");r.end(JSON.stringify({choices:[{index:0,finish_reason:"stop",message:{role:"assistant",content:"What a lovely day."}}]}))}).listen(5311);
