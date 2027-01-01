// The world around the tower: matched pictures wrapped on real 3D shapes, plus the tower itself
import * as THREE from 'three';
const TL=new THREE.TextureLoader();
export const names=['hero_d','hero_n','land_d','land_n','top_d','top_n'];
export const load=()=>Promise.all(names.map(n=>TL.loadAsync('./tex/w_'+n+'.webp').then(t=>{t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.MirroredRepeatWrapping;t.anisotropy=8;return t})));
// the camera the main picture was taken from, solved from its slab lines (metres, tower frame: 0 = floor 53 slab)
export const A=.672,B=.741,HC=new THREE.Vector3(-99.6,9.57,-105),R=new THREE.Vector3(-A,0,B),F=new THREE.Vector3(B,0,A),FP=3060,IW=2816,IH=1584,PX=1408,PY=640.6,FH=3.3,BASE=53,TOP=59,LOW=45,GROUND=-80;
const V4=v=>({value:v});
export const U={hd:V4(null),hn:V4(null),ld:V4(null),ln:V4(null),td:V4(null),tn:V4(null),N:V4(0),tint:V4(new THREE.Vector3(1,1,1)),m:V4(0),win:V4(0),hdr:V4(0),t:V4(0),cz:V4(-22),open:V4(0),oy:V4(0),lift:V4(0),HC:V4(HC),RR:V4(R),FF:V4(F)};
const COM=`uniform sampler2D hd,hn,ld,ln,td,tn;uniform float N,m,win,hdr,t,cz,open,oy,lift;uniform vec3 tint,HC,RR,FF;
vec3 proj(vec3 P){vec3 d=P-HC;float z=dot(d,FF);return vec3((${PX.toFixed(1)}+${FP.toFixed(1)}*dot(d,RR)/z)/${IW.toFixed(1)},1.-(${PY}-${FP.toFixed(1)}*d.y/z)/${IH.toFixed(1)},z);}
vec3 two(sampler2D a,sampler2D b,vec2 u){return mix(texture2D(a,u).rgb*tint,texture2D(b,u).rgb,N);}
float h2(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return ns(p)*.5+ns(p*2.1+7.)*.27+ns(p*4.3+3.)*.15+ns(p*8.7)*.08;}
`;
export const bg=new THREE.Scene();
const sky=new THREE.Mesh(new THREE.SphereGeometry(40,48,32),new THREE.ShaderMaterial({side:THREE.BackSide,depthTest:false,depthWrite:false,uniforms:U,vertexShader:'varying vec3 p;void main(){vec4 w=vec4(position+cameraPosition,1.);p=position;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:COM+`varying vec3 p;
vec3 landAt(vec2 u){vec2 w=u;vec3 c0=texture2D(ld,u).rgb;
 // the lake moves a little, and mist drifts through the valley
 float box=smoothstep(.02,.05,u.x)*smoothstep(.27,.24,u.x)*smoothstep(.385,.40,u.y)*smoothstep(.50,.485,u.y),wat=box*smoothstep(.16,.34,dot(c0,vec3(.333)));
 w+=wat*vec2(.0011,.0022)*vec2(sin(u.y*900.+t*1.7+sin(u.x*60.+t)),sin(u.x*190.+u.y*700.-t*1.3));vec3 c=two(ld,ln,w);
 c+=wat*pow(ns(vec2(u.x*420.+t*.6,u.y*1500.-t*.9)),14.)*mix(vec3(.9,.85,.7),vec3(.16,.2,.34),N);
 float band=smoothstep(.36,.45,u.y)*smoothstep(.64,.52,u.y)*smoothstep(.62,.30,abs(u.x-.28)*1.3),q=fb(vec2(u.x*5.-t*.011,u.y*17.+t*.004));
 return mix(c,mix(vec3(.62,.68,.74)*tint,vec3(.030,.055,.11),N),band*smoothstep(.50,.80,q)*.42);}
vec3 topAt(vec2 P){float v=(P.y-cz)/76.+.5;float q=fract(v*.5)*2.;q=1.-abs(q-1.);vec2 u=vec2(.5-(P.x-5.)/152.,q*.885);vec3 c=two(td,tn,u);float k=fb(P*.030+vec2(t*.02,-t*.013));return mix(c,mix(vec3(.55,.60,.62)*tint,vec3(.020,.038,.07),N),smoothstep(.58,.9,k)*.35);}
void main(){vec3 d=normalize(p),c;
 if(win>.5){float a=atan(d.x,-d.z),e=atan(d.y,length(d.xz));vec2 u=vec2(.47+a/1.92,.5955+e/1.08+lift);c=landAt(u);float k=smoothstep(.17,.01,u.y);if(k>0.){vec3 P=cameraPosition+d*(85./max(.05,-d.y));c=mix(c,topAt(P.xz*.8+vec2(0.,40.)),k);}}
 else if(d.y<-.002){float s=(${GROUND.toFixed(1)}-cameraPosition.y)/d.y;vec3 P=cameraPosition+d*s,q=proj(P);vec2 e=smoothstep(vec2(0.),vec2(.05),q.xy)*smoothstep(vec2(1.),vec2(.95),q.xy);float in_=e.x*max(e.y,step(.95,q.y))*step(0.,q.z);
  float far=smoothstep(260.,620.,length(P.xz-cameraPosition.xz)),w=max(in_*(1.-m),far);c=vec3(0.);if(w<.999)c+=topAt(P.xz)*(1.-w);if(w>.001)c+=landAt(q.z>0.?q.xy:vec2(.3,.3))*w;}
 else{vec3 q=proj(HC+d*6000.);c=landAt(q.z>0.?q.xy:vec2(.5,.9));}
 if(hdr>.5)c=c*(1.+1.6*dot(c,vec3(.333)))*1.15;
 gl_FragColor=vec4(c,hdr>.5?1.:0.);}`}));sky.frustumCulled=false;sky.renderOrder=-5;bg.add(sky);
// ---- the tower, floor by floor, in real metres
export const tower=new THREE.Group();
const FZ=-6.5,X0=11.05,X1=-32.95,sx=s=>X0-s;
const VS='varying vec3 p;varying vec3 n;uniform float oy;void main(){p=(modelMatrix*instanceM()*vec4(position,1.)).xyz;n=normal;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}';
const mat=new THREE.ShaderMaterial({uniforms:{...U,org:V4(new THREE.Vector3())},side:THREE.DoubleSide,vertexShader:'varying vec3 p;void main(){vec4 q=vec4(position,1.);p=q.xyz;gl_Position=projectionMatrix*modelViewMatrix*q;}',fragmentShader:COM+`varying vec3 p;void main(){
 if(open>.001&&p.x>-10.98&&p.x<11.08&&p.y>oy+.02&&p.y<oy+2.66&&p.z<5.){if(open>.999||h2(gl_FragCoord.xy)<open)discard;}
 vec3 P=p;P.z=mix(p.z,min(p.z,-6.05),m);float z=dot(P-HC,FF),lo=HC.y-900.*z/${FP.toFixed(1)};if(P.y<lo)P.y+=ceil((lo-P.y)/${FH})*${FH};vec3 q=proj(P);vec3 c=two(hd,hn,q.xy);gl_FragColor=vec4(c,0.);}`});
{const P=[],I=[];const quad=(a,b,c,d)=>{const k=P.length/3;P.push(...a,...b,...c,...d);I.push(k,k+1,k+2,k,k+2,k+3)};
 const box=(x0,x1,y0,y1,z0,z1)=>{quad([x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0]);quad([x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]);quad([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]);quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]);quad([x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0])};
 const ZB=7.6,bl=sx(13.9),br=sx(31.8),g=FZ+.45,rec=FZ+2.5,x0=X0-.55,x1=X1+.55,yb=GROUND,yt=23.3;
 quad([x0,yb,g],[bl,yb,g],[bl,yt,g],[x0,yt,g]);quad([br,yb,g],[x1,yb,g],[x1,yt,g],[br,yt,g]);quad([bl,yb,rec],[br,yb,rec],[br,yt,rec],[bl,yt,rec]);quad([bl,yb,g],[bl,yb,rec],[bl,yt,rec],[bl,yt,g]);quad([br,yb,g],[br,yb,rec],[br,yt,rec],[br,yt,g]);quad([sx(22.6),yb,g],[sx(22.6),yb,rec],[sx(22.6),yt,rec],[sx(22.6),yt,g]);
 quad([x0,yb,g],[x0,yb,ZB],[x0,yt,ZB],[x0,yt,g]);quad([x1,yb,g],[x1,yb,ZB],[x1,yt,ZB],[x1,yt,g]);quad([x0,yb,ZB],[x1,yb,ZB],[x1,yt,ZB],[x0,yt,ZB]);
 for(let f=Math.ceil(GROUND/FH);f<=TOP-BASE;f++){const y=f*FH;if(y-.66<GROUND)continue;box(X0,X1,y-.66,y,FZ,ZB)}
 box(X0,X1,23.1,26.9,FZ,ZB);box(X0+.4,X1-2.6,26.9,31.5,FZ-.7,ZB);
 const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setIndex(I);const M=new THREE.Mesh(G,mat);M.frustumCulled=false;tower.add(M)}
// the space the flat slides out of
export const hole=new THREE.Mesh(new THREE.BoxGeometry(21.9,2.62,11.6),new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:U,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float N;varying vec3 p;void main(){float k=smoothstep(7.,-6.,p.z);vec3 c=mix(vec3(.050,.040,.032)*(.25+k),vec3(.30,.16,.06)*(.10+.5*k),N);if(p.y>1.2)c*=.5;gl_FragColor=vec4(c,0.);}'}));tower.add(hole);hole.visible=false;
// the outline that follows the mouse
export const mark=new THREE.Group();{const add=()=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,uniforms:{o:{value:0}},vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float o;void main(){gl_FragColor=vec4(vec3(1.,.96,.88)*o,0.);}'}),m=add(),e=add(),o=new THREE.Mesh(new THREE.PlaneGeometry(22,2.64),m);o.rotation.y=Math.PI;o.position.set(.05,1.32,FZ-.05);mark.add(o);for(const [w,h,x,y] of[[22.3,.18,.05,0],[22.3,.18,.05,2.66],[.18,2.84,11.1,1.33],[.18,2.84,-11,1.33]]){const q=new THREE.Mesh(new THREE.PlaneGeometry(w,h),e);q.rotation.y=Math.PI;q.position.set(x,y,FZ-.08);mark.add(q)}mark.userData.m=[m,e]}tower.add(mark);
export const setFloor=f=>{const y=(f-BASE)*FH;U.oy.value=y;hole.position.set(.05,y+1.33,-.6)};setFloor(52);
export const floorAt=ray=>{const k=(FZ-ray.origin.z)/ray.direction.z;if(k<0)return -1;const x=ray.origin.x+ray.direction.x*k,y=ray.origin.y+ray.direction.y*k;if(x>X0||x<X1)return -1;const f=Math.floor(y/FH+.02)+BASE;return f>=LOW&&f<=TOP?f:-1};
