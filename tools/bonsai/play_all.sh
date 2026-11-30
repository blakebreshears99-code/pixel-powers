#!/bin/sh
# play.js over several seeds at once, then a short table per nation. Usage: sh tools/bonsai/play_all.sh TAG ...
cd "$(dirname "$0")/../.." || exit 1
d=local/bonsai/play; mkdir -p $d; rm -f $d/*.json $d/*.err
for s in 1 2 3 4 5 6 7 8; do node tools/bonsai/play.js $s 1942-01-01 "$@" > $d/$s.json 2> $d/$s.err & done
wait
node -e '
const fs=require("fs"), d="local/bonsai/play", t={};
for(let s=1;s<=8;s++){ let r; try{r=JSON.parse(fs.readFileSync(`${d}/${s}.json`,"utf8"))}catch(e){console.log("seed",s,"FAILED",fs.readFileSync(`${d}/${s}.err`,"utf8").slice(-800));process.exitCode=1;continue}
  for(const [k,v] of Object.entries(r.out)) (t[k]??=[]).push(v) }
for(const [k,v] of Object.entries(t)){ const paths=[...new Set(v.map(x=>x.path))];
  console.log(k, "runs",v.length, "paths",paths.length+"/4", "capstone reached",v.filter(x=>x.cap).length, "focuses done", Math.min(...v.map(x=>x.done))+"-"+Math.max(...v.map(x=>x.done)), "alive",v.filter(x=>x.alive).length) }'
