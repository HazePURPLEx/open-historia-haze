import {registerHooks} from 'node:module';
import {readFileSync} from 'node:fs';
// Fail closed on unhandled AI and network requests. Node has no Vite or map renderer.
// The candidate module is read from a temporary directory with its imports resolved
// against the original URL. Nothing in src is written.

const schedule = new URL('../../../src/runtime/schedule.js',import.meta.url).href;
const adapters = new Map([
  ['react','export const useSyncExternalStore=()=>{ throw Error("React called") },useEffect=useSyncExternalStore,useState=useSyncExternalStore;'],
  ['pmtiles','export class PMTiles {constructor(){throw Error("map requested")}}; export class Protocol {}; export class SharedPromiseCache {}'],
  ['dayjs','export default s=>({isValid:()=>false})'],
  ['@noble/hashes/sha2.js','import {createHash} from "node:crypto";export const sha256=data=>new Uint8Array(createHash("sha256").update(data).digest())'],
  ['./main.jsx','export const callAI=(...args)=>globalThis.provider(...args), geminiDeclaresTaskFunction=()=>false,providerSupportsBatch=()=>false,taskMayReachGemini=()=>false,restoreAIBatch=()=>globalThis.unexpected("batch"),retrieveAIBatch=restoreAIBatch,submitAIBatch=restoreAIBatch,sendDiplomaticMessageOnceOff=restoreAIBatch;']
]);
registerHooks({resolve(s,ctx,next){return adapters.has(s)?{url:"data:text/javascript,"+encodeURIComponent(adapters.get(s)),shortCircuit:true}:next(s,ctx)},load(url,c,next){
if(url.startsWith("file:")&&url.endsWith(".json"))return {format:"module",source:"export default "+readFileSync(new URL(url),"utf8"),shortCircuit:true};
if(url===schedule && process.env.OH_QA_SCHEDULE)return {format:"module",source:readFileSync(process.env.OH_QA_SCHEDULE,"utf8"),shortCircuit:true};
if(url.startsWith('file:')&&url.endsWith('.js')&&url.includes('/src/')){
const s=readFileSync(new URL(url),'utf8');if(s.includes('import.meta.env'))return {format:"module",source:s.replaceAll('import.meta.env','({})'),shortCircuit:true}
}return next(url,c)}});
globalThis.unexpected=x=>{console.error("Unexpected",x);process.exitCode=7;throw Error("Unexpected "+x)};
globalThis.fetch=globalThis.unexpected;
