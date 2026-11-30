const P=process.cwd();
const {setup}=require(P+"/tools/sim_setup.js");
const {make,imported}=setup();
const g=make({seed:1, aiPlayer:false});
const tags="ICE LUX INS CHL GXC PRU COL URG VEN PER XSM BOL PHI ECU PRC SIK SHX ETH MAL BRM AFG PAR YUN CUB DOM SAU TIB MEN BHU COS ELS GUA HAI HON NEP NIC PAN OMA LIB TAN YEM AFA JOR LEB PAL SYR KUW".split(" ");
const out={};
for(const t of tags){
  const n=g.nations.find(x=>x.tag===t); if(!n){console.log("no",t);continue;}
  const r=g.resources(n.id);
  const nb=g.diplomacy&&g.diplomacy.neighbours?[...g.diplomacy.neighbours(n.id)].map(i=>g.nations[i]):[];
  out[t]={name:n.name,full:n.fullName,ideology:n.ideology,civ:r.civ,mil:r.mil,dock:r.dock||0,states:n.states.length,pop:Math.round((r.population||0)/1e5)/10,
    coastal:g.coastalState?n.states.some(s=>g.coastalState(s.index)||g.coastalState(s)):null,
    overlord:n.overlord!==undefined&&n.overlord!==null&&g.nations[n.overlord]?g.nations[n.overlord].tag:null,
    capital:(n.states.slice().sort((a,b)=>(b.manpower||0)-(a.manpower||0))[0]||{}).name,
    stateNames:n.states.slice().sort((a,b)=>(b.manpower||0)-(a.manpower||0)).slice(0,6).map(s=>s.name),
    neighbours:nb.map(x=>x.tag+":"+x.name+(x.overlord!=null&&g.nations[x.overlord]?"(subject of "+g.nations[x.overlord].tag+")":"")),
    spirits:(n.spirits||[]).map(s=>s.name)};
}
require("fs").writeFileSync(P+"/tools/bonsai/countries.json", JSON.stringify(out,null,1));
console.log(imported, Object.keys(out).length);
for(const [t,o] of Object.entries(out)) console.log(t,o.ideology,"civ"+o.civ,"mil"+o.mil,"dock"+o.dock,"st"+o.states,o.coastal?"coast":"land",o.overlord||"",o.capital,"|",o.neighbours.map(x=>x.split(":")[0]).join(","),"|",o.spirits.join(";"));
