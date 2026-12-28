import * as T from 'three'
export const clock={value:0},cursor={value:new T.Vector3()},tint={value:new T.Vector3(.26,.65,.82)}
const v=`
varying vec3 N,P,V;
varying vec2 st;
void main(){
 mat4 m=modelMatrix;
 #ifdef USE_INSTANCING
 m=m*instanceMatrix;
 #endif
 vec4 p=m*vec4(position,1.);
 N=normalize(mat3(m)*normal);P=p.xyz;V=position;st=uv;
 gl_Position=projectionMatrix*viewMatrix*p;}`
const lib=`
varying vec3 N,P,V;
varying vec2 st;
uniform vec3 orb,shade;
uniform float time;
uniform sampler2D patina;
float sat(float v){return clamp(v,0.,1.);}
vec3 eye=vec3(0.,.868,.496);
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.545);}
float strip(float x,float w){return 1.-smoothstep(w,w+fwidth(x),abs(x));}
float peak(vec3 v,vec3 d,float k){return pow(max(0.,dot(v,normalize(d))),k);}
float fleck(vec3 v){
 return .66*peak(v,vec3(-.6,.69,-.32),16.)+.85*peak(v,vec3(.75,.55,.3),35.)+1.3*peak(v,vec3(.1,.2,-.8),32.)+.24*pow(abs(sin(v.y*15.3+v.z*4.)),12.);
}
void main(){
 vec3 n=normalize(N),r=reflect(-eye,n);
 float h=length(orb.xz-P.xz);
 float f=pow(1.-sat(dot(n,eye)),3.);
 vec3 outc=vec3(0.);
`
function mat(code,texture=null){
 return new T.ShaderMaterial({uniforms:{time:clock,orb:cursor,shade:tint,patina:{value:texture}},vertexShader:v,fragmentShader:lib+code+'\n gl_FragColor=vec4(outc,1.);}'})}
export const brass=mat(`
 float shine=.65+.23*sin(4.*P.z+P.x)+.21*cos(P.x*5.-P.z*1.6)+.06*hash(st);
 float f1=fleck(r)+peak(r,vec3(-.13,.91,-.36),28.)*.56;
 outc=mix(vec3(.25,.105,.038),vec3(.99,.69,.32),(.29+.68*n.y+f1*.84)*shine);
 outc+=vec3(1.,.88,.59)*(f1*.58+f*.42)+shade*peak(r,orb-P,14.)*.44;
`)
export const enamel=mat(`
 vec2 p=V.xz;float m=max(abs(p.x),abs(p.y));
 float b=abs(p.x)+abs(p.y);
 float cut=strip(m-.348,.006)+strip(b-.26,.006)+strip(b-.222,.002);
 outc=vec3(.028,.185,.24)+shade*(.03+.14*fleck(r))+.039*hash(st);
 if(n.y>.9)outc+=vec3(.77,.57,.27)*cut*.97;
 outc+=vec3(1.,.735,.41)*(f*.5+fleck(r)*.33)*smoothstep(.2,.6,m);
 outc+=shade*.15*exp(-2.*h);
`)
export const paving=tex=>mat(`
 vec3 raw=pow(texture2D(patina,st).rgb,vec3(.455));
 vec2 p=V.xz;float edge=max(abs(p.x),abs(p.y));
 vec2 a=abs(p);
 float rough=raw.b+.1*hash(st);
 float engrave=strip(edge-.423,.002)*smoothstep(.57,.74,a.x+a.y);
 float gloss=peak(r,vec3(-.22,.93,-.33),12.)*sat(.45+.34*sin(4.*P.z-P.x*1.6)+.42*cos(P.x*1.8))*.21;
 float veins=sat((raw.r-raw.b+.04)*1.44);
 vec3 base=mix(vec3(.71,.81,.76),vec3(.999,.958,.81),.59+.25*sin(2.*P.x+P.z));
 outc=base+vec3(.4,.36,.33)*(rough-.37)+gloss*.43;
 outc=mix(outc,vec3(.69,.48,.235),veins+.54*engrave);
 outc*=.78+.22*smoothstep(.0,.08,.51-edge);
 outc=mix(outc,vec3(.29,.50,.53)+fleck(r)*.38+.12*n.z,sat(1.-n.y));
 outc=mix(outc,vec3(.09,.79,.78),exp(-h*2.35)*(.61+rough*.5));
`,tex)
export const pearl=mat(`
 float y=dot(n,normalize(vec3(0.,.496,-.868)));
 float u=n.x,z=dot(eye,n);
 float bend=sin(u*8.+y*4.+time*1.42+2.*sin(y*4.-time));
 float q=abs(.6*y+.38*sin(u*4.+time*.7)+.069*bend);
 outc=mix(vec3(.003,.04,.22),vec3(.007,.64,.78),sat(.6*z+.3*y+.25*bend));
 outc+=vec3(.08,.51,.73)*exp(-q*11.);
 outc+=vec3(.19,.62,.94)*(pow(1.-max(z,0.),1.8)+.22*exp(-abs(q-.18)*60.));
 outc+=vec3(.87,1.,1.)*(peak(n,vec3(-.38,.91,-.06),37.)+peak(n,vec3(.1,.79,.69),65.)*.7);
 outc+=smoothstep(.94,1.,cos(q*107.+time))*vec3(.08,.14,.12);
`)
export const radiant=mat(`
 outc=mix(vec3(.74,.13,.002),vec3(1.,.78,.23),sat(.22+n.y*.57+fleck(r)+.14*sin(time*2.)));
 outc+=vec3(1.,.67,.41)*pow(max(0.,.8-abs(V.y)*4.),2.);
`)
export const well=mat(`
 float a=atan(V.z,V.x),d=length(V.xz);
 float spiral=cos(4.*a+sin(a*3.+time)+d*41.+time*3.);
 outc=vec3(.06,.013,.18)+vec3(.55,.21,.97)*(pow(.5+.5*spiral,3.)+smoothstep(.16,.33,d));
 outc+=exp(-d*15.)*vec3(.86,.61,1.);
`)
