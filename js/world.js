// The world around the tower: matched pictures wrapped on real 3D shapes, plus the tower itself
import * as THREE from 'three';
const TL=new THREE.TextureLoader();
export const names=['hero_d','hero_n','land_d','land_n','top_d','top_n','back_d','back_n'];
export const load=()=>Promise.all(names.map(n=>TL.loadAsync('./tex/w_'+n+'.webp').then(t=>{t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.MirroredRepeatWrapping;t.anisotropy=8;return t})));
// the drone camera of the real photo, solved from its floor lines (metres, tower frame: 0 = floor 53 slab, x = along the wing, -z = out of the windows)
export const A=.8553,B=.5180,HC=new THREE.Vector3(160.4,-72.3,-201),R=new THREE.Vector3(-A,0,-B),F=new THREE.Vector3(-B,0,A),FP=2168,IW=3252,IH=2376,PX=1626,PY=1199,VW=2500,VH=1406,VX=1690,VY=868,FH=3.3,BASE=53,TOP=59,LOW=23,GROUND=-182,REFUGE=[25,39,53];
const V4=v=>({value:v});
export const U={hd:V4(null),hn:V4(null),ld:V4(null),ln:V4(null),td:V4(null),tn:V4(null),bd:V4(null),bn:V4(null),nr:V4(0),N:V4(0),tint:V4(new THREE.Vector3(1,1,1)),m:V4(0),win:V4(0),hdr:V4(0),t:V4(0),cz:V4(-22),open:V4(0),oy:V4(0),lift:V4(0),HC:V4(HC),RR:V4(R),FF:V4(F)};
const COM=`uniform sampler2D hd,hn,ld,ln,td,tn,bd,bn;uniform float nr, N,m,win,hdr,t,cz,open,oy,lift;uniform vec3 tint,HC,RR,FF;
vec3 proj(vec3 P){vec3 d=P-HC;float z=dot(d,FF);return vec3((${PX.toFixed(1)}+${FP.toFixed(1)}*dot(d,RR)/z)/${IW.toFixed(1)},1.-(${PY.toFixed(1)}-${FP.toFixed(1)}*d.y/z)/${IH.toFixed(1)},z);}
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
vec3 back(vec3 d){float a=dot(d,FF);if(a<.02)return vec3(.5,.1,-1.);return proj(cameraPosition+d*((620.-dot(cameraPosition-HC,FF))/a));}
vec3 plate(vec2 u){return mix(textureLod(bd,u,0.).rgb*tint,textureLod(bn,u,0.).rgb,N);}
vec3 topAt(vec2 P){vec2 u=vec2(.5-(P.x-5.)/205.,(P.y-cz)/115.3+.5);vec3 c=two(td,tn,u);float k=fb(P*.030+vec2(t*.02,-t*.013));return mix(c,mix(vec3(.55,.60,.62)*tint,vec3(.020,.038,.07),N),smoothstep(.58,.9,k)*.35);}
void main(){vec3 d=normalize(p),c;
 if(win>.5){float a=atan(d.x,-d.z),e=atan(d.y,length(d.xz));vec2 u=vec2(.47+a/1.92,.5955+e/1.08+lift);c=landAt(u);float k=smoothstep(.17,.01,u.y);if(k>0.){vec3 P=cameraPosition+d*(160./max(.05,-d.y));c=mix(c,topAt(P.xz),k);}}
 else if(d.y<-.002){float s=(${GROUND.toFixed(1)}-cameraPosition.y)/d.y;vec3 P=cameraPosition+d*s,q=back(d);vec2 e=smoothstep(vec2(0.),vec2(.05),q.xy)*smoothstep(vec2(1.),vec2(.95),q.xy);float in_=e.x*max(e.y,step(.95,q.y))*step(0.,q.z);
  float far=smoothstep(420.,800.,length(P.xz-cameraPosition.xz)),w=max(in_*(1.-m),far);c=vec3(0.);if(w<.999)c+=topAt(P.xz)*(1.-w);if(w>.001)c+=plate(q.z>0.?q.xy:vec2(.3,.2))*w;}
 else{vec3 q=back(d);c=plate(q.z>0.?q.xy:vec2(.5,.9));}
 if(hdr>.5)c=c*(1.+1.6*dot(c,vec3(.333)))*1.15;
 gl_FragColor=vec4(c,hdr>.5?1.:0.);}`}));sky.frustumCulled=false;sky.renderOrder=-5;bg.add(sky);
