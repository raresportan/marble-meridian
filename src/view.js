import {clock,cursor,tint,brass,enamel,paving,pearl,well,radiant} from './alloy.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {dirs} from './rules.js'
const {sin,cos,PI}=Math,tau=PI*2
const renderer=new T.WebGLRenderer({canvas:document.querySelector('#board'),alpha:true,antialias:true})
const scene=new T.Scene(),camera=new T.OrthographicCamera(-7,7,5,-5,.1,80)
camera.position.set(0,12,10);camera.lookAt(0,0,0)
const sky=document.querySelector('#sky'),bg=sky.getContext('2d')
const loader=new T.TextureLoader()
const texture=loader.load(window.art['marble.jpg']);texture.colorSpace=T.SRGBColorSpace
const skies=['cosmos','sky1','sky2','sky3'].map(n=>{let i=new Image();i.src=window.art[n+'.jpg'];return i})
const ambient=new T.HemisphereLight(0xddedff,0x293345,1.08);scene.add(ambient)
const key=new T.DirectionalLight(0xffdfae,2.4);key.position.set(-4,7,-4);scene.add(key)
const fill=new T.DirectionalLight(0x5abaff,1.47);fill.position.set(4,4,0);scene.add(fill)
const light=new T.PointLight(0x5efaff,4.2,3.8);scene.add(light)
const metal=(color,metalness=.35,roughness=.34)=>new T.MeshStandardMaterial({color,metalness,roughness})
const flat=color=>new T.MeshBasicMaterial({color})
const gold=brass,edge=metal(0x98603b),onyx=metal(0x175361),basalt=metal(0x26767b),pale=flat(0xcc5221),cyan=flat(0x0b8294),white=flat(0xf4ffff),pink=flat(0xe1b0ff)
const stone=paving(texture)
const root=new T.Group();scene.add(root)
let cache=new Map()
function geo(key,f){if(!cache.has(key))cache.set(key,f());return cache.get(key)}
function mesh(g,m,p,x=0,y=0,z=0){
 let o=new T.Mesh(g,m);p.add(o);o.position.set(x,y,z);return o}
function group(p,x,y,z){let g=new T.Group();g.position.set(x,y,z);p.add(g);return g}
function box(p,m,x,y,z,w,h,d,r=.015){
 let g=geo([w,h,d,r].join(),()=>r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d))
 return mesh(g,m,p,x,y,z)}
function ring(p,m,r,y,t=.012){
 let o=mesh(geo('r'+r+','+t,()=>new T.TorusGeometry(r,t,6,56)),m,p,0,y,0);o.rotation.x=PI/2;return o}
function gem(p,m,y,w,h){
 let o=mesh(geo('gem',()=>new T.OctahedronGeometry()),m,p,0,y);o.scale.set(w,h,w);return o}
function haloMap(){
 let c=document.createElement('canvas');c.width=c.height=128
 let b=c.getContext('2d'),f=b.createRadialGradient(64,64,0,64,64,64)
 for(let [i,a] of [[0,1],[.18,.52],[.5,.15],[1,0]])f.addColorStop(i,'rgba(255,255,255,'+a+')')
 b.fillStyle=f;b.fillRect(0,0,128,128);return new T.CanvasTexture(c)}
const blur=haloMap()
function glow(p,col,y,size,opacity=.7){
 let m=new T.SpriteMaterial({map:blur,color:col,opacity,transparent:true,blending:T.AdditiveBlending,depthWrite:false})
 let a=new T.Sprite(m);p.add(a);a.position.y=y;a.scale.setScalar(size);return a}
function shadow(p,s=.95){
 let m=new T.MeshBasicMaterial({map:blur,transparent:true,opacity:.94,depthWrite:false,color:0x010509})
 let o=mesh(geo('shadow',()=>new T.PlaneGeometry(1,1)),m,p,0,.019,.05);o.rotation.x=-PI/2;o.scale.setScalar(s)}
