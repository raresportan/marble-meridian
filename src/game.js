import {levels} from './levels.js'
import {dirs,setup,slide,solve,won} from './rules.js'
import * as view from './view.js'
const names=['First Light','The Meridian','Third Body','Tidal Lock','Occultation','Dark Matter','Stillwater','The Pendulum','Held Breath','The Long Fall','Perihelion','Last Ember','Twin Suns','Parallax','Shadow Transit','The Vanishing','The Far Side','Event Horizon','Crosswind','The Vortex','Gravity Well','Countercurrent','The Long Return','Lacuna']
const chapters=['The Astrarium','The Hourglass','The Looking Glass','The Maelstrom']
const rules=[['Slide to a wall or edge.','Collect all the stars.','Stop on the seal.'],['A double bar stops you once.', 'It disappears after use.'],['Violet gates send you','through their twin.','Direction is preserved.'],['Chevrons turn you','mid-slide. Follow','their direction.']]
const canvas=document.querySelector('#ink'),c=canvas.getContext('2d')
const browserSaveKey='astra-games/marble-meridian/save'
const browserPlay=location.protocol==='http:'||location.protocol==='https:'
let data={index:0,best:[],moves:'',mute:false,tracks:[]}
try{
 if(browserPlay)data=JSON.parse(localStorage.getItem(browserSaveKey))||data
 else if(window.savedLacuna)data=JSON.parse(atob(window.savedLacuna))
}catch{}
function save(){
 data.tracks??=[]
 data.tracks[data.index]=data.moves
 const json=JSON.stringify(data)
 const native=window.webkit?.messageHandlers?.save
 if(native)native.postMessage(btoa(json))
 else if(browserPlay){
  try{localStorage.setItem(browserSaveKey,json)}catch{}
 }
}
let audio,bus,nextNote=0,count=0
function wake(){
 if(!audio){audio=new AudioContext();bus=audio.createGain();bus.connect(audio.destination)}
 audio.resume();bus.gain.value=data.mute?0:.65}
function note(freq,d=.8,g=.13,delay=0){
 if(!audio||data.mute)return
 let now=audio.currentTime+delay
 for(let k of [1,2.003,3.98]){
 let o=audio.createOscillator(),v=audio.createGain();o.frequency.value=freq*k
 v.gain.setValueAtTime(0,now);v.gain.linearRampToValueAtTime(g/k**2,now+.017);v.gain.exponentialRampToValueAtTime(.0001,now+d/k**.5)
 o.connect(v).connect(bus);o.start(now);o.stop(now+d)}}
function music(){
 if(!audio||t<nextNote)return
 nextNote=t+.82
 let f=[110,87.31,130.81,98][(count>>3)%4]
 if(!(count%8)){note(f,5,.048);note(f*1.5,4,.023,.12)}
 let k=[3,0,4,0,6,4.5,0,0,4,0,3,2,0,4,0,0][count++%16]
 if(k)note(f*k,2.7,.022)}
let l,state,par,hist=[],anim=null,screen='game',t=0,last=0,entry=0,finish=-1,tip='',tipUntil=0,showHint=-1,queued=-1,loc=[],zones=[],W,H,hover=[-9,-9],press=null,scale=1,particles=[],page=0
const idx=()=>data.index
const pad=i=>String(i+1).padStart(2,'0')
const ease=v=>v*v*(3-2*v)
const center=()=>[W/2,H/2]
function msg(m){tip=m;tipUntil=t+3.1}
function load(i,moves=''){
 data.index=i;data.moves='';hist=[];anim=null;queued=-1;showHint=-1;finish=-1;particles=[];screen='game';tipUntil=0
 l=setup(levels[i]);state=l.start;par=solve(l).length
 view.level(l,i)
 for(let d of moves){let r=slide(l,state,Number(d));if(!r)break;hist.push(state);state=r;data.moves+=d;if(won(l,r))break}
 loc=view.pos(state.p);entry=.79
 if(won(l,state))complete()}
function complete(){
 finish=t;data.best[idx()]=Math.min(data.best[idx()]||Infinity,hist.length)
 save();view.route();queued=-1
 ;[293.66,440,587.33,739.99,880].forEach((f,i)=>note(f,2.3,.14,.15*i))
 burst(state.p,64)}
function move(d){
 if(screen!='game'||finish>=0)return
 if(anim){queued=d;return}
 entry=0;showHint=-1;tipUntil=0;view.route()
 let b=slide(l,state,d)
 if(!b){note(78,.23,.09);msg('Blocked. Try another direction.');return}
 hist.push(state);data.moves+=d
 anim={b,step:0,start:t,from:state.p}
 note([166,196,220,246][d],.38,.085)}
