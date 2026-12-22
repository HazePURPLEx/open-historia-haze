const r=process.argv[2]; const F=await import(r+"/src/runtime/markerFamily.js");
const K=["launch site","ground station","shipyard","research facility","power plant","mine","data centre","military base","missile silo","refinery","landmark","orbital shipyard","solar array","satellite","moon base"];
console.log(K.map(kind=>kind+": "+(F.spaceBodyOf({kind,family:"space"})||"ground")).join(" | "));