const player=group(scene,0,0,0),core=group(player,0,.32,0)
shadow(player,1.24)
const orb=mesh(geo('orb',()=>new T.SphereGeometry(.283,48,32)),pearl,core)
ring(core,white,.329,0,.006).rotation.x=.64
ring(core,gold,.34,0,.009).rotation.z=.76
glow(core,0x32eaff,0,1.12,.33)
const guide=group(scene,0,0,0)
const tail=Array.from({length:15},(_,j)=>{let a=glow(scene,0x55fffc,.14,.67-j*.031,.43);a.visible=false;return a})
let trail=[],oldLoc=[0,0]
let l,tiles=[],stars=[],brakes=[],ports=[],seal,exitLight,chapter=0
export const pos=p=>[p%l.n-(l.n-1)/2,Math.floor(p/l.n)-(l.n-1)/2]
function clear(p){
 p.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.isSprite||o.material?.transparent)o.material.dispose();if(o.geometry?.userData.tile)o.geometry.dispose()});p.clear()}
let dial,lower,outer
function wheel(p,r,y,num,m,width,length,depth){
 let geo=geoBox(),b=new T.InstancedMesh(geo,m,num),dummy=new T.Object3D()
 for(let i=0;i<num;i++){
 let a=i*tau/num
 dummy.position.set(r*sin(a),y,r*cos(a));dummy.rotation.y=a
 dummy.scale.set(width,depth,length*(i%6==0?1.8:1));dummy.updateMatrix();b.setMatrixAt(i,dummy.matrix)}
 p.add(b);b.frustumCulled=false}
function geoBox(){return geo('cube',()=>new T.BoxGeometry())}
function band(p,m,r,y,h){
 let g=geo('band'+r+'h'+h,()=>new T.CylinderGeometry(r,r,h,128))
 return mesh(g,m,p,0,y)}
function instrument(n){
 let g=group(root,0,-.55,0);g.scale.setScalar(n/5.51)
 dial=group(g,0,0,0);lower=group(g,0,-.17,0);outer=g
 for(let [r,h,w] of [[2.88,-.28,.074],[3.02,-.14,.026],[3.24,.02,.031],[3.33,-.05,.011],[3.41,0,.012],[3.54,.02,.036],[3.61,.02,.009]]){
 ring(g,gold,r,h,w)}
 band(g,onyx,3.23,-.19,.28)
 ring(g,basalt,3.02,-.044,.17)
 ring(g,edge,3.13,.062,.032)
 wheel(dial,3.025,.128,180,gold,.024,.10,.018)
 wheel(lower,3.376,.18,144,gold,.026,.13,.021)
 wheel(g,3.32,-.09,24,gold,.086,.406,.084)
 for(let i=0;i<12;i++){
 let a=i*tau/12,q=group(dial,3.53*sin(a),0,3.53*cos(a))
 q.rotation.y=a
 box(q,onyx,0,.016,0,.24,.155,.24).rotation.y=.785
 ring(q,gold,.111,.095,.017)
 gem(q,cyan,.116,.054,.072)
 }
 for(let j of [-1,1]){
 for(let k of [-1,1]){
 let q=group(root,j*(n/2+.065),0,k*(n/2+.065))
 box(q,onyx,0,-.22,0,.297,.63,.297,.038)
 for(let h of [-.54,-.48,-.005,.09])box(q,gold,0,h,0,.34,.044,.34,.018)
 gem(q,gold,.14,.166,.183);gem(q,onyx,-.66,.19,.38)
 }
 for(let h of [-.13,-.41,-.49]){
 box(root,gold,0,h,j*(n/2+.021),n,.043,.057,0)
 box(root,gold,j*(n/2+.021),h,0,.057,.043,n,0)}
 box(root,basalt,0,-.27,j*n/2,n,.28,.058)
 box(root,basalt,j*n/2,-.27,0,.058,.28,n)
 }
}
function starlight(p){
 let vertices=[]
 for(let i=0;i<8;i++){
 let a=i*PI/4,b=a+PI/4
 let point=(q,r)=>[r*sin(q),r*cos(q),0]
 let v=point(a,i%2?.105:i%4?.227:.344),u=point(b,i%2?(i%4==1?.227:.344):.105)
 for(let k of [-1,1])vertices.push(...v,...u,0,0,.118*k)}
 let shape=geo('star',()=>{let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.computeVertexNormals();return g})
 radiant.side=T.DoubleSide
 let back=mesh(shape,edge,p,0,0,-.045);back.scale.set(1.27,1.24,1)
 edge.side=T.DoubleSide;mesh(shape,radiant,p)
 let lens=glow(p,0xff9711,0,1.1,.44)
 glow(p,0xffdc82,0,.53,.73)
 let stripe=glow(p,0xffdca2,0,1,.85);stripe.scale.set(1.42,.049,1)
}

