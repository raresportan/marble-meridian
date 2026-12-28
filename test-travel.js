;setTimeout(()=>{
try{
 move(1);while(anim){t+=.4;tick()}
 let v=state.p;chapterMap();revisit(2);chapterMap();revisit(0)
 if(state.p!=v||!data.moves)throw Error('tracking')
 chapterMap();window.report='Chapter travel passed'
}catch(e){window.report=String(e)}
},350)