function tick(){
 if(!anim)return
 let a=anim,dest=a.b.path[a.step],v=Math.min(1,(t-a.start)/(dest.warp?.24:.113))
 let [x,z]=view.pos(a.from),[X,Z]=view.pos(dest.p)
 if(dest.warp)loc=[...(v<.5?[x,z]:[X,Z]),Math.abs(v*2-1)]
 else loc=[x+(X-x)*v,z+(Z-z)*v,1]
 if(v<1)return
 if(dest.bits!=state.bits){burst(dest.p,22);note(440*2**(stars()/4),1.6,.18)}
 if(dest.warp){note(311,1.3);note(622,1,.1,.13)}
 if(dest.turn>=0)note(392,.58)
 if(dest.used!=state.used)note(147,1.1)
 state=dest;a.from=dest.p;a.start=t
 if(++a.step<a.b.path.length)return
 state=a.b;anim=null;save()
 if(won(l,state)){complete();return}
 if(solve(l,state)==null)msg('No route remains. Undo a move with Z.')
 else if(state.p==l.goal)msg('The seal needs every star.')
 if(queued>=0){let d=queued;queued=-1;move(d)}}
function stars(){return state.bits.toString(2).split('1').length-1}
function undo(){
 if(!hist.length||screen!='game'||finish>=0)return
 anim=null;queued=-1;state=hist.pop();data.moves=data.moves.slice(0,-1);showHint=-1;tipUntil=0;loc=view.pos(state.p);view.route();save();note(196)}
function hint(){
 if(anim||finish>=0)return
 let m=solve(l,state)
 if(!m){msg('No route remains. Undo a move with Z.');return}
 showHint=Number(m[0]);view.route(state.p,slide(l,state,showHint).path)
 msg('Slide '+['up','right','down','left'][showHint]+'   ·   '+m.length+(m.length==1?' move':' moves')+' to the seal');note(622)}
function chapterMap(){
 if(anim)return
 if(screen=='map'){screen='game';return}
 screen='map';page=Math.floor(idx()/6);note(220)}
function choose(i){load(i);save();note(330)}
function revisit(i){
 let moves=data.tracks?.[i]||''
 if(moves){
 let board=setup(levels[i]),a=board.start
 for(let d of moves)a=slide(board,a,+d)
 if(won(board,a))moves=''
 }
 load(i,moves);save();note(330)}
function next(){
 if(finish<0||t-finish<.4)return
 if(idx()==23)chapterMap();else revisit(idx()+1)}
function fit(){
 let w=innerWidth,h=innerHeight
 let d=Math.min(devicePixelRatio,2)
 canvas.width=w*d;canvas.height=h*d;scale=Math.min(w/1380,h/870);W=w/scale;H=h/scale;c.setTransform(d*scale,0,0,d*scale,0,0);view.fit()}
const cream='#103948',amber='#975127',ice='#097375',grey='#30525b'
function text(str,x,y,sz=18,k=cream,font='DisplayFace, Georgia',ls=0){
 c.save();c.font=sz+'px '+font;c.textAlign='center';c.textBaseline='middle';c.fillStyle=k;c.shadowColor='#fffee590';c.shadowBlur=2
 if(!ls)c.fillText(str,x,y)
 else{let width=c.measureText(str).width+ls*(str.length-1),a=x-width/2
 for(let ch of str){let w=c.measureText(ch).width;c.fillText(ch,a+w/2,y);a+=w+ls}}
 c.restore()}
const label=(s,x,y,sz=13,k=grey,ls=2)=>text(s,x,y,sz,k,'SmallCaps, sans-serif',ls)
function line(x,y,X,Y,k='#cfac6c82',w=1){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=k;c.lineWidth=w;c.stroke()}
function gem(x,y,r,k=amber){
 c.fillStyle=k;c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r*.57,y);c.lineTo(x,y+r);c.lineTo(x-r*.57,y);c.closePath();c.fill()}
function rect(x,y,w,h,k='#06101be8',stroke='#a98d5670'){
 c.fillStyle=k;c.fillRect(x-w/2,y-h/2,w,h);if(stroke){c.strokeStyle=stroke;c.lineWidth=1;c.strokeRect(x-w/2,y-h/2,w,h)}}