export function level(board,index){
 clear(root);clear(guide);trail=[];tiles=[];stars=[];ports=[];brakes=[];l=board;chapter=Math.floor(index/6)
 let n=l.n
 root.scale.setScalar(1)
 for(let p=0;p<n*n;p++){
 let [x,z]=pos(p),g=group(root,x,0,z);tiles.push(g)
 let wall=l.str[p]=='#'
 let h=.375
 box(g,onyx,0,-h/2-.14,0,.953,h,.953,.045)
 box(g,edge,0,-.17,0,.984,.043,.984)
 let f=new RoundedBoxGeometry(.965,.173,.965,1,.038)
 f.userData.tile=true
 let uv=f.attributes.uv,v=f.attributes.position
 for(let j=0;j<v.count;j++)uv.setXY(j,.5+(v.getX(j)+x)/n,.5-(v.getZ(j)+z)/n)
 mesh(f,stone,g,0,-.087)
 if(wall){
 let sh=mesh(geo('shade',()=>new T.PlaneGeometry(1.58,1.62)),new T.MeshBasicMaterial({transparent:true,opacity:.65,map:blur,color:0x14283b,depthWrite:false}),g,.26,.02,.28)
 sh.rotation.x=-PI/2
 box(g,onyx,0,.117,0,.936,.256,.936,.044)
 box(g,gold,0,.239,0,.927,.038,.927)
 box(g,enamel,0,.282,0,.899,.106,.899,.048)
 for(let j of [-1,1])for(let k of [-1,1])box(g,gold,j*.335,.342,k*.335,.048,.018,.048,0).rotation.y=.785
 }else{
 for(let j of [-1,1])for(let k of [-1,1])box(g,gold,j*.392,.012,k*.392,.031,.011,.031,0).rotation.y=.785
 }
 if(l.str[p]=='*'){
 let a=group(g,0,0,0);stars.push(a);shadow(a)
 ring(a,gold,.247,.025);ring(a,pale,.188,.025,.007)
 let b=group(a,0,.41,0);starlight(b)
 a.userData.crystal=b}
 if(l.str[p]=='O'){
 seal=group(g,0,0,0)
 ring(g,gold,.405,.036,.043);ring(g,edge,.332,.034,.033);ring(seal,white,.29,.041)
 for(let i=0;i<12;i++){
 let a=i*PI/6
 box(g,pale,.367*sin(a),.065,.367*cos(a),.018,.032,.069,0).rotation.y=a}
 mesh(geo('hole',()=>new T.CylinderGeometry(.31,.31,.035,48)),onyx,g,0,.027)
 gem(seal,white,.105,.095,.048);exitLight=glow(seal,0x46ffff,.2,1.4)}
 if(l.str[p]=='B'){
 let q=group(g,0,0,0);brakes.push(q);ring(q,edge,.355,.022)
 for(let j of [-1,1])box(q,pale,.09*j,.031,0,.09,.04,.36)
 glow(q,0xff7233,.1,.79,.19)}
 if(l.str[p]=='P'){
 let q=group(g,0,0,0);ports.push(q);band(q,well,.34,.023,.02)
 for(let j=0;j<2;j++){ring(q,pink,.35-j*.093,.038+j*.015,.016)}
 glow(q,0xb142ff,.1,1.25)
 for(let k=0;k<4;k++)gem(group(q,.342*cos(k*PI/2),.131,.342*sin(k*PI/2)),pink,0,.041,.09)}
 let d='^>v<'.indexOf(l.str[p])
 if(d>=0){
 let q=group(g,0,0,0);q.rotation.y=-d*PI/2
 for(let j of [-1,1])for(let k of [-1,1])box(q,cyan,j*.118,.028,k*.13,.065,.044,.36).rotation.y=j*.86
 }}
 instrument(n)
 tint.value.set(...[[.41,.7,.95],[.94,.52,.33],[.7,.5,1.],[.31,.91,.77]][chapter])
 fit()}
