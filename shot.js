;Promise.all([ ...document.fonts ].map(f=>f.load())).then(()=>setTimeout(()=>{
try{
 const check=(v,m)=>{if(!v)throw Error(m)}
 check(document.fonts.size===3&&[...document.fonts].every(f=>f.status=='loaded'),'font loading '+[...document.fonts].map(f=>f.family+' '+f.status))
 for(let i=0;i<24;i++){
 choose(i);hint();let a=showHint;move(a);undo();check(hist.length==0,'undo')
 let path=solve(l),steps=0
 for(let d of path){
 move(+d)
 while(anim&&steps++<500){t+=.3;tick()}
 check(!anim,'time')
 }
 check(finish>=0&&data.best[i]==par,'board '+i)
 let moves=data.moves;load(i,moves)
 check(won(l,state),'resume '+i)
 }
 window.report='24 animations, undos, completions and restores passed'
 choose(0)
}catch(e){window.report=String(e)}
},350))
