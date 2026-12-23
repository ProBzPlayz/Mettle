import {test} from "node:test";
import assert from "node:assert/strict";
import {incidentData,stages,code,editIncident,groups,choices} from "../lib/incident";
import {editCloud} from "../lib/cloud";
import {blank} from "../lib/progress";
const c="cyber-safety:1";
function completed(){
let r={...blank,entries:{} as Record<string,string>,passed:[c+":m6-5:continuity"]};
for(const id of stages){
const patch=Object.fromEntries(groups(id).flatMap(g=>g.items.map(f=>[f.key,f.options===choices?choices[[0,1,2,0,1][Number(f.key.slice(-1))]]:f.options?.[0]??(f.date?f.key==="2-1"?"2027-05-01":"2027-04-01":"Example "+f.key)])));
r=editIncident(r,c,id,{...patch,review:"yes"});
assert.equal(incidentData(r,c).issue(id),"");
r.passed.push(code(c,id));
}return r;
}
test("Classifications, independent routes, review dates and urgent escalation are checked",()=>{
const r=completed();
for(const [id,key,v,reason] of [["signals","0-2",choices[0],/statements/],["reporting","0-2"," example 0-1 ",/distinct/],["reporting","2-1","2027-03-01",/next review/],["triage","3-5","Monitor or record",/ransomware/]] as const){
assert.match(incidentData(editIncident(r,c,id,{[key]:v,review:"yes"}),c).issue(id),reason)
}
});
test("Supplier changes reopen all incident reviews without losing the draft",()=>{
const r=completed();
assert.match(incidentData(r,c).plan(),/Supplier outage/);
const d=incidentData(editCloud(r,c,"suppliers",{"0-5":"Updated"}),c);
for(const id of stages){assert.equal(d.passed(id),false);assert.equal(d.get(id,"review"),"")}
assert.equal(d.get("nearMiss","0-0"),"Example 0-0")
})