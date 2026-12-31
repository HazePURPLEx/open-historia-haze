import fs from "node:fs";
const R="/home/user/open-historia-haze/src/runtime/";const {spaceHolds,hasTwoPurses,creditsOf}=await import(R+"space/age/credits.js");const w=JSON.parse(fs.readFileSync(process.argv[2]));console.log(w.hisSpace.age.credits,w.hisSpace.age.on,creditsOf(w),hasTwoPurses(w,"Alex Carter"),spaceHolds(w,"Alex Carter"),w.hisSpace.age.him, w.hisSpace.age.pilot);