// ---- the tower: the real photo projected on a real-size model of the wing; close up, the model's own materials take over
export const tower=new THREE.Group();
const FZ=-6.5,X0=11.05,LEN=43.9,X1=X0-LEN,sx=s=>X0-s;
const mat=new THREE.ShaderMaterial({uniforms:U,side:THREE.DoubleSide,vertexShader:'attribute vec4 k;varying vec3 p;varying vec3 cl;varying vec4 K;void main(){K=k;p=position;cl=cameraPosition-modelMatrix[3].xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:COM+`varying vec3 p;varying vec3 cl;varying vec4 K;
void main(){
 if(open>.001&&p.x>-10.98&&p.x<11.35&&p.y>oy+.02&&p.y<oy+2.66&&p.z<5.){if(open>.999||h2(gl_FragCoord.xy)<open)discard;}
 vec3 c=vec3(0.);
 if(nr<.999){vec3 q=proj(p);c=two(hd,hn,q.xy);}
 if(nr>.001){vec3 n=normalize(cross(dFdx(p),dFdy(p)));if(dot(n,cl-p)<0.)n=-n;
  float s=${X0}-p.x,fl=floor(p.y/${FH}+.0),l=.50+.50*max(0.,dot(n,normalize(vec3(.62,.50,-.55))));vec3 a=K.rgb,g=a*l*tint,nt=a*l*vec3(.075,.10,.16);
  if(K.a>.5){float bay=floor(s/3.3),r=h2(vec2(bay,fl)),r2=h2(vec2(floor(s/1.25)+9.,fl*3.)),y=fract(p.y/${FH});vec3 v=normalize(p-cl),f=reflect(v,n);
   float fr=.14+.5*pow(1.-abs(dot(v,n)),3.);vec3 sky=mix(vec3(.20,.24,.22),vec3(.50,.58,.62),smoothstep(-.2,.6,f.y));
   g=mix(vec3(.085,.10,.105)+vec3(.17,.15,.12)*step(.62,r2),sky,fr)*(.62+.5*smoothstep(1.,.45,y))*tint;nt=mix(vec3(.012,.018,.03),vec3(.03,.045,.08),fr);
   float on=step(.66,h2(vec2(bay*.5,fl+.5)))*step(.3,r);nt+=on*mix(vec3(1.,.66,.34),vec3(1.,.84,.62),r)*(.30+.45*r2)*(.7+.5*y);
   float mu=min(fract(s/1.1),1.-fract(s/1.1))*1.1,px=fwidth(s);float k=1.-smoothstep(.03,.03+px*1.5,mu);g=mix(g,vec3(.17,.17,.16),k*.8);nt*=1.-k*.75;}
  c=mix(c,mix(g,nt,N),nr);}
 gl_FragColor=vec4(c,0.);}`});
{const P=[],I=[],K=[];const WH=[.74,.72,.665,0],TP=[.43,.40,.35,0],DK=[.25,.255,.245,0],GL=[0,0,0,1],RL=[.33,.40,.385,0],GR=[.20,.25,.12,0];
 const quad=(k,...v)=>{const n=P.length/3;v.forEach(a=>{P.push(...a);K.push(...k)});I.push(n,n+1,n+2,n,n+2,n+3)};
 const box=(k,s0,s1,y0,y1,z0,z1)=>{const a=sx(s0),b=sx(s1);quad(k,[a,y0,z0],[b,y0,z0],[b,y1,z0],[a,y1,z0]);quad(k,[a,y1,z0],[b,y1,z0],[b,y1,z1],[a,y1,z1]);quad(k,[a,y0,z0],[b,y0,z0],[b,y0,z1],[a,y0,z1]);quad(k,[a,y0,z0],[a,y0,z1],[a,y1,z1],[a,y1,z0]);quad(k,[b,y0,z0],[b,y0,z1],[b,y1,z1],[b,y1,z0])};
 const wall=(k,s0,s1,y0,y1,z)=>quad(k,[sx(s0),y0,z],[sx(s1),y0,z],[sx(s1),y1,z],[sx(s0),y1,z]);
 const yb=GROUND,yt=23.2,ZB=7.6,fin=[5.09,8.47,11.59,15.32,23.07,29.23,32.92,36.09,39.38],win=[[.3,5.1],[5.1,8.5],[11.6,15.3],[29.2,32.9],[36.1,39.4],[39.4,LEN-.3]],duct=[[8.5,11.6],[32.9,36.1]];
 // glass runs full height behind the bands
 for(const [a,b] of win)wall(GL,a,b,yb,yt,FZ+.35);for(const [a,b] of duct)wall(DK,a,b,yb,yt,FZ+.9);wall(GL,15.3,29.2,yb,yt,FZ+1.5);
 for(let f=-2;f<=TOP+1;f++){const y=(f-BASE)*FH;if(y-.8<GROUND)continue;const rf=REFUGE.includes(f);
  for(const [a,b] of win){box(TP,a,b,y-.72,y+(f>TOP?1.3:.42),FZ+.12,FZ+.6);if(rf)wall([.07,.07,.065,0],a,b,y+.42,y+2.6,FZ+.3)}
  box(TP,15.3,29.2,y-.5,y,FZ+.1,FZ+1.6);box(WH,18.3,22.8,y-.24,y,FZ-.75,FZ+.3);box(WH,23.5,27.6,y-.24,y,FZ-.75,FZ+.3);
  if(f<=TOP){for(const [a,b] of[[18.3,22.8],[23.5,27.6]]){box(RL,a,b,y,y+1.05,FZ-.74,FZ-.70)}}}
 for(const s of fin)box(WH,s-(s===23.07?.34:.2),s+(s===23.07?.34:.2),yb,yt+2.3,FZ-.32,FZ+.9);
 box(WH,-.05,.32,yb,27.2,FZ-.32,FZ+7.5);box(WH,LEN-.32,LEN+.02,yb,26,FZ-.3,FZ+7);
 // slot, second end wall and the sliver of the next wing, as far back as the photo shows them
 wall(DK,2.2,2.2,yb,yt,FZ);quad(DK,[sx(.3),yb,FZ+7.5],[sx(.3),yb,FZ+14.2],[sx(.3),yt-.6,FZ+14.2],[sx(.3),yt-.6,FZ+7.5]);
 quad(WH,[sx(0),yb,FZ+14.2],[sx(0),yb,FZ+22.5],[sx(0),yt+3.6,FZ+22.5],[sx(0),yt+3.6,FZ+14.2]);quad(WH,[sx(0),yb,FZ+22.5],[sx(0),yb,FZ+30.2],[sx(0),yt-4,FZ+30.2],[sx(0),yt+1,FZ+22.5]);
 quad(DK,[X1,yb,FZ],[X1,yb,FZ+13],[X1,yt,FZ+13],[X1,yt,FZ]);quad(DK,[X0,yb,FZ+13],[X1,yb,FZ+13],[X1,yt,FZ+13],[X0,yt,FZ+13]);
 quad([.40,.385,.35,0],[sx(.3),yt-.2,FZ+.2],[sx(LEN-.3),yt-.2,FZ+.2],[sx(LEN-.3),yt-.2,FZ+13],[sx(.3),yt-.2,FZ+13]);
 for(const [a,b] of[[.6,8],[12,22],[24,32],[36,43]])box(GR,a,b,yt-.2,yt+1.1,FZ+.7,FZ+2.2);box(TP,4.5,18,yt-.2,yt+6.6,FZ+4,FZ+11);
 const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('k',new THREE.Float32BufferAttribute(K,4));G.setIndex(I);const M=new THREE.Mesh(G,mat);M.frustumCulled=false;tower.add(M)}
// the space the flat slides out of
export const hole=new THREE.Mesh(new THREE.BoxGeometry(21.9,2.62,11.6),new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:U,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float N;varying vec3 p;void main(){float k=smoothstep(7.,-6.,p.z);vec3 c=mix(vec3(.050,.040,.032)*(.25+k),vec3(.30,.16,.06)*(.10+.5*k),N);if(p.y>1.2)c*=.5;gl_FragColor=vec4(c,0.);}'}));tower.add(hole);hole.visible=false;
// the outline that follows the mouse
export const mark=new THREE.Group();{const add=()=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,uniforms:{o:{value:0}},vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float o;void main(){gl_FragColor=vec4(vec3(1.,.96,.88)*o,0.);}'}),m=add(),e=add(),o=new THREE.Mesh(new THREE.PlaneGeometry(22,2.64),m);o.rotation.y=Math.PI;o.position.set(.05,1.42,FZ-.85);mark.add(o);for(const [w,h,x,y] of[[22.3,.3,.05,.1],[22.3,.3,.05,2.75],[.3,2.95,11.1,1.42],[.3,2.95,-11,1.42]]){const q=new THREE.Mesh(new THREE.PlaneGeometry(w,h),e);q.rotation.y=Math.PI;q.position.set(x,y,FZ-.9);mark.add(q)}mark.userData.m=[m,e]}tower.add(mark);
export const setFloor=f=>{const y=(f-BASE)*FH;U.oy.value=y;hole.position.set(.05,y+1.33,-.6)};setFloor(44);
export const floorAt=ray=>{const k=(FZ-ray.origin.z)/ray.direction.z;if(k<0)return -1;const x=ray.origin.x+ray.direction.x*k,y=ray.origin.y+ray.direction.y*k;if(x>X0||x<X1)return -1;const f=Math.floor(y/FH+.02)+BASE;return f>=LOW&&f<=TOP&&!REFUGE.includes(f)?f:-1};
