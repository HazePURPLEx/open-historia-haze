import s from "./stone.mjs"; export default {chains:s.chains.map(c=>({...c,r:c.r.map(v=>v+.03)})),skin:({d,seam})=>{seam[0]=seam[1]=seam[2]=0;return d;}};
