export const dirs=[[0,-1],[1,0],[0,1],[-1,0]]
export function setup(rows){
 const n=rows.length,str=rows.join(''),all=k=>Array.from(str,(c,i)=>c==k?i:-1).filter(i=>i>=0)
 return {n,str,pads:all('B'),gates:all('P'),stars:all('*'),goal:str.indexOf('O'),start:{p:str.indexOf('S'),bits:0,used:0}}}
export const won=(l,s)=>s.p===l.goal&&s.bits===(1<<l.stars.length)-1
export function slide(l,s,d){
 let {p,used,bits}=s,path=[],seen=new Set()
 const {n,str,pads,gates,stars}=l
 for(;;){
 let sig=p*4+d
 if(seen.has(sig))return null
 seen.add(sig)
 let x=p%n+dirs[d][0],y=Math.floor(p/n)+dirs[d][1],q=y*n+x
 if(x<0||x>=n||y<0||y>=n||str[q]=='#')break
 p=q;let star=stars.indexOf(p),brake=pads.indexOf(p),gate=gates.indexOf(p),turn='^>v<'.indexOf(str[p])
 if(star>=0)bits|=1<<star
 path.push({p,bits,used,turn})
 if(brake>=0&&!(used>>brake&1)){used|=1<<brake;path.at(-1).used=used;break}
 if(gate>=0){p=gates[1-gate];path.push({p,bits,used,warp:true})}
 if(turn>=0)d=turn
 }
 if(!path.length||p==s.p&&used==s.used&&bits==s.bits)return null
 return {p,bits,used,path}}
export function solve(l,s=l.start){
 const key=a=>(a.used*256+a.bits)*64+a.p
 let q=[[s,'']],v=new Set([key(s)])
 for(let i=0;i<q.length;i++){
 let [a,m]=q[i];if(won(l,a))return m
 for(let d=0;d<4;d++){
 let b=slide(l,a,d);if(!b||v.has(key(b)))continue
 v.add(key(b));q.push([b,m+d])}}
 return null}
