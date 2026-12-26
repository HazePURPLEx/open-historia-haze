/*! Open Historia — how the scene screen looks © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The look the owner played and shaped on 24 December 2026: the scene across the whole top, the night's words on the left, the two of them on the right,
// and everything else he can do open underneath. Flat colours only, and no purple.
export const NIGHT_CSS = `
.oh-night{--bg:#1a0b11;--pan:#2a121b;--btn:#401c2a;--line:#5c2a3c;--tx:#fdf0f2;--mu:#d9aebb;--hot:#d42f6b;--cr:#f4e1d8;--deep:#12070b;position:fixed;inset:0;z-index:10045;overflow:auto;background:var(--bg);color:var(--tx);font:16px/1.5 Figtree,Inter,system-ui,sans-serif;scrollbar-color:var(--line) transparent}
.oh-night *{box-sizing:border-box}.oh-night [hidden]{display:none!important}
.oh-night-page{max-width:1240px;margin:auto;display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:24px 32px;padding:0 24px 32px;align-items:start}
.oh-night button{font:inherit;color:var(--tx);background:var(--btn);border:1px solid transparent;border-radius:12px;min-height:46px;padding:0 14px;cursor:pointer}
.oh-night button:hover:not(:disabled){border-color:var(--mu)}.oh-night button:disabled{opacity:.42;cursor:not-allowed}
.oh-night button:focus-visible,.oh-night input:focus-visible,.oh-night [tabindex]:focus-visible{outline:2px solid var(--cr);outline-offset:2px}
.oh-night button.on,.oh-night button[aria-pressed="true"]{background:var(--hot);color:#fff;font-weight:600}
.oh-night p{margin:0}
.oh-night-hero{grid-column:1/-1;margin:0 -24px;position:relative;height:clamp(340px,42vw,480px);background:#231b17}
.oh-night-pic{position:absolute;inset:0;overflow:hidden;background:#231b17}
.oh-night .oh-scene-stage{position:absolute;inset:0;overflow:hidden}.oh-night .oh-scene-stage>div{position:absolute;inset:0}
.oh-night .oh-scene-stage>span{position:absolute;inset:0;background:#231b17;display:grid;place-content:center;color:var(--mu);font-size:15px}
.oh-night .oh-scene-stage>.veil{transition:opacity .32s,visibility 0s}.oh-night .oh-scene-stage>.veil[data-gone]{opacity:0;visibility:hidden;transition:opacity .6s,visibility 0s .6s}
.oh-night-name{position:absolute;left:24px;top:12px;max-width:calc(100% - 48px);margin:0;font:italic 400 clamp(38px,6vw,68px)/1 Georgia,serif;background:rgba(26,11,17,.72);padding:4px 22px 10px 16px;border-radius:12px}
.oh-night-name.long{font-size:clamp(28px,3.6vw,44px);line-height:1.1;max-width:52%}
.oh-night-top{position:absolute;right:0;top:0;max-width:62%;display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;padding:16px 24px}
.oh-night-top button,.oh-night-top span{min-height:38px;font-size:14px;background:rgba(26,11,17,.86);border-color:transparent}
.oh-night-top span{display:flex;align-items:center;padding:0 12px;border-radius:12px}.oh-night-top [role=group]{display:flex;gap:8px;flex-wrap:wrap;padding:0;background:none}
.oh-night-top p{text-align:right;font-size:14px;line-height:1.4}.oh-night .oh-night-top p{flex:0 1 auto;margin-left:auto;padding:6px 12px;border-radius:12px;background:rgba(26,11,17,.86);color:var(--mu)}
.oh-night-voices{position:absolute;left:24px;right:24px;bottom:22px;display:flex;justify-content:space-between;gap:16px;align-items:flex-end;pointer-events:none}
.oh-night button.oh-night-voice{pointer-events:auto;text-align:left;border:0;border-radius:20px;padding:12px 18px;max-width:44%;font-size:18px;line-height:1.35;color:#fff;background:#1d5e9e;border-bottom-left-radius:4px}
.oh-night-voice small{display:block;font-size:13px;font-weight:600;color:#cfe6fb}
.oh-night button.oh-night-voice.hers{margin-left:auto;background:#b3265a;border-bottom-left-radius:20px;border-bottom-right-radius:4px}.oh-night-voice.hers small{color:#ffd9e5}
.oh-night button.oh-night-voice:disabled{opacity:1;filter:saturate(.55)}
.oh-night-line{grid-column:1/-1;margin-top:-10px;display:flex;flex-wrap:wrap;gap:6px 24px;justify-content:space-between;align-items:baseline}
.oh-night-steps{display:flex;gap:6px 18px;margin:0;padding:0;list-style:none;flex-wrap:wrap}
.oh-night-steps li{color:var(--mu);font-size:15px;padding-bottom:3px;border-bottom:3px solid transparent}.oh-night-steps li.on{color:var(--tx);font-weight:600;border-color:var(--hot)}
.oh-night-status{color:var(--mu);font-size:14px}
.oh-night-chat{height:640px;overflow-y:auto;background:var(--deep);border-radius:16px;padding:22px 26px;scrollbar-color:var(--hot) transparent;position:relative}
.oh-night-chat p{white-space:pre-line;overflow-wrap:anywhere}.oh-night-chat .old{font:18px/1.55 Georgia,serif;color:var(--mu);margin:0 0 20px}
.oh-night-chat .you{font-size:15px;font-weight:600;color:#9ccaf3;margin:0 0 8px}
.oh-night-chat .new{font:24px/1.5 Georgia,serif}.oh-night-chat .new.long{font-size:20px;line-height:1.6}
.oh-night-chat .opened{min-height:calc(100% + 22px)}
.oh-night-chat .wait{color:var(--mu)}.oh-night-why{margin-top:8px!important;color:#ffb39a;font-weight:500}.oh-night-why summary{cursor:pointer}.oh-night-chat .oh-night-why p{font-size:15px;font-weight:400;color:var(--mu);margin-top:4px}
.oh-night-tags{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.oh-night-tags span{font-size:14px;background:var(--cr);color:#4a1f2c;border-radius:99px;padding:2px 12px;font-weight:500}
.oh-night-hers{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:16px;background:#b3265a;border-radius:14px;padding:10px 16px}
.oh-night-hers p{flex:1;min-width:150px;font-weight:600}.oh-night-hers button{min-height:38px;background:#7d1a40}
.oh-night-note{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:12px;padding:10px 16px;border-radius:14px;background:var(--pan)}.oh-night-note p{flex:1;min-width:150px}.oh-night-note button{min-height:38px;font-size:15px}
.oh-night-note.bad{border:1px solid #ff9d8a;color:#ffc9bd}
.oh-night form.oh-night-own{display:flex;gap:8px;margin-top:18px}
.oh-night input{flex:1;min-width:0;font:inherit;color:var(--tx);background:var(--deep);border:1px solid var(--line);border-radius:12px;min-height:48px;padding:0 14px}.oh-night input::placeholder{color:#c396a5}
.oh-night-quiet{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.oh-night-quiet button{min-height:38px;font-size:15px;background:none;border-color:var(--line)}
.oh-night h4{margin:20px 0 8px;font-size:15px;font-weight:400;color:var(--mu)}
.oh-night-chips{display:flex;flex-wrap:wrap;gap:8px}.oh-night-chips button{min-height:38px;font-size:15px;border-radius:99px;padding:4px 15px;text-align:left}
.oh-night-chips span{font-size:15px;border:1px solid var(--line);border-radius:99px;padding:3px 13px}.oh-night-chips span strong{margin-left:4px}
.oh-night-pair{display:grid;grid-template-columns:1fr 1fr;gap:4px 18px}
.oh-night-meter{margin:0 0 14px;min-width:0}.oh-night-meter .bar{height:24px;border-radius:12px;background:#3b1a26;overflow:hidden;margin-top:4px}.oh-night-meter i{display:block;height:100%;border-radius:12px;transition:width .8s}
.oh-night-meter.small .bar{height:14px}.oh-night-meter.small{margin-bottom:10px;font-size:15px}
.oh-night-head{display:flex;justify-content:space-between;align-items:baseline;gap:10px}.oh-night-head>*{font-weight:500}.oh-night-head>:last-child{text-align:right}
.oh-night-lab{font-weight:400;color:var(--mu);font-size:15px;margin:16px 0 6px}
.oh-night-small{color:var(--mu);font-size:14px;margin-top:5px!important}
.oh-night canvas.tension{display:block;width:100%;height:110px;margin-top:4px}.oh-night canvas.fill{display:block;width:100%;height:84px;margin-top:4px}
.oh-night-row{display:grid;gap:8px}.oh-night-row.two{grid-template-columns:1fr 1fr}.oh-night-row.three{grid-template-columns:repeat(3,1fr)}.oh-night-row.four{grid-template-columns:repeat(4,1fr)}.oh-night-row button{padding:4px 8px}
.oh-night button.oh-night-go{width:100%;margin:18px 0 8px;background:var(--cr);color:#3a1220;font-weight:700;font-size:21px;min-height:64px;border-radius:16px}
.oh-night-big{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:14px 0 4px}.oh-night-big button{min-height:78px;font-size:20px;font-weight:600}
.oh-night-big.three{grid-template-columns:repeat(3,1fr)}.oh-night-big.three button{font-size:17px;padding:4px 8px}
.oh-night-body{margin-top:26px}
.oh-night-board{grid-column:1/-1;columns:3 330px;column-gap:28px;background:var(--pan);margin:0 -24px -32px;padding:28px 24px}
.oh-night-board section{break-inside:avoid;margin:0 0 28px;scroll-margin-top:16px}.oh-night-board section>p{margin:0 0 8px;color:var(--mu);font-size:15px}
.oh-night-board h2{margin:0 0 10px;font:italic 400 25px/1.2 Georgia,serif}
.oh-night-seg{display:flex;align-items:center;gap:5px;flex-wrap:wrap;margin:0 0 8px}.oh-night-seg>span{min-width:96px;font-size:15px}.oh-night-seg>small{color:#ffb39a;font-size:14px}.oh-night-seg button{min-height:36px;font-size:14px;padding:0 11px;border-radius:9px}
.oh-night-facts{display:grid;grid-template-columns:1fr 1fr;gap:12px 18px;margin:0 0 16px}.oh-night-facts dt{font-size:14px;color:var(--mu)}.oh-night-facts dd{margin:0;font-size:16px;overflow-wrap:anywhere}.oh-night-facts .wide{grid-column:1/-1}
.oh-night label.ask{display:block;font-size:14px;color:var(--mu);margin:0 0 8px}.oh-night label.ask input{width:100%;margin-top:3px;min-height:42px;font-size:15px}
.oh-night-dot{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:7px;vertical-align:1px}
.oh-night table{width:100%;border-collapse:collapse;font-size:18px}.oh-night td{padding:9px 0;border-bottom:1px solid var(--line);vertical-align:top}.oh-night td:last-child{text-align:right;font-weight:600;padding-left:16px}.oh-night td[colspan]{text-align:left;font-weight:400;font-size:15px;color:var(--mu);padding-left:0}
.oh-night .hide{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.oh-night.still *{animation:none!important;transition:none!important}
.oh-night .oh-night-top button span{display:block;min-height:0;padding:0;background:none}
.oh-night-top button{display:grid;align-content:center;justify-items:center;line-height:1.25}.oh-night-top button small{font-size:12px;color:var(--mu)}
.oh-night-note details{flex:1;min-width:150px}.oh-night-note summary{cursor:pointer}.oh-night-note details small{overflow-wrap:anywhere}
/* The story and the line he writes in stand under the picture without scrolling: the picture has two fifths of the window, and the story what is left. */
@media(min-width:861px){.oh-night{--pic:clamp(230px,40vh,480px)}.oh-night-hero{height:var(--pic)}.oh-night-page{row-gap:16px}.oh-night-line{margin-top:-4px}.oh-night-chat{height:max(190px,calc(100vh - var(--pic) - 156px))}.oh-night form.oh-night-own{margin-top:10px}}
@media(max-width:860px){
.oh-night-page{grid-template-columns:minmax(0,1fr);gap:20px;padding:0 14px 20px}.oh-night-hero{margin:0 -14px;height:auto;background:none}.oh-night-pic{position:relative;inset:auto;aspect-ratio:1000/620}
.oh-night-voices{position:static;margin:12px 14px 0;gap:10px;align-items:stretch}.oh-night button.oh-night-voice{max-width:none;flex:1;font-size:16px;padding:10px 14px}.oh-night button.oh-night-voice.hers{margin-left:0}
.oh-night-top{position:static;max-width:none;padding:10px 14px;justify-content:flex-start;gap:6px}.oh-night-top button,.oh-night-top span{font-size:14px;min-height:44px;padding:0 11px;background:var(--btn)}
.oh-night .oh-night-top p{margin:0;padding:2px 0;background:none;text-align:left}.oh-night-name,.oh-night-name.long{left:14px;top:12px;font-size:32px;max-width:calc(100% - 28px)}
.oh-night-chat{height:440px;padding:16px}.oh-night-chat .new{font-size:20px}.oh-night-chat .new.long{font-size:18px}.oh-night-steps{gap:6px 12px}
.oh-night-board{margin:0 -14px -20px;padding:22px 14px}.oh-night-row button{padding:0 4px;font-size:15px}.oh-night-chips button,.oh-night-quiet button,.oh-night-seg button,.oh-night-hers button,.oh-night-note button{min-height:44px}.oh-night-big.three{grid-template-columns:1fr 1fr}}
@media(prefers-reduced-motion:reduce){.oh-night *{animation:none!important;transition:none!important}}
`;
