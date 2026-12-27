/*! Open Historia — how the scene screen looks © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The look the owner played and shaped on 24 December 2026: the scene across the whole top, the night's words on the left, the two of them on the right,
// and everything else he can do under five tabs, on one screen (docs/integration/bed-screen, 27 December). Flat colours only, and no purple.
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
.oh-night-top{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;position:relative}.oh-night-top [role=group]{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.oh-night .oh-night-top button{min-height:42px;font-size:14px;padding:3px 12px}
.oh-night .oh-night-rest>p{position:absolute;right:0;top:calc(100% + 6px);z-index:3;width:max-content;max-width:min(520px,90vw);padding:8px 14px;border-radius:12px;background:var(--deep);border:1px solid var(--line);color:var(--tx);font-size:15px;line-height:1.4;visibility:hidden}
.oh-night .oh-night-rest:hover>p,.oh-night .oh-night-rest:focus-within>p{visibility:visible}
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
.oh-night canvas.tension{display:block;width:100%;height:110px;margin-top:4px}.oh-night canvas.fill{display:block;width:100%;height:110px;margin-top:4px}
.oh-night-row{display:grid;gap:8px}.oh-night-row.two{grid-template-columns:1fr 1fr}.oh-night-row.three{grid-template-columns:repeat(3,1fr)}.oh-night-row.four{grid-template-columns:repeat(4,1fr)}.oh-night-row button{padding:4px 8px}
.oh-night button.oh-night-go{width:100%;margin:18px 0 8px;background:var(--cr);color:#3a1220;font-weight:700;font-size:21px;min-height:64px;border-radius:16px}
.oh-night-big{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:14px 0 4px}.oh-night-big button{min-height:78px;font-size:20px;font-weight:600}
.oh-night-big.three{grid-template-columns:repeat(3,1fr)}.oh-night-big.three button{font-size:17px;padding:4px 8px}
.oh-night-seg{display:flex;align-items:center;gap:5px;flex-wrap:wrap;margin:0 0 8px}.oh-night-seg>span{min-width:96px;font-size:15px}.oh-night-seg>small{color:#ffb39a;font-size:14px}.oh-night-seg button{min-height:36px;font-size:14px;padding:0 11px;border-radius:9px}
.oh-night-facts{display:grid;grid-template-columns:1fr 1fr;gap:12px 18px;margin:0 0 16px}.oh-night-facts dt{font-size:14px;color:var(--mu)}.oh-night-facts dd{margin:0;font-size:16px;overflow-wrap:anywhere}.oh-night-facts .wide{grid-column:1/-1}
.oh-night label.ask{display:block;font-size:14px;color:var(--mu);margin:0 0 8px}.oh-night label.ask input{width:100%;margin-top:3px;min-height:42px;font-size:15px}
.oh-night-dot{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:7px;vertical-align:1px}
.oh-night table{width:100%;border-collapse:collapse;font-size:18px}.oh-night td{padding:9px 0;border-bottom:1px solid var(--line);vertical-align:top}.oh-night td:last-child{text-align:right;font-weight:600;padding-left:16px}.oh-night td[colspan]{text-align:left;font-weight:400;font-size:15px;color:var(--mu);padding-left:0}
.oh-night-tick{display:flex;gap:12px;align-items:center;margin:16px 0 4px;cursor:pointer}.oh-night .oh-night-tick input{flex:none;width:22px;height:22px;min-height:0;padding:0;accent-color:var(--hot)}.oh-night-tick small{display:block;color:var(--mu);font-size:14px}
.oh-night .hide{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.oh-night.still *{animation:none!important;transition:none!important}
.oh-night-top button{display:grid;align-content:center;justify-items:center;line-height:1.25}.oh-night-top button small{font-size:12px;color:var(--mu)}
.oh-night-note details{flex:1;min-width:150px}.oh-night-note summary{cursor:pointer}.oh-night-note details small{overflow-wrap:anywhere}
/* (Done stays in view however long the counts are.) */
.oh-night .oh-night-done{position:sticky;bottom:0;margin:0;padding:12px 0;background:var(--bg)}.oh-night-done button{min-height:60px}.oh-night table+.oh-night-seg{margin-top:10px}
/* The ending page: the story and the line under it stand under the picture without scrolling. */
@media(min-width:861px){.oh-night{--pic:clamp(230px,40vh,480px)}.oh-night-hero{height:var(--pic)}.oh-night-page{row-gap:16px}.oh-night-line{margin-top:-4px}.oh-night-page .oh-night-chat{height:max(190px,calc(100vh - var(--pic) - 156px))}}
/* The scene screen: a bar, the picture, and the two halves under it. */
.oh-night-bar{display:flex;align-items:center;gap:8px 22px;padding:7px 54px;position:relative;z-index:2}.oh-night-bar .oh-night-name{position:static;flex:0 1 auto;max-width:30%;padding:0;background:none;font-size:34px;line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.oh-night-bar .oh-night-name.long{font-size:24px}
.oh-night-bar .oh-night-line{flex:1;margin:0;justify-content:flex-start;align-items:center}
.oh-night-two{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:24px;padding:12px 54px 14px}
.oh-night-told,.oh-night-side{display:flex;flex-direction:column;gap:9px;min-width:0;min-height:0}.oh-night-told>*,.oh-night-side>*{margin:0!important;flex:none}
.oh-night-told h4{margin-bottom:-4px!important}
.oh-night-under{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.oh-night .oh-night-under button{min-height:34px;font-size:15px;background:none;border-color:var(--line);border-radius:99px}.oh-night-under .oh-night-tags{margin:0 0 0 auto;justify-content:flex-end}
.oh-night-side .oh-night-meter{margin:0}.oh-night-side>.oh-night-pair{grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:6px 16px}.oh-night-side>.oh-night-pair .bar{height:14px}
.oh-night-tall{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px 16px}.oh-night .oh-night-tall canvas{margin-top:2px}.oh-night-tall .oh-night-pair{margin-top:4px;font-size:14px}.oh-night-tall .oh-night-meter .bar{height:8px;margin-top:0}
/* (The two drawn bars stand level, with names to press over one of them too.) */
.oh-night-tall:has(.oh-night-names) .oh-night-head{min-height:30px;align-items:center}.oh-night-names{display:flex;flex-wrap:wrap;gap:5px}.oh-night .oh-night-names button{min-height:28px;font-size:14px;padding:0 10px;border-radius:99px}.oh-night-edge .oh-night-names button{min-height:38px}
.oh-night-tabs{display:flex;gap:6px}.oh-night .oh-night-tabs button{flex:1;min-height:36px;padding:0 6px}
.oh-night-panel{background:var(--pan);border-radius:14px;padding:8px 14px 10px;min-height:200px}
.oh-night-panel h2{margin:0 0 6px;font:italic 400 20px/1.2 Georgia,serif}.oh-night-panel section{margin:0 0 16px}.oh-night-panel section:last-child{margin-bottom:0}.oh-night-panel section>p{margin:0 0 6px;color:var(--mu);font-size:14px}
.oh-night-panel .oh-night-meter{margin:0 0 12px}.oh-night-panel .oh-night-facts{gap:8px 18px;margin-bottom:12px}.oh-night-panel .oh-night-lab{margin:0 0 4px;font-size:14px}.oh-night-panel .oh-night-row button{min-height:36px}.oh-night-panel .oh-night-quiet{margin-top:0}.oh-night-panel .oh-night-quiet button{min-height:34px;border-radius:99px}.oh-night-panel .oh-night-small{margin-top:6px!important}.oh-night-panel .oh-night-chips button{min-height:34px}
.oh-night-set{display:grid;grid-template-columns:3fr 4fr;gap:8px 18px;margin-bottom:8px}.oh-night-set>:only-child{grid-column:1/-1}
/* (In the middle where there is room, and from its top where there isn't: centred by its margins, so that nothing of it is out of reach.) */
.oh-night-edge{display:flex;flex-direction:column}.oh-night-edge>*{flex:none}.oh-night-edge>:first-child{margin-top:auto!important}.oh-night-edge>:last-child{margin-bottom:auto!important}
.oh-night-foot{display:flex;gap:8px}.oh-night .oh-night-foot button{white-space:nowrap}.oh-night .oh-night-foot button{min-height:48px;padding:0 13px}.oh-night .oh-night-foot button:first-child{background:none;border-color:var(--line)}.oh-night .oh-night-foot button.oh-night-go{flex:1;width:auto;margin:0;font-size:19px;border-radius:14px}
.oh-night-powers{display:grid;grid-template-columns:1fr 1fr;gap:6px 28px}.oh-night-power{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:36px}.oh-night-power small{display:block;font-size:13px;color:#ffb39a}
.oh-night select{font:inherit;font-size:14px;color:var(--tx);background:var(--deep);border:1px solid var(--line);border-radius:8px;min-height:34px;padding:0 8px;width:132px;cursor:pointer}.oh-night select:focus-visible{outline:2px solid var(--cr);outline-offset:2px}
.oh-night button.oh-night-switch{width:46px;min-height:26px;border-radius:99px;padding:0 3px;border-color:var(--line);display:flex;align-items:center;flex:none}.oh-night-switch i{width:18px;height:18px;border-radius:50%;background:var(--mu);transition:transform .2s}.oh-night button.oh-night-switch[aria-checked="true"]{background:var(--hot)}.oh-night-switch[aria-checked="true"] i{background:#fff;transform:translateX(20px)}
/* (With several women there her name is on a button, and one that is too long for the row goes on to a second line in it.) */
.oh-night .oh-night-foot.named button:not(.oh-night-go){white-space:normal;line-height:1.15;flex:0 1 auto;min-width:0}.oh-night .oh-night-foot.named button.oh-night-go{flex:1 0 auto}
/* Nothing scrolls but the story, and a tab that is longer than its place. (A very low window scrolls as a page does.) */
@media(min-width:861px) and (min-height:640px){.oh-night-screen{display:flex;flex-direction:column;overflow:hidden}.oh-night-screen .oh-night-hero{flex:none;margin:0;height:clamp(150px,29vh,500px)}.oh-night-two{flex:1;min-height:0;grid-template-rows:minmax(0,1fr)}
.oh-night-told>.oh-night-chat{flex:1 1 0;height:auto;min-height:90px}.oh-night-side>.oh-night-panel{flex:1 1 0;min-height:0;overflow-y:auto;scrollbar-width:thin}}
@media(min-width:861px) and (max-height:820px){.oh-night-screen .oh-night-hero{height:clamp(150px,30vh,300px)}.oh-night-told,.oh-night-side{gap:7px}.oh-night-two{padding:8px 32px 10px}.oh-night-bar{padding:5px 32px}.oh-night-screen .oh-night-chat{padding:14px 20px}.oh-night .oh-night-foot button{min-height:44px;font-size:15px;padding:0 10px}.oh-night-foot{gap:6px}}
@media(min-width:861px) and (max-width:1300px){.oh-night-bar{flex-wrap:wrap}.oh-night-bar .oh-night-steps{gap:4px 12px}.oh-night-foot button{padding:0 9px}}
@media(max-width:860px){
.oh-night-page{grid-template-columns:minmax(0,1fr);gap:20px;padding:0 14px 20px}.oh-night-hero{margin:0 -14px;height:auto;background:none}.oh-night-pic{position:relative;inset:auto;aspect-ratio:1000/620}
.oh-night-voices{position:static;margin:12px 14px 0;gap:10px;align-items:stretch}.oh-night button.oh-night-voice{max-width:none;flex:1;font-size:16px;padding:10px 14px}.oh-night button.oh-night-voice.hers{margin-left:0}
.oh-night-bar{flex-wrap:wrap;padding:10px 14px}.oh-night-bar .oh-night-name{max-width:100%}.oh-night-top{justify-content:flex-start;gap:6px}.oh-night .oh-night-top button{min-height:44px}.oh-night .oh-night-rest{max-width:100%}.oh-night .oh-night-rest>p{position:static;visibility:visible;width:auto;max-width:none;margin-top:6px}
.oh-night-two{grid-template-columns:minmax(0,1fr);padding:14px}.oh-night-screen .oh-night-hero{margin:0}.oh-night-screen .oh-night-panel{min-height:0}.oh-night-set,.oh-night-powers{grid-template-columns:1fr}.oh-night-foot{flex-wrap:wrap}.oh-night .oh-night-foot button{white-space:normal}.oh-night .oh-night-tabs button{min-height:44px}.oh-night-name,.oh-night-name.long{left:14px;top:12px;font-size:32px;max-width:calc(100% - 28px)}
.oh-night-chat{height:440px;padding:16px}.oh-night-chat .new{font-size:20px}.oh-night-chat .new.long{font-size:18px}.oh-night-steps{gap:6px 12px}
.oh-night-row button{padding:0 4px;font-size:15px}.oh-night-chips button,.oh-night-quiet button,.oh-night-seg button,.oh-night-hers button,.oh-night-note button{min-height:44px}.oh-night-big.three{grid-template-columns:1fr 1fr}
.oh-night .oh-night-panel button:not(.oh-night-switch),.oh-night .oh-night-under button,.oh-night .oh-night-names button,.oh-night .oh-night-note button,.oh-night select{min-height:44px}.oh-night button.oh-night-switch{position:relative}.oh-night button.oh-night-switch::after{content:"";position:absolute;inset:-10px}}
@media(prefers-reduced-motion:reduce){.oh-night *{animation:none!important;transition:none!important}}
`;
