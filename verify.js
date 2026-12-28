import {levels} from './src/levels.js'
import {setup,solve,slide,won} from './src/rules.js'
import assert from 'node:assert/strict'
for(const [i,rows] of levels.entries()){
 const l=setup(rows),solution=solve(l)
 assert(solution)
 let a=l.start
 for(let j=0;j<solution.length;j++){
  const path=solve(l,a)
  assert.equal(path.length,solution.length-j)
  const r=slide(l,a,path[0]);assert(r)
  a=r
 }
 assert(won(l,a))
 console.log(i+1,solution.length)
}
