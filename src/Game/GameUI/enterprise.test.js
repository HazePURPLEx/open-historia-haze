/*! Company desk smoke test, with a synthetic runtime document. */
import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { createRequire } from "node:module";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { businessCommand, settleEnterprise } from "../../runtime/enterprise.js";

test("company desk renders the pilot, live production, holdings and read-only controls",async()=>{
  const output=await build({
    entryPoints:["src/Game/GameUI/enterprise.jsx"],bundle:true,write:false,format:"cjs",platform:"node",
    external:["react"],loader:{".css":"empty"},
    plugins:[{name:"synthetic-document",setup(api){
      api.onResolve({filter:/\/(useRuntimeState|gameState|simulationStatus|recordChanges)\.js$/},args=>({path:args.path,namespace:"synthetic"}));
      api.onLoad({filter:/.*/,namespace:"synthetic"},()=>({contents:
        "export const useRuntimeState=()=>fixture.world, mutateWorldState=()=>{}, assertNoTurnRunning=()=>{}, withRecordChange=()=>{};"}));
    }}]
  });
  const fixture={world:{countryStats:{A:{customStats:{fortune:3000000}}}}};
  const loaded={exports:{}};
  new Function("require","module","fixture",output.outputFiles[0].text)(createRequire(import.meta.url),loaded,fixture);
  // (The company on its own page, the shares on the market's: business/BusinessPages.jsx.)
  const render=(locked=false)=>["FirmDesk","SharesPanel"].map(part=>renderToStaticMarkup(React.createElement(loaded.exports[part],{
    id:"plant-one",game:{country:"A",gameDate:"2016-01-15"},locked,fmt:String
  }))).join("");
  // (Starting one moved to the single Start a business flow: companyDesk.jsx.)
  assert.doesNotMatch(render(),/Start a robotics company/);
  assert.match(render(),/Worth in all/);
  const funded=businessCommand(fixture.world,"A","2016-01-01",{type:"found",id:"one",name:"North Ltd",capital:200000000});
  fixture.world=settleEnterprise(funded,"2016-01-01","2016-01-15");
  assert.match(render(),/Launch and commission/);
  fixture.world=businessCommand(fixture.world,"A","2016-01-15",{type:"launch",id:"two",firm:"plant-one"});
  const html=render(true);
  assert.match(html,/fieldset[^>]*disabled/);
  for(const label of ["North Ltd","Estimated equity","Worth in all","Buy materials","Orbit Tools","Request private terms","Northstar","Linden Systems","1925000","Schedule payment","Search for candidates","Place order","Record signed order"]) assert.ok(html.includes(label),label);
});
