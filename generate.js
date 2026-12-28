import {setup,solve,slide} from './src/rules.js'
import fs from 'node:fs'
let seed=8352;const rand=n=>Math.floor(n*((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296))
const levels=[['S...*','..#..','.#.#.','..#..','O...*']]
for(let i=1;i<24;i++){
 let n=i<3?5:i<11?6:7, chapter=i>>0
 let par=[3,4,5,6,7,9,5,7,8,10,11,13,6,8,10,12,14,15,7,9,12,14,16,19][i]
 for(let attempt=0;;attempt++){
 if(attempt>50000)throw Error(i)
 let grid=Array(n*n).fill('.')
 function put(c){let p=rand(n*n);while(grid[p]!='.')p=rand(n*n);grid[p]=c}
 for(let k=0;k<Math.floor(n*n*.18)+rand(3);k++)put('#')
 put('S');put('O')
 for(let j=0;j<(i<3?2:i<10?3:i<20?4:5);j++)put('*')
 if(i>=6&&i!=12&&i!=18)for(let k=0;k<(i%6==0?1:2+rand(2));k++)put('B')
 if(i>=12&&i!=18){put('P');put('P')}
 if(i>=18)for(let j=0;j<(i==18?1:3);j++)put('^>v<'[rand(4)])
 let rows=Array.from({length:n},(_,i)=>grid.slice(i*n,i*n+n).join('')),l=setup(rows)
 if(l.stars.some(p=>Math.abs(p-l.goal)==n&&p>l.goal))continue
 if(l.gates.length&&Math.abs(l.gates[0]-l.gates[1])<n)continue
 let m=solve(l);if(m?.length!=par)continue
 let a=l.start,warp=0,turn=0
 for(let d of m){a=slide(l,a,d);if(a.path.some(b=>b.warp))warp++;if(a.path.some(b=>b.turn>=0))turn++}
 if(l.pads.length&&!a.used||l.gates.length&&!warp||i>=18&&!turn)continue
 levels.push(rows);console.log(i+1,m);break
 }}
fs.writeFileSync('src/levels.js','export const levels='+JSON.stringify(levels,null,2))
