// Makes a placeholder story with no real text, to look at every screen without spoilers.
// Run: node demo.js <output file> [ar]. Write it to a copy of the site outside this repo, never over a real story.
const fs=require("fs"),out=process.argv[2];
const ar=process.argv[3]==="ar";
const W=ar?["نص","تجريبي","قصير","لفحص","الصفحة","فقط","كلمة","أخرى"]:["lorem","ipsum","dolor","sit","amet","consectetur","elit","sed"];
const tx=n=>Array.from({length:n},(_,i)=>W[(i*3+n)%W.length]).join(" ")+".";
const vis=["treasury","garrison","ulama","people","caliph","family"];
const L=ar?["الخزينة","الحامية","العلماء","الناس","الخليفة","الأسرة"]:["Treasury","Garrison","Ulama","People","Caliph","Family"];
const nodes={},chapters={};const C=5;
const fx=(a,b)=>({[vis[a%6]]:2,[vis[b%6]]:-2});
for(let c=1;c<=C;c++){
 chapters[c]={name:tx(3),goals:[{text:tx(8),if:"a"+c,met:{fx:{people:1}},missed:{fx:{people:-1}}},{text:tx(9),if:"money>=2",met:{fx:{family:1}},missed:{fx:{caliph:-1}}}]};
 nodes["c"+c+"_plan"]={chapter:c,kind:"plan",title:tx(3),text:[tx(30)],projects:[0,1,2,3].map(i=>({label:tx(3),about:tx(8),cost:{money:1+i%3,men:i%2+1},out:[tx(12)],fx:{[vis[(i+c)%6]]:1},set:["a"+c]})),react:[{who:"Abc",say:[tx(14)]}],next:"c"+c+"_1"};
 for(let k=1;k<=3;k++)nodes["c"+c+"_"+k]={chapter:c,title:tx(3),text:[tx(40),tx(25)],enter:k==1?[{if:"!a"+c,fx:{garrison:-1}}]:undefined,extra:[{if:"!a"+c,text:[tx(12)]}],
  ask:k%2?[{who:"Abc "+tx(3),say:[tx(25)],set:["adv"+c+k]},{who:"Def "+tx(4),say:[tx(22)]}]:undefined,
  choices:[0,1,2,3].map(i=>({label:tx(8+i),if:i==3&&k%2?"adv"+c+k:undefined,cost:i==1?{money:2}:i==2?{money:4,men:3}:undefined,fx:{...fx(c+i+k,c+2*i+k+1),...(i==0?{spots:2}:{})},set:["a"+c],out:[tx(20)],react:{who:"Abc",say:[tx(14)]}})),next:k<3?"c"+c+"_"+(k+1):"c"+c+"_h"};
 nodes["c"+c+"_h"]={chapter:c,kind:"history",title:tx(3),text:[tx(60)],sources:[{name:"Source",url:"https://example.com/"}],next:"c"+c+"_r"};
 nodes["c"+c+"_r"]={chapter:c,kind:"recap",title:tx(3),text:[tx(15)],extra:[{if:"a"+c,text:[tx(14)]}],views:["A","B","C"].map(w=>({who:w,say:[{if:"people>=5",text:[tx(10)]},{text:[tx(11)]}]})),next:c<C?"c"+(c+1)+"_plan":"end"};
}
nodes.end={route:[{if:"spots<2",to:"win_a"},{to:"win_b"}]};
for(const w of ["win_a","win_b"])nodes[w]={kind:"ending",result:"win",title:tx(3),text:[tx(40)]};
const watch=[];
for(const v of vis){nodes["crisis_"+v]={kind:"crisis",title:tx(3),text:[tx(40)],choices:[0,1].map(i=>({label:tx(7),cost:i?{money:3}:undefined,fx:{[v]:i?3:1,[vis[(vis.indexOf(v)+1)%6]]:-1},set:["x"],out:[tx(15)],react:{who:"Abc",say:[tx(9)]}})),next:"BACK"};
 nodes["lose_"+v]={kind:"ending",result:"lose",honour:v==="caliph"||undefined,title:tx(3),text:[tx(40)]};watch.push({score:v,warn:"crisis_"+v,lose:"lose_"+v});}
for(const h of ["spots","zeal"]){nodes["warn_"+h]={kind:"crisis",title:tx(3),text:[tx(25)],next:"BACK"};nodes["lose_"+h]={kind:"ending",result:"lose",title:tx(3),text:[tx(30)]};watch.push({score:h,warn:"warn_"+h,lose:"lose_"+h,warnAt:6,loseAt:10});}
const sc=(v)=>Object.fromEntries([...vis.map(k=>[k,v]),["spots",0],["zeal",0]]);
fs.writeFileSync(out,JSON.stringify({title:ar?"تجربة":"Demo",start:"c1_plan",goal:[tx(18)],visible:vis,labels:Object.fromEntries(vis.map((v,i)=>[v,L[i]])),levels:{easy:{scores:sc(7),warnAt:3,money:1},hard:{scores:sc(5),warnAt:2,money:0}},season:{money:{base:1,from:"treasury"},men:{base:1,from:"garrison"}},watch,chapters,portraits:[{if:"spots>=3",text:[tx(15)]},{text:[tx(16)]}],nodes},null,1));