export function fit(){
 const w=innerWidth,h=innerHeight,r=w/h
 let size=l.n*Math.max(1.422,1.84/r)+.16
 camera.left=-size*r/2;camera.right=-camera.left;camera.top=size*.467;camera.bottom=-size*.533;camera.updateProjectionMatrix()
 let ratio=Math.min(devicePixelRatio,2100/w)
 renderer.setPixelRatio(ratio);renderer.setSize(w,h,false)
 sky.width=w*ratio;sky.height=h*ratio}
export function project(p){
 let [x,z]=pos(p),v=new T.Vector3(x,0,z).project(camera)
 return [(v.x+1)*innerWidth/2,(1-v.y)*innerHeight/2]}
export function route(p,path,col=0x9cfaff){
 clear(guide);if(!path)return
 for(let b of path){
 let [x,z]=pos(p),[X,Z]=pos(b.p)
 if(!b.warp){
 for(let j=1;j<=4;j++){let q=j/4
 let a=gem(guide,onyx,.097,.028,.028);a.position.x=x+(X-x)*q;a.position.z=z+(Z-z)*q}}
 p=b.p}
 let [x,z]=pos(p);ring(group(guide,x,.069,z),pale,.39,.01,.017)}
export function draw(t,state,location,entry,complete){
 clock.value=t;cursor.value.set(location[0],.46,location[1])
 dial.rotation.y=t*.033+complete*.25;lower.rotation.y=-t*.047;outer.position.y=-.55-entry*2
 let w=sky.width,h=sky.height
 bg.fillStyle='#abcdda';bg.fillRect(0,0,w,h)
 let backdrop=skies[chapter];if(backdrop.naturalWidth){
 
 let z=Math.max(w/2304,h/1440)*1.03
 bg.drawImage(backdrop,(w-2304*z)*.5+sin(t*.19)*w*.009,(h-1440*z)*.5+cos(t*.16)*h*.008,2304*z,1440*z)}
 for(let i=0;i<265;i++){
 let X=w*(.5+.49*sin(i*321.45)),Y=h*(.605+.175*cos(i*156.743))
 let f=Math.max(0,sin(t*2.8+X))**7
 if(f<.06)continue
 bg.fillStyle='rgba(255,255,235,'+f*.86+')'
 bg.fillRect(X+5*sin(t+i),Y,f*12+4,2)
 if(i%5==1)bg.fillRect(X+7,Y-f*8,2,f*15)}
 for(let i=0;i<9;i++){
 let X=w*((i*.048+t*.029)%1.33-.16),Y=h*(.233+.05*cos(i)+.016*sin(.8*t+i))
 let b=7+4*sin(i*73),m=b*.68*sin(t*4+i)
 bg.beginPath();bg.moveTo(X-b,Y+m);bg.quadraticCurveTo(X-b*.3,Y-3,X,Y+2);bg.quadraticCurveTo(X+b*.35,Y-3,X+b,Y+m)
 bg.strokeStyle='#234d5dbb';bg.lineWidth=1.8;bg.stroke()}
 for(let i=0;i<tiles.length;i++){
 let v=Math.max(0,entry-.28+i*.005)
 tiles[i].position.y=-v*v*6}
 stars.forEach((g,i)=>{g.visible=!(state.bits>>i&1)
 let a=g.userData.crystal;a.rotation.set(-1.04,.16*sin(t*1.7+i),.14*sin(t+i));a.position.y=.345+.052*sin(t*2.7+i)})
 brakes.forEach((g,i)=>g.visible=!(state.used>>i&1))
 ports.forEach(g=>g.rotation.y=t*.95)
 let open=state.bits===(1<<stars.length)-1
 exitLight.material.opacity=open?.85+.16*sin(4*t):.14
 seal.rotation.y=t
 if(location[2]===1&&Math.hypot(location[0]-oldLoc[0],location[1]-oldLoc[1])>.06)trail.unshift([location[0],location[1],t])
 oldLoc=location;trail=trail.filter(v=>t-v[2]<.29).slice(0,15)
 tail.forEach((g,i)=>{g.visible=!!trail[i];if(g.visible){let [x,z,start]=trail[i];g.position.set(x,.21,z);g.material.opacity=.66*(1-(t-start)/.29)}})
 player.position.set(location[0],.011-Math.pow(entry,2)*5,location[1])
 player.scale.setScalar(location[2]??1)
 core.rotation.y=t*.95;core.position.y=.323+.024*sin(t*3)+complete*2.1
 light.position.set(location[0],.72,location[1])
 renderer.render(scene,camera)}