function zone(x,y,w,h,fn){
 let inside=(a,b)=>Math.abs(a-x)<w/2&&Math.abs(b-y)<h/2
 zones.push({inside,fn});return inside(...hover)}
const gold='#b58241',paper='#fff9eafb'
function plaque(x,y,w,h,fill=paper,border=gold,cut=10){
 c.save();c.translate(x,y)
 for(let inset of [0,4]){
 let a=w/2-inset,b=h/2-inset,d=cut-inset*.55
 c.beginPath()
 for(let [u,v] of [[-a+d,-b],[a-d,-b],[a,-b+d],[a,b-d],[a-d,b],[-a+d,b],[-a,b-d],[-a,-b+d]])c.lineTo(u,v)
 c.closePath()
 if(!inset){
 c.shadowColor='#07334442';c.shadowOffsetY=3*scale;c.shadowBlur=6*scale;c.fillStyle=fill;c.fill()
 c.shadowColor='transparent'}
 c.strokeStyle=border;c.lineWidth=inset?.85:1.45;c.globalAlpha=inset?.6:1;c.stroke()}
 c.restore()}
function crest(x,y,size){
 c.save();c.translate(x,y);c.scale(size/26,size/26)
 for(let radius of [18,22]){
 c.beginPath();c.arc(0,0,radius,0,Math.PI*2);c.strokeStyle=gold;c.lineWidth=1;c.stroke()}
 for(let i=0;i<32;i++){
 line(0,18,0,i%4?20:22,gold,.85);c.rotate(Math.PI/16)}
 for(let i=0;i<8;i++){
 let h=i%2?15:28
 for(let j of [-1,1]){
 c.beginPath();c.moveTo(0,0);c.lineTo(5*j,-5);c.lineTo(0,-h);c.closePath()
 c.fillStyle=j==1?cream:ice;c.fill()}
 c.rotate(Math.PI/4)}
 gem(0,0,7,'#ffde91');gem(0,0,4,amber);c.restore()}
function flourish(x,y,r,gap=20){
 for(let side of [-1,1]){
 line(x+side*gap,y,x+side*r,y,gold,1)
 gem(x+side*r,y,3.8,gold)}}
function button(x,y,w,name,fn,primary=false){
 let hit=zone(x,y,w,50,fn)
 plaque(x,y,w,50,primary?(hit?ice:cream):hit?'#ffeab9':paper,primary?'#dfb56f':gold)
 label(name,x,y+1,15,primary?'#fff5d6':cream,2)}
function burst(p,n){
 let [x,y]=view.project(p)
 for(let i=0;i<n;i++){let a=Math.random()*6.28,d=Math.random()*111
 particles.push([x/scale,y/scale,Math.sin(a)*d,Math.cos(a)*d,t])}}
function mini(i,X,Y){
 let r=levels[i],n=r.length,unit=88/n
 rect(X,Y,90,90,"#c6c8b7",gold)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
 let v=r[y][x],cx=X+(x-(n-1)/2)*unit,cy=Y+(y-(n-1)/2)*unit
 rect(cx,cy,unit-1,unit-1,v=='#'?'#184858':'#fff9e6',null)
 if(v=='*')gem(cx,cy,unit*.39,'#e86a15')
 else if(v!='#'&&v!='.')text(({O:'○',S:'●',P:'◎',B:'Ⅱ','>':'→','<':'←',v:'↓','^':'↑'})[v],cx,cy,unit*.89,v=='S'?'#0c8abf':v=='P'?'#8230ac':'#33595a','Arial')
 }}
function map(){
 let [x,y]=center()
 rect(x,y,W,H,'#103a485e',null)
 plaque(x,y,1080,786,'#fbf4dffa',gold,32)
 crest(x,y-337,28)
 flourish(x,y-337,160,40)
 label('CHAMBERS',x,y-285,14,amber,4)
 text(chapters[page],x,y-242,55)
 for(let j=0;j<4;j++){
 let X=x-165+j*110
 let hit=zone(X,y-177,103,43,()=>page=j)
 if(j==page||hit)plaque(X,y-177,96,39,j==page?cream:'#fffbee',gold,7)
 text(['I','II','III','IV'][j],X,y-177,23,j==page?paper:cream)}
 for(let j=0;j<6;j++){
 let X=x+(j%3-1)*326,Y=y-42+Math.floor(j/3)*204,i=page*6+j
 let active=zone(X,Y,306,184,()=>revisit(i))
 let best=data.best[i],current=i==idx()
 plaque(X,Y,306,184,active?'#ffeec7':current?'#e1f1e8':'#fffdf3',current?ice:gold,15)
 label(pad(i),X-119,Y-62,14,amber,1)
 text(names[i],X,Y-63,names[i].length>13?24:27)
 mini(i,X,Y+2)
 let status=best?'BEST   '+best+(best==1?' MOVE':' MOVES'):data.tracks?.[i]?'RESUME':current?'CURRENT':'UNSOLVED'
 label(status,X,Y+68,13,best?ice:grey,1.8)
 if(best)flourish(X,Y+67,117,77)}
 button(x,y+318,228,'RETURN    /    ESC',chapterMap,true)}
