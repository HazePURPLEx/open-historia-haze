const { wildKit } = await import("/home/user/open-historia-haze/src/Game/Space/made/kitWild.js");
for (const [k,[make]] of Object.entries(wildKit({}))) { const r=[1,.5,.22].map(f=>{const g=make(f); let bad=0; for (const v of g.attributes.position.array) if(!Number.isFinite(v)) bad++; return g.index.count/3+(bad?" BAD":"");}); console.log(k,r.join(" / ")); }