function icon(name,x,y,k){
 c.save();c.translate(x,y);c.strokeStyle=k;c.lineWidth=1.45;c.lineJoin=c.lineCap='round'
 let d={
 'Chambers':'M0 -13L12 0L0 13L-12 0ZM-6 -6L6 6M6 -6L-6 6',
 'Undo':'M-11 -4H2C15 -4 15 11 2 11H-3M-5 -10L-11 -4L-5 2',
 'Reset':'M-7 -7A10 10 0 1 1 -10 3M-7 -13L-8 -6L-1 -6',
 'Hint':'M0 -13L3 -3L11 0L3 3L0 13L-3 3L-11 0L-3 -3ZM9 -12V-6M6 -9H12',
 'Sound':'M-11 -4H-7L0 -10V10L-7 4H-11ZM4 -5Q10 0 4 5M8 -9Q17 0 8 9',
 'Muted':'M-11 -4H-7L0 -10V10L-7 4H-11ZM5 -4L12 4M5 4L12 -4'}[name]
 c.stroke(new Path2D(d));c.restore()}
function shortcut(name,x,y,key,fn,w=166){
 let inside=zone(x,y,w,50,fn)
 let k=inside?amber:cream
 if(inside)rect(x,y,w-18,39,'#ffe5ac91',null)
 icon(name,x-w/2+29,y,k)
 label(name.toUpperCase(),x,y+1,14,k,1.3)
 let u=x+w/2-27
 c.beginPath();c.roundRect(u-10,y-11,20,22,4);c.strokeStyle='#ae804d99';c.lineWidth=1;c.stroke()
 label(key,u,y+1,13,amber,0)}
function overlay(x,y){
 let a=idx(),ch=Math.floor(a/6)
 crest(65,57,31)
 text('MARBLE MERIDIAN',250,54,27,cream,'DisplayFace',2)
 line(118,79,382,79,gold);gem(250,79,4,gold)
 let X=W-131
 label('MOVES',X-52,39,13,amber,2)
 text(hist.length+'',X-52,71,37)
 line(X,31,X,86,gold)
 gem(X,58,6,gold)
 label('PAR',X+48,39,13,amber)
 text(par+'',X+48,71,37)
 label(chapters[ch].toUpperCase()+'   /   '+pad(a),x,24,14,cream,3)
 text(names[a],x,60,46)
 let w=30*(l.stars.length-1)
 flourish(x,101,w/2+99,w/2+20)
 l.stars.forEach((v,i)=>{
 let X=x-w/2+i*30,k=state.bits>>i&1
 c.save();c.translate(X,101);c.strokeStyle=k?amber:cream;c.lineWidth=1.5;c.fillStyle=k?'#f88813':'#fff9e8'
 let path=new Path2D('M0 -11L3 -3L9 0L3 3L0 11L-3 3L-9 0L-3 -3Z')
 c.fill(path);c.stroke(path);gem(0,0,4,k?'#fff5b4':gold);c.restore()})
 let Y=H-41
 plaque(140,Y,220,54);plaque(W-124,Y,188,54);plaque(x,Y,530,54)
 shortcut('Chambers',140,Y,'C',chapterMap,212)
 shortcut(data.mute?'Muted':'Sound',W-124,Y,'M',mute,180)
 shortcut('Hint',x-170,Y,'H',hint);shortcut('Undo',x,Y,'Z',undo);shortcut('Reset',x+170,Y,'R',()=>choose(a))
 for(let i of [-1,1]){let u=x+85*i;line(u,Y-14,u,Y+14,gold);gem(u,Y,4,gold)}
 let str=t<tipUntil?tip:rules[ch].join(' ')
 if(hist.length&&a%6!=0&&t>=tipUntil)str='Arrows or swipe to slide    ·    H for a hint    ·    Z to undo'
 if(a==0&&!hist.length&&t>=tipUntil)str='Slide with the arrow keys. Collect both stars and stop on the gold ring.'
 c.font='22px ScriptFace, Georgia';let width=c.measureText(str).width+74
 plaque(x,H-93,width,39,paper,gold,16)
 for(let i of [-1,1])gem(x+i*(width/2-20),H-93,4,gold)
 text(str,x,H-94,22,t<tipUntil?amber:cream,'ScriptFace, Georgia')
}
function interfaceFrame(){
 zones=[];let [x,y]=center()
 if(screen=='map'){map();return}
 if(finish>=0&&t-finish>.65){
 rect(x,y,W,H,'#0e35497a',null)
 const all=data.best.filter(Boolean).length==24
 plaque(x,y,638,514,'#fff9e9',gold,34)
 crest(x,y-185,44);flourish(x,y-185,208,60)
 label(all?'ALL TWENTY-FOUR SEALS RESTORED':'CHAMBER  '+pad(idx())+'    /    COMPLETE',x,y-111,15,amber,3)
 text(all?'The sky is whole again':names[idx()],x,y-57,56)
 text(hist.length==par?'Perfect route':'Seal restored',x,y-6,25,ice,'ScriptFace, Georgia')
 for(let j=0;j<3;j++){
 let u=x+(j-1)*142
 label(['MOVES','PAR','BEST'][j],u,y+42,13,amber)
 text([hist.length,par,data.best[idx()]][j]+'',u,y+73,35)
 if(j<2)line(u+71,y+34,u+71,y+85,gold)}
 button(x,y+143,305,idx()==23?'CHAMBERS':'NEXT CHAMBER',next,true)
 button(x,y+203,305,'PLAY AGAIN    /    R',()=>choose(idx()))
 return}
 overlay(x,y)
 if(showHint>=0){
 let [u,v]=view.project(state.p),[a,b]=dirs[showHint]
 text('↑→↓←'[showHint],u/scale+a*52,v/scale+b*52,46,amber,'Arial')}
 particles=particles.filter(([X,Y,a,b,tm])=>{
 let f=t-tm;if(f>1)return false;c.globalAlpha=1-f;gem(X+a*f,Y+b*f-46*f,4*(1-f),cream);c.globalAlpha=1;return true})}
function mute(){data.mute=!data.mute;wake();save()}
function frame(ms){
 let dt=Math.min(.06,(ms-last)/1000);last=ms;t+=dt;entry=Math.max(0,entry-dt)
 music();tick();view.draw(t,state,loc,entry,finish>=0?Math.min(1,t-finish):0)
 c.clearRect(0,0,W,H);interfaceFrame();canvas.style.cursor=zones.some(b=>b.inside(...hover))?'pointer':'default'
 window.stats='Ready '+idx()+' '+hist.length
 requestAnimationFrame(frame)}
window.onresize=fit
window.onkeydown=e=>{
 if(e.repeat)return
 wake()
 let k=e.code
 if(k=='KeyM')return mute()
 if(k=='KeyC'||k=='Escape')return chapterMap()
 if(screen=='map'){if(k=='ArrowRight')page=(page+1)%4;if(k=='ArrowLeft')page=(page+3)%4;return}
 if(k=='KeyR')return choose(idx())
 if(k=='Enter'||k=='Space')return next()
 if(k=='KeyZ'||k=='Backspace')return undo()
 if(k=='KeyH')return hint()
 let d=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft','KeyW','KeyD','KeyS','KeyA'].indexOf(k)
 if(d>=0)move(d%4)}
window.onpointermove=e=>hover=[e.clientX/scale,e.clientY/scale]
window.onpointerdown=e=>{wake();press=[e.clientX,e.clientY]}
window.onpointerup=e=>{
 if(!press)return
 let [x,y]=press;press=null
 let dx=e.clientX-x,dy=e.clientY-y
 if(Math.hypot(dx,dy)>19)return move(Math.abs(dx)>Math.abs(dy)?dx>0?1:3:dy>0?2:0)
 let z=zones.find(b=>b.inside(x/scale,y/scale));if(z)return z.fn()
 if(screen!='game'||y/scale>H-114||y/scale<114)return
 let [X,Y]=view.project(state.p);dx=x-X;dy=y-Y
 if(Math.hypot(dx,dy)>15)move(Math.abs(dx)>Math.abs(dy)?dx>0?1:3:dy>0?2:0)}
load(idx(),data.moves);fit()
Promise.allSettled(['DisplayFace','SmallCaps','ScriptFace'].map(face=>document.fonts.load('24px '+face))).then(()=>requestAnimationFrame(frame))
