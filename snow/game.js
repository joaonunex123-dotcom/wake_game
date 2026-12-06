import * as THREE from 'three';
{
const $=id=>document.getElementById(id);
const Q=new URLSearchParams(location.search),DEMO=Q.has('demo'),CAPM=Q.has('cap');
const V3=THREE.Vector3,Qt=THREE.Quaternion,D2R=Math.PI/180,R2D=180/Math.PI;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t;
const sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const norm180=a=>((a%360)+540)%360-180;
const mulberry=s=>()=>{s=s+0x6D2B79F5|0;let x=Math.imul(s^s>>>15,1|s);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296};
const rnd=mulberry(11);

/* ======================= ruído ======================= */
function hsh(i,j){let h=Math.imul(i,374761393)+Math.imul(j,668265263)|0;h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return(h>>>0)/4294967296}
function vn(x,z){const i=Math.floor(x),j=Math.floor(z);let fx=x-i,fz=z-j;fx=fx*fx*(3-2*fx);fz=fz*fz*(3-2*fz);
  const a=hsh(i,j),b=hsh(i+1,j),c=hsh(i,j+1),d=hsh(i+1,j+1);return(a+(b-a)*fx+(c-a)*fz+(a-b-c+d)*fx*fz)*2-1}
const fbm=(x,z)=>vn(x,z)*.55+vn(x*2.03+5.2,z*2.03+1.3)*.28+vn(x*4.1+9.1,z*4.1+3.7)*.14;
function ridged(x,z){let s=0,a=.6,f=1;for(let k=0;k<4;k++){const n=1-Math.abs(vn(x*f+k*13.1,z*f-k*7.7));s+=a*n*n;f*=2.1;a*=.5}return s}

/* ======================= a montanha =======================
   s = distância morro abaixo (s=-z). Perfil: cume 1057 m → base 195 m (Cerro Castor).
   Ângulos (graus) ao longo da descida, escalados pra fechar o desnível real de 862 m. */
const THK=[[-450,-18],[-160,-4],[-70,1],[0,9],[60,20],[140,26],[600,27],[700,21],[860,10.5],[1240,10.5],[1330,17],[1900,18.5],[2150,12],[2500,6.5],[2700,2],[2760,.5],[3600,.3]];
const PS0=-450,PL=new Float32Array(3600-PS0+1);let S_PEAK=0;
{const th=s=>{for(let k=1;k<THK.length;k++)if(s<=THK[k][0]){const[s0,a0]=THK[k-1],[s1,a1]=THK[k];return mix(a0,a1,(s-s0)/(s1-s0))}return THK[THK.length-1][1]};
 const I=new Float64Array(PL.length);let acc=0;for(let k=0;k<PL.length;k++){I[k]=acc;acc+=Math.tan(th(PS0+k+.5)*D2R)}
 let kp=0;for(let k=0;k<PL.length;k++)if(I[k]<I[kp])kp=k;
 const sc=862/(I[2760-PS0]-I[kp]);for(let k=0;k<PL.length;k++)PL[k]=1057-sc*(I[k]-I[kp]);S_PEAK=PS0+kp}
function prof(s){const f=clamp(s-PS0,0,PL.length-1.001),i=Math.floor(f);return PL[i]+(PL[i+1]-PL[i])*(f-i)}
function sOfAlt(h){for(let s=S_PEAK;s<3000;s+=1)if(prof(s)<=h)return s;return 2760}
const cen=s=>60*Math.sin(s/200)+22*Math.sin(s/80+1.3)+20*Math.sin(s/530+.4);
const cenD=s=>60/200*Math.cos(s/200)+22/80*Math.cos(s/80+1.3)+20/530*Math.cos(s/530+.4);
const parkK=s=>sm(840,880,s)*sm(1240,1200,s);
const pW=s=>11+13*parkK(s);              // meia-largura da pista (m): ~22 m de pista, ~48 m no snowpark
const groomU=(a,s)=>{const w=pW(s);return 1-sm(w-1.5,w+2.5,a)};
function baseH(x,z){
  const s=-z,u=x-cen(s),a=Math.abs(u),g=groomU(a,s),gw=pW(s)+6;
  let h=prof(s)+22*(1-Math.cos(Math.min(a,700)/700*Math.PI))+(5.5-3*parkK(s))*(1-Math.exp(-(u/gw)*(u/gw)));
  h+=fbm(x*.011,z*.011)*(3.2+10*sm(70,420,a))*(1-.55*g);
  h+=vn(x*.045+3.1,z*.04)*(.25+.65*(1-g));
  h+=vn(x*.13,z*.11+5.5)*.3*(1-g);
  const m=Math.max(sm(260,900,a),sm(-100,-380,s));
  if(m>0)h+=(ridged(x*.0018,z*.0018)*300+60)*m+ridged(x*.006,z*.006)*45*m;
  return h;
}
const farExtra=(x,z,a)=>a>600?ridged(x*.0011+3,z*.0011)*650*sm(600,1700,a):0;

/* ---- rampas (kickers): perfil relativo ao terreno ---- */
const KT={S:{h:1.5,L:5.4,gap:4,Ld:12,w:4.8,v:11},M:{h:2.3,L:7.6,gap:7,Ld:17,w:5.8,v:13.5},L:{h:3.1,L:10,gap:11,Ld:23,w:7.2,v:15.5}};
const KICK=[[180,0,'S'],[330,1,'M'],[480,-1,'S'],[630,0,'M'],[780,1,'S'],[920,-9,'S'],[950,10,'S',1],[1000,-9,'M'],[1040,10,'M',1],[1100,-9,'L'],[1150,10,'L',1],[1320,0,'M'],[1460,1,'S'],[1610,0,'M'],[1760,-1,'L'],[1900,0,'S'],[2040,1,'M'],[2180,0,'S'],[2320,-1,'M'],[2460,0,'S']]
  .map(([s0,u0,t,alt])=>{const k=Object.assign({s0,u0,t,alt:!!alt},KT[t]);k.park=s0>900&&s0<1200;k.Ld*=k.park?1.35:1.8;k.Lr=k.Ld*1.2;k.end=k.L+k.gap+k.Ld+k.Lr;
    const d=Math.hypot(cenD(s0),1);k.dx=cenD(s0)/d;k.dz=-1/d;k.ox=cen(s0)+u0;k.oz=-s0;return k});
const kLoc=(k,x,z)=>{const X=x-k.ox,Z=z-k.oz;return[X*k.dx+Z*k.dz,-X*k.dz+Z*k.dx]};   // [ao longo, lateral (+ = direita)]
const kWorld=(k,ls,uk)=>[k.ox+k.dx*ls-k.dz*uk,k.oz+k.dz*ls+k.dx*uk];
function kprof(k,ls,uk){
  const aU=Math.abs(uk),hw=k.w/2;if(aU>hw+2.2||ls<0||ls>k.end)return 0;
  const side=1-sm(hw-.8,hw+2.2,aU),deck=k.h*.8,dip=-k.h*(k.park?.7:1);let r;
  if(ls<k.L){const t=ls/k.L;r=k.h*t*t}
  else if(ls<k.L+k.gap)r=deck;
  else if(ls<k.L+k.gap+k.Ld)r=mix(deck,dip,sm(0,1,(ls-k.L-k.gap)/k.Ld));
  else r=dip*(1-sm(0,1,(ls-k.L-k.gap-k.Ld)/k.Lr));
  return r*side;
}
function kickH(x,z){const s=-z;let r=0;for(const k of KICK){if(s<k.s0-2||s>k.s0+k.end+4)continue;const[ls,uk]=kLoc(k,x,z);r+=kprof(k,ls,uk)}return r}
const Hfull=(x,z)=>baseH(x,z)+kickH(x,z);
function groomAt(x,z){const s=-z;return groomU(Math.abs(x-cen(s)),s)}
function depthAt(x,z){const s=-z,g=groomAt(x,z);return .03+(1-g)*(.42+.18*sm(300,800,prof(s)))}
const ZONES=[[-100,'Cumbre','1057 m · Cerro Castor'],[150,'Gran Castor','pista negra · 2500 m'],[880,'Snowpark','duas linhas de rampas'],[1260,'Bosque de lengas','fora da pista: neve fofa'],[0,'Cota 480','restaurante'],[2600,'Base','195 m']];
const S_MID=sOfAlt(480);ZONES[4][0]=S_MID-40;ZONES.sort((a,b)=>a[0]-b[0]);

/* ======================= renderer / céu / luz ======================= */
const cv=$('c');
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(1.75,devicePixelRatio||1));
renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.82;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();
const cam=new THREE.PerspectiveCamera(60,1,.1,40000);
const sunDir=new V3(-.86,.3,-.4).normalize();   // sol baixo de inverno (paralelo 54°S), vindo da esquerda/à frente
const HOR=new THREE.Color(.74,.81,.88);
const skyMat=new THREE.ShaderMaterial({uniforms:{sunDir:{value:sunDir}},side:THREE.BackSide,depthWrite:false,fog:false,
  vertexShader:`varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz-cameraPosition;gl_Position=projectionMatrix*viewMatrix*w;gl_Position.z=gl_Position.w;}`,
  fragmentShader:`uniform vec3 sunDir;varying vec3 vW;
    float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
    void main(){vec3 d=normalize(vW);float y=d.y,s=max(dot(d,sunDir),0.);
    vec3 zen=vec3(.13,.31,.62),hor=vec3(.74,.81,.88),warm=vec3(1.,.78,.55);
    vec3 c=mix(hor,zen,pow(clamp(y,0.,1.),.45));c=mix(c,warm,pow(s,5.)*.5*(1.-clamp(y*2.,0.,1.)));
    c+=vec3(1.,.92,.75)*(pow(s,1800.)*40.+pow(s,60.)*.5+pow(s,6.)*.1);
    if(y>0.){vec2 cp=d.xz/(y+.08)*1.6;float cl=n2(cp)*.6+n2(cp*2.3+3.)*.3+n2(cp*5.1)*.1;cl=smoothstep(.55,.85,cl)*smoothstep(0.,.25,y);
      c=mix(c,vec3(.96,.97,1.)+warm*pow(s,4.)*.3,cl*.75);}
    if(y<0.)c=hor;
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <encodings_fragment>
  }`});
const sky=new THREE.Mesh(new THREE.SphereGeometry(20000,32,16),skyMat);sky.frustumCulled=false;sky.renderOrder=-1;scene.add(sky);
{const pm=new THREE.PMREMGenerator(renderer),ss=new THREE.Scene();ss.add(new THREE.Mesh(new THREE.SphereGeometry(50,32,16),skyMat));scene.environment=pm.fromScene(ss,0,.1,100).texture;pm.dispose()}
scene.fog=new THREE.Fog(HOR.clone(),500,9000);
const hemi=new THREE.HemisphereLight(0xb8d2ff,0xdfe6ee,.5);scene.add(hemi);
const sunL=new THREE.DirectionalLight(0xffeed6,2.3);sunL.castShadow=true;sunL.shadow.mapSize.set(2048,2048);
{const sc=sunL.shadow.camera;sc.left=-34;sc.right=34;sc.top=34;sc.bottom=-34;sc.near=1;sc.far=220;sunL.shadow.bias=-.0003;sunL.shadow.normalBias=.04}
scene.add(sunL,sunL.target);
const mat=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.7,metalness:0},o));

/* ======================= neve: material ======================= */
const C=.25,PN=256;  // células do retalho detalhado (neve que afunda)
const U={rider:{value:new THREE.Vector3()},hTex:{value:null},orig:{value:new THREE.Vector2()},patch:{value:new THREE.Vector4(1e9,1e9,-1e9,-1e9)},sun:{value:sunDir}};
function snowMat(kind){
  const m=new THREE.MeshStandardMaterial({color:0xf4f7fb,roughness:.82,metalness:0,vertexColors:kind==='coarse'});
  m.onBeforeCompile=sh=>{
    sh.uniforms.hTex=U.hTex;sh.uniforms.uOrig=U.orig;sh.uniforms.uPatch=U.patch;sh.uniforms.uSun=U.sun;
    let vs=sh.vertexShader,fs=sh.fragmentShader;
    vs=vs.replace('#include <common>',`#include <common>
varying vec3 vW;varying vec3 vNW;varying float vDent;varying float vGr;
${kind==='patch'?'uniform highp sampler2D hTex;uniform vec2 uOrig;':''}${kind==='coarse'?'attribute float aGr;':''}`);
    if(kind==='patch'){
      vs=vs.replace('#include <beginnormal_vertex>',`vec2 ij=uOrig+position.xz;
#define TX(o) texture2D(hTex,(mod(ij+o,256.)+.5)/256.)
vec4 sH=TX(vec2(0.));
float hL=TX(vec2(-1.,0.)).r,hR=TX(vec2(1.,0.)).r,hD=TX(vec2(0.,-1.)).r,hU=TX(vec2(0.,1.)).r;
vec3 objectNormal=normalize(vec3(hL-hR,${(2*C).toFixed(3)},hD-hU));
vDent=sH.g;vGr=sH.b;`);
      vs=vs.replace('#include <begin_vertex>',`vec3 transformed=vec3(ij.x*${C.toFixed(3)},sH.r,ij.y*${C.toFixed(3)});`);
    }else vs=vs.replace('#include <begin_vertex>',`#include <begin_vertex>
vDent=0.;vGr=${kind==='coarse'?'aGr':'.55'};`);
    vs=vs.replace('#include <worldpos_vertex>',`#include <worldpos_vertex>
vW=(modelMatrix*vec4(transformed,1.)).xyz;vNW=normalize(mat3(modelMatrix)*objectNormal);`);
    fs=fs.replace('#include <common>',`#include <common>
varying vec3 vW;varying vec3 vNW;varying float vDent;varying float vGr;uniform vec4 uPatch;uniform vec3 uSun;
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}`);
    if(kind!=='patch')fs=fs.replace('void main() {',`void main() {
if(vW.x>uPatch.x&&vW.x<uPatch.z&&vW.z>uPatch.y&&vW.z<uPatch.w)discard;`);
    fs=fs.replace('#include <color_fragment>',`#include <color_fragment>
diffuseColor.rgb*=mix(vec3(1.),vec3(.72,.82,.97),clamp(vDent*2.4,0.,.75));`);
    fs=fs.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{float dd=length(vW-cameraPosition),fa=1.-smoothstep(8.,45.,dd);
 float cd=sin(vW.x*26.)*vGr*.08*fa;
 vec3 pw=vec3(cd+(hs(floor(vW.xz*7.))-.5)*.05*fa,0.,(hs(floor(vW.xz*6.3+3.))-.5)*.05*fa);
 normal=normalize(normal+(viewMatrix*vec4(pw,0.)).xyz);}`);
    fs=fs.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
{vec2 cell=floor(vW.xz*36.);float r=hs(cell);
 if(r>.982){vec3 V=normalize(vW-cameraPosition);vec3 Nn=normalize(vNW+vec3(hs(cell+1.)-.5,0.,hs(cell+2.)-.5)*.8);
  float sp=pow(max(dot(reflect(V,Nn),uSun),0.),18.);float d=length(vW-cameraPosition);
  totalEmissiveRadiance+=vec3(1.,.97,.92)*sp*2.6*(1.-smoothstep(6.,38.,d));}}`);
    sh.vertexShader=vs;sh.fragmentShader=fs;
  };
  m.customProgramCacheKey=()=>'snow-'+kind;
  return m;
}
const MS_coarse=snowMat('coarse'),MS_patch=snowMat('patch'),MS_kick=snowMat('kick');

/* ======================= terreno grande (malha seguindo a pista) ======================= */
const US=[];{let u=-700;while(u<=700.01){US.push(u);const a=Math.abs(u);u+=a<40?1.5:a<120?3:a<300?8:25}}
const SR0=-380,SR1=3050,SSTEP=2,NR=Math.floor((SR1-SR0)/SSTEP)+1,NU=US.length;
{
  const P=new Float32Array(NR*NU*3),G_=new Float32Array(NR*NU);
  for(let r=0;r<NR;r++){const s=SR0+r*SSTEP,c=cen(s);for(let k=0;k<NU;k++){const x=c+US[k],z=-s,i=(r*NU+k)*3;P[i]=x;P[i+1]=baseH(x,z)-.06;P[i+2]=z;G_[r*NU+k]=groomU(Math.abs(US[k]),s)}}
  const N=new Float32Array(NR*NU*3),COL=new Float32Array(NR*NU*3),a=new V3(),b=new V3(),n=new V3();
  for(let r=0;r<NR;r++)for(let k=0;k<NU;k++){
    const r0=Math.max(0,r-1),r1=Math.min(NR-1,r+1),k0=Math.max(0,k-1),k1=Math.min(NU-1,k+1);
    const I=(rr,kk)=>(rr*NU+kk)*3;
    a.set(P[I(r,k1)]-P[I(r,k0)],P[I(r,k1)+1]-P[I(r,k0)+1],P[I(r,k1)+2]-P[I(r,k0)+2]);
    b.set(P[I(r1,k)]-P[I(r0,k)],P[I(r1,k)+1]-P[I(r0,k)+1],P[I(r1,k)+2]-P[I(r0,k)+2]);
    n.crossVectors(b,a).normalize();if(n.y<0)n.negate();
    const i=I(r,k);N[i]=n.x;N[i+1]=n.y;N[i+2]=n.z;
    const rock=sm(.82,.62,n.y)*(.75+.25*vn(P[i]*.05,P[i+2]*.05)),alt=P[i+1],au=Math.abs(US[k]);
    const forest=sm(16,40,au)*sm(1000,930,alt)*.07+sm(220,320,au)*sm(980,900,alt)*(.5+.25*vn(P[i]*.01,P[i+2]*.01));
    let cr=1-forest*.66,cg=1-forest*.7,cb=1-forest*.68;
    cr=mix(cr,.22,rock);cg=mix(cg,.21,rock);cb=mix(cb,.22,rock);
    COL[i]=cr;COL[i+1]=cg;COL[i+2]=cb;
  }
  const CH=110;
  for(let r0=0;r0<NR-1;r0+=CH){
    const r1=Math.min(NR-1,r0+CH),rows=r1-r0+1,g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.BufferAttribute(P.slice(r0*NU*3,(r1+1)*NU*3),3));
    g.setAttribute('normal',new THREE.BufferAttribute(N.slice(r0*NU*3,(r1+1)*NU*3),3));
    g.setAttribute('color',new THREE.BufferAttribute(COL.slice(r0*NU*3,(r1+1)*NU*3),3));
    g.setAttribute('aGr',new THREE.BufferAttribute(G_.slice(r0*NU,(r1+1)*NU),1));
    const idx=[];for(let r=0;r<rows-1;r++)for(let k=0;k<NU-1;k++){const A=r*NU+k,B=A+1,C_=A+NU,D=C_+1;idx.push(A,B,C_,B,D,C_)}
    g.setIndex(idx);g.computeBoundingSphere();
    const m=new THREE.Mesh(g,MS_coarse);m.receiveShadow=true;scene.add(m);
  }
}
/* ---- terreno distante (vale, Montes Martial, cordilheira) ---- */
{
  const N_=170,SZ=26000,cx=0,cz=-1400,g=new THREE.PlaneGeometry(SZ,SZ,N_,N_);g.rotateX(-Math.PI/2);
  const p=g.attributes.position,col=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++){const x=p.getX(i)+cx,z=p.getZ(i)+cz,s=-z,a=Math.abs(x-cen(clamp(s,-450,3600)));
    let h=baseH(x,z)+farExtra(x,z,a);
    const inside=a<640&&s>SR0+30&&s<SR1-40;if(inside)h-=60;
    p.setXYZ(i,x,h,z);
    const q=vn(x*.003,z*.003)*.5+.5,rk=sm(.35,.9,ridged(x*.0021,z*.0021))*sm(500,1100,h)*.55;
    const tree=sm(650,420,h)*(1-sm(.6,.9,q))*.35;
    col[i*3]=mix(mix(1,.3,tree),.25,rk);col[i*3+1]=mix(mix(1,.28,tree),.24,rk);col[i*3+2]=mix(mix(1,.3,tree),.26,rk)}
  g.computeVertexNormals();const nn=g.attributes.normal;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),ny=nn.getY(i),q=vn(x*.004+7,z*.004)*.5+.5;
    const forest=sm(700,520,y)*sm(150,200,y)*(.55+.45*q)*sm(.55,.8,ny),rock=sm(.82,.6,ny)*(.6+.4*q)*sm(300,600,y);
    let r=1,gg=1,b=1;r=mix(r,.36,forest);gg=mix(gg,.31,forest);b=mix(b,.32,forest);r=mix(r,.2,rock);gg=mix(gg,.2,rock);b=mix(b,.22,rock);
    col[i*3]=r;col[i*3+1]=gg;col[i*3+2]=b}
  g.setAttribute('color',new THREE.BufferAttribute(col,3));
  const far=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9}));scene.add(far);
  // laguna congelada no vale
  const ice=new THREE.Mesh(new THREE.CircleGeometry(1,48),mat(0xbcd3e0,{roughness:.15,metalness:.1}));ice.rotation.x=-Math.PI/2;ice.scale.set(420,260,1);
  const lx=cen(3600)-500,lz=-3900;ice.position.set(lx,baseH(lx,lz)+.6,lz);scene.add(ice);
}

/* ======================= neve deformável (tiles de afundamento + retalho detalhado) ======================= */
const tiles=new Map();
function tileOf(i,j,make){const k=((i>>7)+4096)*8192+((j>>7)+4096);let T=tiles.get(k);if(!T&&make){T=new Float32Array(16384);tiles.set(k,T)}return T}
function offCell(i,j){const T=tileOf(i,j,false);return T?T[(i&127)+((j&127)<<7)]:0}
function offAt(x,z){const fx=x/C,fz=z/C,i=Math.floor(fx),j=Math.floor(fz),a=fx-i,b=fz-j;
  return mix(mix(offCell(i,j),offCell(i+1,j),a),mix(offCell(i,j+1),offCell(i+1,j+1),a),b)}
const hData=new Float32Array(PN*PN*4);
const hTex=new THREE.DataTexture(hData,PN,PN,THREE.RGBAFormat,THREE.FloatType);hTex.magFilter=hTex.minFilter=THREE.NearestFilter;hTex.needsUpdate=true;U.hTex.value=hTex;
let pOX=null,pOZ=null,pDirty=false;
function fillCell(i,j){const k=((i&255)+((j&255)<<8))*4,x=i*C,z=j*C,b=Hfull(x,z),o=offCell(i,j);hData[k]=b+o;hData[k+1]=o<0?-o:0;hData[k+2]=groomAt(x,z);hData[k+3]=b}
function setOff(i,j,v){const T=tileOf(i,j,true);T[(i&127)+((j&127)<<7)]=v;
  if(pOX!==null&&i>=pOX&&i<pOX+PN&&j>=pOZ&&j<pOZ+PN){const k=((i&255)+((j&255)<<8))*4;hData[k]=hData[k+3]+v;hData[k+1]=v<0?-v:0;pDirty=true}}
function movePatch(px,pz,force){
  const nx=Math.round(px/C)-128,nz=Math.round(pz/C)-190;
  if(!force&&nx===pOX&&nz===pOZ)return;
  const full=force||pOX===null||Math.abs(nx-pOX)>=PN||Math.abs(nz-pOZ)>=PN;
  for(let j=nz;j<nz+PN;j++){
    const rowNew=full||j<pOZ||j>=pOZ+PN;
    for(let i=nx;i<nx+PN;i++)if(rowNew||i<pOX||i>=pOX+PN)fillCell(i,j);
  }
  pOX=nx;pOZ=nz;U.orig.value.set(nx,nz);U.patch.value.set(nx*C+.6,nz*C+.6,(nx+PN-1)*C-.6,(nz+PN-1)*C-.6);pDirty=true;
}
const patchMesh=(()=>{const g=new THREE.BufferGeometry(),pos=new Float32Array(PN*PN*3),idx=new Uint32Array((PN-1)*(PN-1)*6);let q=0;
  for(let j=0;j<PN;j++)for(let i=0;i<PN;i++){const k=(j*PN+i)*3;pos[k]=i;pos[k+1]=0;pos[k+2]=j}
  for(let j=0;j<PN-1;j++)for(let i=0;i<PN-1;i++){const a=j*PN+i,b=a+1,c=a+PN,d=c+1;idx[q++]=a;idx[q++]=c;idx[q++]=b;idx[q++]=b;idx[q++]=c;idx[q++]=d}
  g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setIndex(new THREE.BufferAttribute(idx,1));
  const m=new THREE.Mesh(g,MS_patch);m.frustumCulled=false;m.receiveShadow=true;scene.add(m);return m})();
// carimbo da prancha/corpo na neve: afunda o retângulo e levanta uma bordinha (neve empurrada)
function stamp(cx,cz,ax,az,hL,hW,target,berm){
  const R=hL+hW+.55,i0=Math.floor((cx-R)/C),i1=Math.ceil((cx+R)/C),j0=Math.floor((cz-R)/C),j1=Math.ceil((cz+R)/C);
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
    const dx=i*C-cx,dz=j*C-cz,la=Math.abs(dx*ax+dz*az),lw=Math.abs(-dx*az+dz*ax);
    if(la>hL+.3||lw>hW+.75)continue;
    const o=offCell(i,j),wl=1-sm(hW-.06,hW+.28,lw),wa=1-sm(hL-.25,hL+.25,la),w=wl*wa;
    if(w>.02){const tg=target*w;if(o>tg)setOff(i,j,tg)}
    else if(berm>0&&lw>hW){const bv=berm*(1-sm(hW+.2,hW+.75,lw))*sm(hW+.05,hW+.3,lw)*wa;if(o>=0&&o<bv)setOff(i,j,bv)}
  }
}

/* ======================= rampas (malhas detalhadas) ======================= */
for(const k of KICK){
  const uA=-k.w/2-2.4,nu=Math.ceil((k.w+4.8)/C)+1,ns=Math.ceil((k.end+2)/C)+1;
  const g=new THREE.BufferGeometry(),pos=new Float32Array(nu*ns*3),idx=[];
  for(let j=0;j<ns;j++)for(let i=0;i<nu;i++){const[x,z]=kWorld(k,-1+j*C,uA+i*C),q=(j*nu+i)*3;pos[q]=x;pos[q+1]=Hfull(x,z);pos[q+2]=z}
  for(let j=0;j<ns-1;j++)for(let i=0;i<nu-1;i++){const a=j*nu+i,b=a+1,c=a+nu,d=c+1;idx.push(a,b,c,b,d,c)}
  g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
  {const nn=g.attributes.normal;for(let i=0;i<nn.count;i++)if(nn.getY(i)<0)nn.setXYZ(i,-nn.getX(i),-nn.getY(i),-nn.getZ(i))}
  const m=new THREE.Mesh(g,MS_kick);m.receiveShadow=true;m.castShadow=true;scene.add(m);
  // tinta azul marcando a boca da rampa e o início do pouso (como num snowpark de verdade)
  for(const[ls,col]of[[k.L-.12,0x1f6fff],[k.L+k.gap+1.2,0x2bb673]]){const[x,z]=kWorld(k,ls,0),y=Hfull(x,z),[x2,z2]=kWorld(k,ls+.3,0),pitch=Math.atan2(Hfull(x2,z2)-y,.3);
    const dye=new THREE.Mesh(new THREE.BoxGeometry(k.w-1.4,.012,.16),new THREE.MeshStandardMaterial({color:col,roughness:.9,transparent:true,opacity:.75}));
    dye.position.set(x,y+.012,z);dye.rotation.order='YXZ';dye.rotation.y=Math.atan2(-k.dx,-k.dz);dye.rotation.x=pitch;scene.add(dye)}
  // bandeirinhas laranjas na boca da rampa
  for(const sd of[-1,1]){const[x,z]=kWorld(k,k.L,sd*(k.w/2+.6)),pole=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,1.4,6),mat(0xff7a1a));pole.position.set(x,Hfull(x,z)+.7,z);scene.add(pole)}
}

/* ======================= árvores (lengas sem folha no inverno + guindos) ======================= */
function treeTex(kind){
  const W=256,H=512,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),r=mulberry(kind==='lenga'?3:9);x.lineCap='round';
  if(kind==='lenga'){
    x.fillStyle='rgba(92,70,66,.22)';x.beginPath();x.ellipse(128,190,108,150,0,0,Math.PI*2);x.fill();
    const br=(px,py,len,ang,w,d)=>{const ex=px+Math.sin(ang)*len,ey=py-Math.cos(ang)*len;
      x.strokeStyle='#4a3b37';x.lineWidth=w;x.beginPath();x.moveTo(px,py);x.lineTo(ex,ey);x.stroke();
      if(d<6&&Math.abs(ang)>.35){x.strokeStyle='rgba(255,255,255,.95)';x.lineWidth=Math.max(1.2,w*.5);x.beginPath();x.moveTo(px,py-w*.42);x.lineTo(ex,ey-w*.42);x.stroke()}
      if(d<=0)return;const n=d>5?2:2+(r()<.45?1:0);
      for(let k=0;k<n;k++)br(ex,ey,len*(.7+r()*.12),ang+(k-(n-1)/2)*(.55+r()*.35)+(r()-.5)*.3,Math.max(1.5,w*.64),d-1)};
    br(128,512,170,0,15,1);for(let k=0;k<5;k++)br(128+(r()-.5)*8,342-k*22,70,(k%2?1:-1)*(.5+r()*.5),8,6);br(128,342,90,(r()-.5)*.2,10,6);
  }else{
    x.strokeStyle='#3a3030';x.lineWidth=12;x.beginPath();x.moveTo(128,512);x.lineTo(128,60);x.stroke();
    for(let y=430;y>70;y-=18+r()*10){const w=(512-y)*.32+20;for(const sd of[-1,1]){const L=w*(.6+r()*.5);
      for(let k=0;k<7;k++){const t=k/6,bx=128+sd*L*t,by=y-L*t*.25+(r()-.5)*6,rr=16+r()*10;
        x.fillStyle=r()<.5?'#22362a':'#2c4636';x.beginPath();x.ellipse(bx,by,rr,rr*.55,0,0,Math.PI*2);x.fill();
        x.fillStyle='rgba(255,255,255,.96)';x.beginPath();x.ellipse(bx,by-rr*.35,rr*.85,rr*.3,0,0,Math.PI*2);x.fill()}}}
  }
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t;
}
function crossGeo(){const a=new THREE.PlaneGeometry(1,1);a.translate(0,.5,0);const b=a.clone();b.rotateY(Math.PI/2);
  const g=new THREE.BufferGeometry();const pa=[...a.attributes.position.array,...b.attributes.position.array],uv=[...a.attributes.uv.array,...b.attributes.uv.array];
  g.setAttribute('position',new THREE.Float32BufferAttribute(pa,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setAttribute('normal',new THREE.Float32BufferAttribute(new Array(pa.length/3).fill(0).flatMap(()=>[0,1,0]),3));
  g.setIndex([0,2,1,2,3,1,4,6,5,6,7,5]);return g}
const TREES=new Map(),TCELL=5;const tKey=(r,c)=>r*1000+c;
{
  const list={lenga:[],guindo:[]};
  const lifts=[[S_MID,2860,48],[900,-40,-52]];
  for(let s=-60;s<3020;s+=TCELL)for(let u=-340;u<340;u+=TCELL){
    const ss=s+rnd()*TCELL*.9,uu=u+rnd()*TCELL*.9,a=Math.abs(uu),alt=prof(ss),w=pW(ss);
    let d=sm(w+2.5,w+11,a)*sm(1000,930,alt)*(1-.75*sm(200,300,a))*(.75+.25*sm(-.3,.3,vn(ss*.02,uu*.02)));
    if(alt>920)d*=.6;
    for(const[s0,s1,lu]of lifts)if(ss>Math.min(s0,s1)-10&&ss<Math.max(s0,s1)+10&&Math.abs(uu-lu)<7)d=0;
    if(ss>2700&&a<130)d*=.25;
    if(Math.abs(ss-S_MID)<45&&Math.abs(uu+52)<32)d=0;
    if(rnd()>d*.95)continue;
    const x=cen(ss)+uu,z=-ss,kind=rnd()<.24?'guindo':'lenga',h=kind==='lenga'?7+rnd()*7:6+rnd()*6;
    list[kind].push([x,baseH(x,z)-.4,z,h,rnd()*Math.PI]);
    TREES.set(tKey(Math.floor((ss+100)/TCELL),Math.floor((uu+340)/TCELL)),{x,z});
  }
  // arbustos e lengas novinhas: krummholz no alto e sub-bosque na beira da pista (não derrubam)
  for(let i=0;i<1400;i++){const ss=-40+rnd()*700,uu=(rnd()<.5?-1:1)*(pW(ss)+3+rnd()*160),x=cen(ss)+uu,z=-ss;list.lenga.push([x,baseH(x,z)-.2,z,1.1+rnd()*1.7,rnd()*Math.PI])}
  for(let i=0;i<9000;i++){const ss=-20+rnd()*2900,w=pW(ss),uu=(rnd()<.5?-1:1)*(w+1.5+Math.pow(rnd(),2)*90),x=cen(ss)+uu,z=-ss;if(prof(ss)>1000)continue;
    if(KICK.some(k=>Math.abs(ss-k.s0-k.end/2)<k.end/2+3&&Math.abs(uu-k.u0)<k.w/2+3))continue;list[rnd()<.2?'guindo':'lenga'].push([x,baseH(x,z)-.15,z,1.3+rnd()*2.6,rnd()*Math.PI])}
  const geo=crossGeo(),M4=new THREE.Matrix4(),qq=new Qt(),sc=new V3();
  for(const kind of['lenga','guindo']){
    const tex=treeTex(kind),L=list[kind];
    const m=new THREE.MeshStandardMaterial({map:tex,alphaTest:.42,side:THREE.DoubleSide,roughness:.95,alphaToCoverage:true});
    // árvores entre a câmera e o rider ficam transparentes (pontilhado), pra não esconder o boneco no bosque
    m.onBeforeCompile=sh=>{sh.uniforms.uRider=U.rider;
      sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;').replace('#include <project_vertex>','#include <project_vertex>\nvWP=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;');
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;uniform vec3 uRider;').replace('void main() {',`void main() {
{vec3 ab=uRider-cameraPosition;float t=clamp(dot(vWP-cameraPosition,ab)/dot(ab,ab),0.,1.);float d=length(vWP-cameraPosition-ab*t);
 float f=max((1.-smoothstep(1.,2.2,d))*step(t,.93),1.-smoothstep(2.5,4.5,length(vWP-cameraPosition)));
 if(f>.01&&fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5453)<f*.85)discard;}`)};
    m.customProgramCacheKey=()=>'tree-fade';
    const im=new THREE.InstancedMesh(geo,m,L.length);im.castShadow=true;im.receiveShadow=false;
    im.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:tex,alphaTest:.42});
    const col=new THREE.Color();
    L.forEach(([x,y,z,h,r],i)=>{qq.setFromAxisAngle(new V3(0,1,0),r);sc.set(h*(kind==='lenga'?.75:.62),h,h*(kind==='lenga'?.75:.62));M4.compose(new V3(x,y,z),qq,sc);im.setMatrixAt(i,M4);
      const v=.85+rnd()*.25;im.setColorAt(i,col.setRGB(v,v*(.95+rnd()*.08),v))});
    scene.add(im);
  }
}
function treeHit(x,z){const s=-z,u=x-cen(s),r=Math.floor((s+100)/TCELL),c=Math.floor((u+340)/TCELL);
  for(let dr=-1;dr<=1;dr++)for(let dc=-1;dc<=1;dc++){const t=TREES.get(tKey(r+dr,c+dc));if(t&&(t.x-x)**2+(t.z-z)**2<.4*.4)return t}return null}

/* ======================= cenário: teleféricos, cabanas, placas, balizas ======================= */
const liftChairs=[];
function buildLift(sA,sB,uOff){
  const pts=[],steel=mat(0x6d7781,{metalness:.6,roughness:.4});
  const n=Math.max(3,Math.round(Math.abs(sB-sA)/75));
  for(let k=0;k<=n;k++){const s=mix(sA,sB,k/n),x=cen(s)+uOff,z=-s,y=baseH(x,z),hh=k===0||k===n?5:11;
    const post=new THREE.Mesh(new THREE.CylinderGeometry(.28,.38,hh,10),steel);post.position.set(x,y+hh/2,z);post.castShadow=true;scene.add(post);
    const arm=new THREE.Mesh(new THREE.BoxGeometry(5,.35,.35),steel);arm.position.set(x,y+hh,z);scene.add(arm);
    if(k===0||k===n){const st=new THREE.Mesh(new THREE.BoxGeometry(7,4,9),mat(0x8b5a3c));st.position.set(x,y+2,z);st.castShadow=true;scene.add(st);
      const rf=new THREE.Mesh(new THREE.BoxGeometry(7.6,.5,9.6),mat(0xf4f7fb));rf.position.set(x,y+4.2,z);scene.add(rf)}
    pts.push(new V3(x,y+hh-.4,z))}
  for(const sd of[-2.3,2.3]){const g=new THREE.BufferGeometry().setFromPoints(pts.map(p=>p.clone().add(new V3(sd,0,0))));scene.add(new THREE.Line(g,new THREE.LineBasicMaterial({color:0x2a2f35})))}
  let len=0;const seg=[];for(let k=0;k<pts.length-1;k++){const l=pts[k].distanceTo(pts[k+1]);seg.push(l);len+=l}
  const chairG=new THREE.Group(),seat=new THREE.Mesh(new THREE.BoxGeometry(1.6,.12,.6),mat(0x23303c)),back=new THREE.Mesh(new THREE.BoxGeometry(1.6,.6,.1),mat(0x23303c)),bar=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,1.6,6),steel);
  seat.position.y=-1.6;back.position.set(0,-1.3,.3);bar.position.y=-.8;chairG.add(seat,back,bar);
  const cnt=Math.floor(len*2/28);
  for(let c=0;c<cnt;c++){const ch=chairG.clone();scene.add(ch);liftChairs.push({m:ch,pts,seg,len,t:c*28})}
}
function updLifts(dt){for(const c of liftChairs){c.t=(c.t+dt*4.5)%(c.len*2);let d=c.t,up=d<c.len;if(!up)d=c.len*2-d;
  let k=0;while(k<c.seg.length-1&&d>c.seg[k]){d-=c.seg[k];k++}const a=c.pts[k],b=c.pts[k+1],f=clamp(d/c.seg[k],0,1);
  c.m.position.set(mix(a.x,b.x,f)+(up?-2.3:2.3),mix(a.y,b.y,f),mix(a.z,b.z,f))}}
function cabin(x,z,w,d,h,rot,warm){const g=new THREE.Group(),y=baseH(x,z);
  const wall=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(0x7a4a2e,{roughness:.85}));wall.position.y=h/2-.3;wall.castShadow=true;g.add(wall);
  const s=new THREE.Shape();s.moveTo(-w/2-.6,0);s.lineTo(w/2+.6,0);s.lineTo(0,h*.75);s.closePath();
  const rg=new THREE.ExtrudeGeometry(s,{depth:d+1.2,bevelEnabled:false});rg.translate(0,h-.3,-d/2-.6);
  const roof=new THREE.Mesh(rg,mat(0xf6f9fc,{roughness:.9}));roof.castShadow=true;g.add(roof);
  if(warm)for(let k=-1;k<=1;k++){const win=new THREE.Mesh(new THREE.PlaneGeometry(w*.18,h*.3),new THREE.MeshStandardMaterial({color:0x332211,emissive:0xffb25a,emissiveIntensity:.9}));win.position.set(k*w*.28,h*.45,d/2+.01);g.add(win)}
  g.position.set(x,y,z);g.rotation.y=rot;scene.add(g);return g}
function sign(x,z,txt,sub,rot,w=4){const c=document.createElement('canvas');c.width=512;c.height=200;const g=c.getContext('2d');
  g.fillStyle='#0c2a44';g.fillRect(0,0,512,200);g.fillStyle='#ffcf3a';g.fillRect(0,0,512,12);g.fillStyle='#fff';g.textAlign='center';
  g.font='bold 74px Archivo, Arial Black, sans-serif';g.fillText(txt,256,104);g.font='600 36px Archivo, Arial, sans-serif';g.fillStyle='#bfe6ff';g.fillText(sub,256,162);
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;const y=baseH(x,z);
  const b=new THREE.Mesh(new THREE.PlaneGeometry(w,w*200/512),new THREE.MeshStandardMaterial({map:t,roughness:.6,side:THREE.DoubleSide}));b.position.set(x,y+2.4,z);b.rotation.y=rot;b.castShadow=true;scene.add(b);
  for(const sd of[-1,1]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,2.6,6),mat(0x555c63));p.position.set(x+Math.cos(rot)*sd*w*.45,y+1.1,z-Math.sin(rot)*sd*w*.45);scene.add(p)}}
{
  buildLift(S_MID,2860,48);buildLift(900,-40,-52);
  const bs=2860,bx=cen(bs);cabin(bx-30,-bs-20,22,14,8,.2,true);cabin(bx+20,-bs-34,14,10,6,-.3,true);
  for(let k=0;k<9;k++){const s=2800+rnd()*200,u=(rnd()<.5?-1:1)*(70+rnd()*80);cabin(cen(s)+u,-s,6,5,3.5,rnd()*Math.PI,rnd()<.6)}
  cabin(cen(S_MID)-55,-S_MID,18,12,7,.1,true);cabin(cen(-75)-36,75,8,6,4,0,false);
  sign(cen(-62)+10,62,'CERRO CASTOR','Cumbre · 1057 m',0,5);
  sign(cen(S_MID-6)+24,-(S_MID-6),'COTA 480','Restaurante',0);
  sign(cen(170)-22,-170,'GRAN CASTOR','pista negra',0);
  sign(cen(2840)+22,-2840,'BASE · 195 m','Ushuaia · 26 km',0);
  // pórtico do snowpark
  {const s=905,c=cen(s),z=-s;for(const sd of[-1,1]){const x=c+sd*13,p=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,7,8),mat(0x1d2733));p.position.set(x,baseH(x,z)+3.5,z);scene.add(p)}
   const cc=document.createElement('canvas');cc.width=1024;cc.height=128;const g=cc.getContext('2d');g.fillStyle='#ff5d4a';g.fillRect(0,0,1024,128);g.fillStyle='#fff';g.font='bold 92px Archivo, Arial Black, sans-serif';g.textAlign='center';g.fillText('SNOWPARK',512,100);
   const t=new THREE.CanvasTexture(cc);t.encoding=THREE.sRGBEncoding;const b=new THREE.Mesh(new THREE.PlaneGeometry(26,3.2),new THREE.MeshStandardMaterial({map:t,side:THREE.DoubleSide}));b.position.set(c,baseH(c,z)+6.6,z);scene.add(b)}
  // balizas da pista (laranja) e lanças de neve
  const pg=new THREE.CylinderGeometry(.035,.035,1.6,5),pm=mat(0xff6a1a),lg=new THREE.CylinderGeometry(.06,.09,7,6),lm=mat(0x9aa4ad,{metalness:.5});
  const cntB=Math.floor(3000/30)*2,ib=new THREE.InstancedMesh(pg,pm,cntB),M4=new THREE.Matrix4();let n=0;
  for(let s=-50;s<2950&&n<cntB-1;s+=30)for(const sd of[-1,1]){const x=cen(s)+sd*(pW(s)+.8),z=-s;M4.makeTranslation(x,baseH(x,z)+.6,z);ib.setMatrixAt(n++,M4)}
  ib.count=n;scene.add(ib);
  for(let s=S_MID-200;s<2800;s+=90){const sd=(s/90|0)%2?1:-1,x=cen(s)+sd*(pW(s)+1.5),z=-s,l=new THREE.Mesh(lg,lm);l.position.set(x,baseH(x,z)+3.2,z);l.rotation.z=sd*.25;scene.add(l)}
  // pedras perto das cristas
  const rg=new THREE.DodecahedronGeometry(1,0),rm=mat(0x4a4744,{roughness:1}),ir=new THREE.InstancedMesh(rg,rm,260);
  for(let i=0;i<260;i++){const ss=-60+rnd()*850,uu=(rnd()<.5?-1:1)*(45+rnd()*260),x=cen(ss)+uu,z=-ss,sz=.6+rnd()*2.4;
    M4.compose(new V3(x,baseH(x,z)-sz*.3,z),new Qt().setFromEuler(new THREE.Euler(rnd()*3,rnd()*3,rnd()*3)),new V3(sz,sz*.7,sz));ir.setMatrixAt(i,M4)}
  ir.castShadow=true;scene.add(ir);
}

/* ======================= prancha e rider (procedural) ======================= */
const board=new THREE.Group();scene.add(board);
{
  const s=new THREE.Shape(),L=.78,W=.13,Wm=.122;
  s.moveTo(-W,-L+.14);s.quadraticCurveTo(-W,-L,0,-L);s.quadraticCurveTo(W,-L,W,-L+.14);s.quadraticCurveTo(Wm,0,W,L-.14);s.quadraticCurveTo(W,L,0,L);s.quadraticCurveTo(-W,L,-W,L-.14);s.quadraticCurveTo(-Wm,0,-W,-L+.14);
  const g=new THREE.ExtrudeGeometry(s,{depth:.016,bevelEnabled:true,bevelThickness:.004,bevelSize:.004,bevelSegments:1,curveSegments:14});
  g.rotateX(Math.PI/2);g.translate(0,.02,0);
  const p=g.attributes.position;for(let i=0;i<p.count;i++){const z=p.getZ(i),a=Math.abs(z);if(a>.56)p.setY(i,p.getY(i)+(a-.56)*(a-.56)*1.6)}g.computeVertexNormals();
  const c=document.createElement('canvas');c.width=64;c.height=512;const x=c.getContext('2d');
  x.fillStyle='#0c1b2a';x.fillRect(0,0,64,512);x.fillStyle='#ff5d4a';x.fillRect(0,40,64,90);x.fillRect(0,382,64,90);x.fillStyle='#ffcf3a';x.fillRect(0,236,64,40);x.fillStyle='#bfe6ff';for(let k=0;k<6;k++)x.fillRect(8+k*9,140,4,230);
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;
  const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,(p.getX(i)+W)/(2*W),(p.getZ(i)+L)/(2*L));
  const bm=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:t,roughness:.35,metalness:.1}));bm.castShadow=true;board.add(bm);
  for(const z of[-.26,.26]){const bd=new THREE.Group();
    const base=new THREE.Mesh(new THREE.BoxGeometry(.24,.03,.3),mat(0x1b1f24));base.position.y=.05;bd.add(base);
    const hb=new THREE.Mesh(new THREE.BoxGeometry(.025,.24,.19),mat(0x1b1f24));hb.position.set(-.12,.17,0);hb.rotation.z=.22;bd.add(hb);
    for(const sz of[-.07,.07]){const st=new THREE.Mesh(new THREE.BoxGeometry(.03,.04,.24),mat(0xff5d4a));st.position.set(.02,.15+sz*.3,sz);bd.add(st)}
    bd.position.z=z;bd.rotation.y=z<0?-.2:.1;bd.traverse(o=>{if(o.isMesh)o.castShadow=true});board.add(bd)}
}
const rig=new THREE.Group();board.add(rig);
const RM=(c,o={})=>mat(c,Object.assign({envMapIntensity:.35},o));
const M_jk=RM(0xe8361c,{roughness:.6}),M_jk2=RM(0x0f2238,{roughness:.6}),M_pt=RM(0x16243a,{roughness:.75}),M_gl=RM(0x111418,{roughness:.6}),M_hm=RM(0xeef1f4,{roughness:.35}),M_sk=RM(0xc98d68,{roughness:.6}),M_bt=RM(0x1e2126,{roughness:.6}),M_gg=RM(0xff8a1a,{roughness:.08,metalness:.7,envMapIntensity:1});
function latheG(prof,seg=16){const g=new THREE.LatheGeometry(prof.map(([r,y])=>new THREE.Vector2(r,y)),seg);g.translate(0,-.5,0);return g}
function limb(prof,m){const o=new THREE.Mesh(latheG(prof),m);o.castShadow=true;rig.add(o);return o}
function ball(r,m,sx=1,sy=1,sz=1){const o=new THREE.Mesh(new THREE.SphereGeometry(r,14,10),m);o.scale.set(sx,sy,sz);o.castShadow=true;rig.add(o);return o}
const PR={th:[[0,0],[.1,.02],[.105,.3],[.09,.75],[.075,1],[0,1]],sh:[[0,0],[.075,0],[.078,.3],[.07,.7],[.07,1],[0,1]],ua:[[0,0],[.068,.02],[.07,.3],[.06,.8],[.055,1],[0,1]],fa:[[0,0],[.056,0],[.058,.4],[.05,.9],[.05,1],[0,1]]};
const Bd={thF:limb(PR.th,M_pt),thB:limb(PR.th,M_pt),shF:limb(PR.sh,M_pt),shB:limb(PR.sh,M_pt),knF:ball(.08,M_pt),knB:ball(.08,M_pt),
  uaF:limb(PR.ua,M_jk),uaB:limb(PR.ua,M_jk),faF:limb(PR.fa,M_jk),faB:limb(PR.fa,M_jk),elF:ball(.062,M_jk),elB:ball(.062,M_jk),
  hdF:ball(.062,M_gl,1,1.1,1.25),hdB:ball(.062,M_gl,1,1.1,1.25),soF:ball(.09,M_jk),soB:ball(.09,M_jk),neck:limb([[0,0],[.06,0],[.06,1],[0,1]],M_jk2)};
const bootF=new THREE.Mesh(new THREE.BoxGeometry(.13,.16,.3),M_bt),bootB=bootF.clone();for(const b of[bootF,bootB]){b.castShadow=true;rig.add(b)}
const torso=new THREE.Mesh((()=>{const g=latheG([[0,0],[.15,.02],[.165,.15],[.17,.35],[.185,.6],[.19,.8],[.16,.93],[.08,1],[0,1]],20);g.translate(0,.5,0);return g})(),M_jk);torso.castShadow=true;rig.add(torso);
const pelvis=new THREE.Mesh(latheG([[0,0],[.12,0],[.16,.3],[.165,.7],[.15,1],[0,1]],18),M_pt);pelvis.castShadow=true;rig.add(pelvis);
const stripe=new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,20,1,true),M_jk2);rig.add(stripe);
const head=new THREE.Group();rig.add(head);
{const hm=new THREE.Mesh(new THREE.SphereGeometry(.128,20,14),M_hm);hm.scale.set(1.02,1.05,.98);hm.castShadow=true;head.add(hm);
 const face=new THREE.Mesh(new THREE.SphereGeometry(.09,14,10),M_sk);face.position.set(.06,-.06,0);face.scale.set(.8,1,1.05);head.add(face);
 const gg=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.055,22,1,true,-Math.PI*.42,Math.PI*.84),M_gg);gg.position.set(.012,-.005,0);gg.rotation.y=Math.PI/2;head.add(gg);
 const strap=new THREE.Mesh(new THREE.TorusGeometry(.129,.014,6,26),M_gl);strap.rotation.x=Math.PI/2;strap.position.y=-.005;head.add(strap)}
const Y=new V3(0,1,0),T1=new V3(),T2=new V3(),M4=new THREE.Matrix4(),Zx=new V3(),Zy=new V3(),Zz=new V3(),BX=new V3(),BY=new V3(),BZ=new V3(),tmp=new V3();
function setLimb(m,a,b){m.position.copy(a).add(b).multiplyScalar(.5);tmp.copy(b).sub(a);const L=tmp.length();m.scale.set(1,Math.max(.01,L),1);m.quaternion.setFromUnitVectors(Y,tmp.normalize())}
function ik(root,target,l1,l2,pole,mid,end){
  T1.copy(target).sub(root);let d=T1.length();T1.multiplyScalar(1/(d||1));d=clamp(d,.02,l1+l2-.003);
  const a=(l1*l1+d*d-l2*l2)/(2*l1*d),along=l1*a,h=Math.sqrt(Math.max(0,l1*l1-along*along));
  T2.copy(pole).addScaledVector(T1,-pole.dot(T1)).normalize();mid.copy(root).addScaledVector(T1,along).addScaledVector(T2,h);end.copy(root).addScaledVector(T1,d);
}
function basis(yAxis,xHint){Zy.copy(yAxis).normalize();Zx.copy(xHint).addScaledVector(Zy,-xHint.dot(Zy)).normalize();Zz.crossVectors(Zx,Zy);M4.makeBasis(Zx,Zy,Zz)}
const pv={};['H','hf','hb','kf','kb','af','ab','up','sh','sf','sb','ef','eb','wf','wb','tf','tb','fw','pole','end','gp','nk','hc','lk','pf','pb'].forEach(k=>pv[k]=new V3());
// pontos de grab (referencial da prancha: bico = -z, dedos = +x). [x,y,z, mão: 1 = da frente, 0 = de trás]
const GP={nose:[0,.06,-.7,1],tail:[0,.06,.7,0],indy:[.14,.06,.06,0],stale:[-.14,.06,.12,0]};
const TW={nose:[.35,0],tail:[-.35,0],indy:[.18,-.35],stale:[-.2,.4]};
const deckQ=new Qt(),deckT=new Qt(),eul=new THREE.Euler();
const flail=new V3();
function pose(dt){
  const air=P.mode==='air',crash=P.mode==='crash',g=air?physGrab():'',gp=GP[g],eT=crash?0:P.eT;
  const hold=g?(P.grabs[g]||0):0,amt=Math.min(1,hold*3),tw=TW[g];
  eul.set(tw?tw[0]*amt:0,0,tw?tw[1]*amt:0);deckT.setFromEuler(eul);deckQ.slerp(deckT,1-Math.exp(-dt*12));
  let tgt=.22+Math.min(.35,Math.abs(eT)*.45)+P.tuck*.4+(air?.32:0)+(gp?.75:0)+(P.mode==='ride'?P.sink*.6:0);
  if(P.popAnim>0){P.popAnim-=dt;tgt=P.popAnim>.1?.75:-.1}
  if(crash)tgt=-.05;
  P.crv+=((tgt-P.cr)*160-P.crv*17)*dt;P.cr=clamp(P.cr+P.crv*dt,-.15,1.4);
  const AY=.16,c=P.cr,hy=AY+.86*(.97-.42*c);
  pv.H.set(clamp(-eT*.12,-.12,.12)+.02,hy,0);if(gp)pv.H.add(T1.set(gp[0]*.25,0,gp[2]*.1));
  pv.hf.copy(pv.H).add(T1.set(0,-.04,-.1));pv.hb.copy(pv.H).add(T1.set(0,-.04,.1));
  pv.af.set(0,AY,-.26).applyQuaternion(deckQ);pv.ab.set(0,AY,.26).applyQuaternion(deckQ);
  ik(pv.hf,pv.af,.44,.43,pv.pole.set(1,.15,-.35),pv.kf,pv.end);ik(pv.hb,pv.ab,.44,.43,pv.pole.set(1,.15,-.1),pv.kb,pv.end);
  // tronco: de frente pros dedos, ombro da frente aberto pro bico
  const twi=.32+(air?-.1:0);pv.fw.set(Math.cos(twi),0,-Math.sin(twi));
  let lX=-eT*.42+.34*Math.min(c,1),lZ=0;
  if(gp){pv.gp.set(gp[0],gp[1]+.04,gp[2]).applyQuaternion(deckQ);const dx=gp[0]-pv.H.x,dz=gp[2]-pv.H.z,dl=Math.hypot(dx,dz)||1,k=Math.min(1,hold*6+.4);lX+=dx/dl*1.6*k+.5*k;lZ+=dz/dl*1.4*k}
  if(crash){lX=Math.sin(T*7)*.6;lZ=Math.cos(T*5)*.5}
  pv.up.set(lX,1,lZ).normalize();basis(pv.up,pv.fw);BX.copy(Zx);BY.copy(Zy);BZ.copy(Zz);
  torso.position.copy(pv.H);torso.quaternion.setFromRotationMatrix(M4);torso.scale.set(.8,.6,1.08);
  pelvis.position.copy(pv.H).addScaledVector(BY,-.02);pelvis.quaternion.setFromRotationMatrix(M4);pelvis.scale.set(.85,.17,1.1);
  stripe.position.copy(pv.H).addScaledVector(BY,.28);stripe.quaternion.setFromRotationMatrix(M4);stripe.scale.set(.145,.05,.18);
  pv.sh.copy(pv.H).addScaledVector(BY,.5);pv.sf.copy(pv.sh).addScaledVector(BZ,-.19);pv.sb.copy(pv.sh).addScaledVector(BZ,.19);
  // mãos
  if(crash){pv.tf.copy(pv.sf).addScaledVector(BY,Math.sin(T*9)*.5).addScaledVector(BZ,-.5);pv.tb.copy(pv.sb).addScaledVector(BY,Math.cos(T*8)*.5).addScaledVector(BZ,.5)}
  else if(air){pv.tf.copy(pv.sf).addScaledVector(BZ,-.42).addScaledVector(BY,-.02).addScaledVector(BX,.12);pv.tb.copy(pv.sb).addScaledVector(BZ,.42).addScaledVector(BY,-.05).addScaledVector(BX,.05)}
  else{const hs=clamp(-eT,0,1),ts=clamp(eT,0,1);
    pv.tf.copy(pv.sf).addScaledVector(BX,.2+hs*.25-ts*.05).addScaledVector(BY,-.34+hs*.08).addScaledVector(BZ,-.2);
    pv.tb.copy(pv.sb).addScaledVector(BX,.1+hs*.3-ts*.15).addScaledVector(BY,-.4+ts*.1).addScaledVector(BZ,.14+ts*.12)}
  if(gp){if(gp[3]===1)pv.tf.copy(pv.gp);else pv.tb.copy(pv.gp)}
  pv.pf.copy(BY).multiplyScalar(-1).addScaledVector(BX,-.3).addScaledVector(BZ,-.3);pv.pb.copy(BY).multiplyScalar(-1).addScaledVector(BX,-.3).addScaledVector(BZ,.3);
  ik(pv.sf,pv.tf,.3,.29,pv.pf,pv.ef,pv.wf);ik(pv.sb,pv.tb,.3,.29,pv.pb,pv.eb,pv.wb);
  // cabeça olhando pra onde vai (bico, ou rabeta no switch)
  pv.nk.copy(pv.H).addScaledVector(BY,.56);pv.hc.copy(pv.H).addScaledVector(BY,.72);
  pv.lk.set(.35,-.12,P.hOff?1:-1);basis(T2.copy(BY).lerp(Y,.5),pv.lk);
  head.position.copy(pv.hc);head.quaternion.setFromRotationMatrix(M4);
  setLimb(Bd.thF,pv.hf,pv.kf);setLimb(Bd.thB,pv.hb,pv.kb);setLimb(Bd.shF,pv.kf,pv.af);setLimb(Bd.shB,pv.kb,pv.ab);
  Bd.knF.position.copy(pv.kf);Bd.knB.position.copy(pv.kb);
  bootF.position.copy(pv.af).add(T1.set(.01,-.05,0));bootF.quaternion.copy(deckQ);bootB.position.copy(pv.ab).add(T1.set(.01,-.05,0));bootB.quaternion.copy(deckQ);
  setLimb(Bd.uaF,pv.sf,pv.ef);setLimb(Bd.uaB,pv.sb,pv.eb);setLimb(Bd.faF,pv.ef,pv.wf);setLimb(Bd.faB,pv.eb,pv.wb);
  Bd.elF.position.copy(pv.ef);Bd.elB.position.copy(pv.eb);Bd.hdF.position.copy(pv.wf);Bd.hdB.position.copy(pv.wb);Bd.soF.position.copy(pv.sf);Bd.soB.position.copy(pv.sb);
  Bd.hdF.quaternion.setFromRotationMatrix(M4);Bd.hdB.quaternion.copy(Bd.hdF.quaternion);
  setLimb(Bd.neck,pv.nk,T1.copy(pv.hc).addScaledVector(BY,-.08));
  board.children[0].quaternion.copy(deckQ);for(let i=1;i<=2;i++){board.children[i].quaternion.copy(deckQ).multiply(T2Q.setFromAxisAngle(Y,i===1?-.2:.1));board.children[i].position.set(0,0,i===1?-.26:.26).applyQuaternion(deckQ)}
}
const T2Q=new Qt();

/* ======================= partículas (spray de neve) ======================= */
const PMAX=7000,pGeo=new THREE.BufferGeometry(),pPos=new Float32Array(PMAX*3),pSz=new Float32Array(PMAX),pA=new Float32Array(PMAX);
pGeo.setAttribute('position',new THREE.BufferAttribute(pPos,3));pGeo.setAttribute('aS',new THREE.BufferAttribute(pSz,1));pGeo.setAttribute('aA',new THREE.BufferAttribute(pA,1));
const pMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uScale:{value:600}},
  vertexShader:`attribute float aS;attribute float aA;varying float vA;uniform float uScale;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=aS*uScale/max(.1,-mv.z);vA=aA;}`,
  fragmentShader:`varying float vA;void main(){vec2 d=gl_PointCoord-.5;float r=length(d);float a=smoothstep(.5,.1,r)*vA;if(a<.01)discard;gl_FragColor=vec4(vec3(.98,.99,1.),a);
    #include <encodings_fragment>
  }`});
const pts=new THREE.Points(pGeo,pMat);pts.frustumCulled=false;scene.add(pts);
const PART=[];let pHead=0;
for(let i=0;i<PMAX;i++)PART.push({l:0});
function emit(x,y,z,vx,vy,vz,s0,s1,life,a){const p=PART[pHead];pHead=(pHead+1)%PMAX;Object.assign(p,{x,y,z,vx,vy,vz,s0,s1,l:life,m:life,a})}
function updParts(dt){let n=0;for(let i=0;i<PMAX;i++){const p=PART[i];if(p.l<=0){pA[i]=0;continue}
  p.l-=dt;p.vy-=4.5*dt;const dr=Math.exp(-dt*2.2);p.vx*=dr;p.vy*=dr;p.vz*=dr;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;
  const k=1-p.l/p.m;pPos[i*3]=p.x;pPos[i*3+1]=p.y;pPos[i*3+2]=p.z;pSz[i]=mix(p.s0,p.s1,k);pA[i]=p.a*(1-k)*(1-k);n++}
  pGeo.attributes.position.needsUpdate=pGeo.attributes.aS.needsUpdate=pGeo.attributes.aA.needsUpdate=true}
function puff(x,y,z,n,pw,sz=1){for(let i=0;i<n;i++){const a=rnd()*6.283,s=pw*(.3+rnd());emit(x+(rnd()-.5)*.8,y+.1,z+(rnd()-.5)*.8,Math.cos(a)*s,pw*(.4+rnd()*.9),Math.sin(a)*s,.12*sz,(.5+rnd()*.8)*sz,.6+rnd()*.8,.8)}}

/* ======================= som (vento, borda raspando) ======================= */
let AC=null,muted=false;const SND={};
function initAudio(){if(AC)return;try{AC=new(window.AudioContext||window.webkitAudioContext)();
  const len=AC.sampleRate*2,buf=AC.createBuffer(1,len,AC.sampleRate),d=buf.getChannelData(0);let b=0;for(let i=0;i<len;i++){const w=Math.random()*2-1;b=b*.97+w*.03;d[i]=w*.5+b*2}
  const mk=(type,f,q)=>{const s=AC.createBufferSource();s.buffer=buf;s.loop=true;const fl=AC.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const g=AC.createGain();g.gain.value=0;s.connect(fl).connect(g).connect(AC.destination);s.start(0,Math.random()*2);return g};
  SND.wind=mk('lowpass',500,.5);SND.carve=mk('bandpass',3200,1.2);SND.skid=mk('bandpass',900,.9);
 }catch(e){AC=null}}
function thump(v){if(!AC||muted)return;const o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(90,AC.currentTime);o.frequency.exponentialRampToValueAtTime(40,AC.currentTime+.2);g.gain.setValueAtTime(Math.min(.5,v*.05),AC.currentTime);g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+.25);o.connect(g).connect(AC.destination);o.start();o.stop(AC.currentTime+.3)}
function sound(){if(!AC)return;const sp=P.v.length(),on=!muted&&P.mode!=='crash'?1:0,t_=AC.currentTime;
  SND.wind.gain.setTargetAtTime(on*Math.min(.35,sp*sp*.0007)+(P.mode==='crash'?0:.02),t_,.1);
  SND.carve.gain.setTargetAtTime(on*(P.mode==='ride'?Math.min(.22,Math.abs(P.eT)*sp*.02)*(1-P.sinkN):0),t_,.05);
  SND.skid.gain.setTargetAtTime(on*(P.mode==='ride'?Math.min(.4,P.skid*.07):0),t_,.05)}
addEventListener('pointerdown',initAudio);addEventListener('keydown',initAudio);

/* ======================= física ======================= */
const G=9.81,H=1/240;
let T=0;
const P={p:new V3(),v:new V3(),mode:'ride',psi:0,e:0,eT:0,hOff:0,contactT:0,n:new V3(0,1,0),sink:.03,sinkN:0,skid:0,tuck:0,catchT:0,
  qBoard:new Qt(),qBase:new Qt(),lead0:new V3(),S:0,R:0,y0:0,t0:0,grabs:{},sw0:0,popT:-9,popped:false,popAnim:0,cr:.3,crv:0,
  crashT:0,crashW:new V3(),qCrash:new Qt(),airMax:0,landT:-9,stuckT:0,runT:0,runOn:true,powderD:0};
const IN={yaw:0,edge:0,pitch:0,grab:'',tuck:0,spin:0,flip:0};
const nTmp=new V3(),aV=new V3(),rV=new V3(),dV=new V3(),upV=new V3(),toeV=new V3(),noseV=new V3();
function normalAt(x,z,out){const e=.3;return out.set(Hfull(x-e,z)-Hfull(x+e,z),2*e,Hfull(x,z-e)-Hfull(x,z+e)).normalize()}
const fallPsi=s=>Math.atan(cenD(s))*R2D;
const dirOf=(psi,out)=>out.set(Math.sin(psi*D2R),0,-Math.cos(psi*D2R));
function sinkEq(x,z,sp){const D=depthAt(x,z);if(D<.06)return D*(.7+.3*Math.min(1,Math.abs(P.e)/.5));
  const lean=clamp(IN.pitch/.35,0,1);return D*clamp(1-(sp/8.5)**2*.8,.14,1)*(1-.35*lean)}
function support(x,z,sp){const b=Hfull(x,z),o=offAt(x,z);return b+Math.min(o,-sinkEq(x,z,sp))}
function boardFrame(lead,n,eT,hOff,out){
  noseV.copy(lead);if(hOff)noseV.negate();upV.copy(n);toeV.crossVectors(noseV,upV).normalize();
  const c=Math.cos(eT),s=Math.sin(eT);const ux=upV.x*c+toeV.x*s,uy=upV.y*c+toeV.y*s,uz=upV.z*c+toeV.z*s;
  toeV.set(toeV.x*c-upV.x*s,toeV.y*c-upV.y*s,toeV.z*c-upV.z*s);upV.set(ux,uy,uz);
  M4.makeBasis(toeV,upV,T1.copy(noseV).negate());return out.setFromRotationMatrix(M4)}
function crash(msg){
  if(P.mode==='crash')return;if(window.__dbg)console.log('crash',msg,(-P.p.z).toFixed(0),(P.p.x-cen(-P.p.z)).toFixed(1),(P.v.length()*3.6).toFixed(0));
  P.mode='crash';P.crashT=T;P.crashW.set((rnd()-.5)*9,(rnd()-.5)*6,(rnd()-.5)*9);P.qCrash.copy(P.qBoard);
  combo=0;comboT=0;popUp(msg,'',true);fx('crash');thump(10);
  puff(P.p.x,P.p.y,P.p.z,70,3.5,1.6);
}
function respawn(where){
  let s;if(where==='top')s=-40;else if(where==='park')s=878;else if(where==='mid')s=S_MID+5;else s=-P.p.z;
  const here=where==='here';const x=here?P.p.x:cen(s)+(where==='park'?-9:0),z=-s;
  P.p.set(x,support(x,z,0),z);P.v.set(0,0,0);P.mode='ride';P.psi=fallPsi(s);P.hOff=0;P.e=0;P.eT=0;P.contactT=T;P.sink=.03;
  if(here){const t=treeHit(x,z);if(t)P.p.x+=1}
  if(!here){P.runT=0;P.runOn=true;runScore=0}
  sendSw();movePatch(P.p.x,P.p.z,false);camInit=false;
}
function doPop(){
  if(P.mode==='ride'&&T-P.contactT<.1){P.v.addScaledVector(P.n,2.8);P.v.y+=.4;P.popT=T;P.popAnim=.2;thump(2)}
  else if(P.mode==='air'&&T-P.t0<.2&&!P.popped){P.v.y+=1.8;P.popped=true;P.popAnim=.15}
  else P.popT=T;
}
function takeoff(){
  P.mode='air';P.t0=T;P.S=0;P.R=0;P.spinDir=0;P.flipDir=0;P.y0=IN.yaw;P.e0=clamp(IN.edge,-.5,.5);P.grabs={};P.sw0=P.hOff;P.popped=T-P.popT<.2;P.airMax=P.p.y;
  dirOf(P.psi,P.lead0);boardFrame(P.lead0,Y,0,P.hOff,P.qBase);fx('air');
}
const qS=new Qt(),qR=new Qt(),leadA=new V3();
function airOrient(){qS.setFromAxisAngle(Y,-P.S*D2R);leadA.copy(P.lead0).applyQuaternion(qS);qR.setFromAxisAngle(leadA,P.R*D2R);
  P.qBoard.copy(qR).multiply(qS).multiply(P.qBase)}
function physGrab(){const z=IN.grab;if(!z)return'';const sw=!!P.sw0;return({T:sw?'tail':'nose',B:sw?'nose':'tail',R:sw?'stale':'indy',L:sw?'indy':'stale'})[z]||''}
function land(){
  const n=P.n,v=P.v;noseV.set(0,0,-1).applyQuaternion(P.qBoard);upV.set(0,1,0).applyQuaternion(P.qBoard);
  const tilt=Math.acos(clamp(upV.dot(n),-1,1))*R2D;
  dV.copy(v).addScaledVector(n,-v.dot(n));const vt=dV.length();
  T1.copy(noseV).addScaledVector(n,-noseV.dot(n)).normalize();
  const d=vt>1?Math.acos(clamp(T1.dot(dV.normalize()),-1,1))*R2D:0;const impact=-v.dot(n);
  const flips=Math.abs(P.R)>150;if(window.__dbg)console.log('land',tilt.toFixed(0),d.toFixed(0),impact.toFixed(1),P.R.toFixed(0),P.S.toFixed(0),(T-P.t0).toFixed(2),(-P.p.z).toFixed(0));
  if(tilt>66)return crash(flips?'Faltou girar o flip':'Pousou torto'),false;
  if(d>58&&d<122)return crash('Pousou atravessado'),false;
  if(impact>15.5)return crash('Pancada no flat!'),false;
  P.perfect=tilt<20&&(d<14||d>166)&&impact<8;shake=Math.min(.5,impact*.035);
  P.hOff=d<90?0:180;const lead=d<90?T1:T1.negate();P.psi=Math.atan2(lead.x,-lead.z)*R2D;
  P.mode='ride';P.e=0;P.landT=T;P.crv-=impact*.35;thump(impact);
  puff(P.p.x,P.p.y,P.p.z,Math.min(60,10+impact*4),1.2+impact*.15,1);
  scoreAir(impact);sendSw();fx('land');return true;
}
function rideForces(h){
  const p=P.p,v=P.v,n=normalAt(p.x,p.z,P.n),s=-p.z;
  const sp=v.length();
  // direção da prancha: apontar o celular relativo à linha da pista
  const tgt=fallPsi(s)+IN.yaw,deep=P.sinkN;
  const maxR=(380-200*deep)*h;P.psi+=clamp(norm180(tgt-P.psi)*14*h,-maxR,maxR);
  P.e+=(IN.edge-P.e)*Math.min(1,h*14);P.eT=P.hOff?-P.e:P.e;
  dirOf(P.psi,dV);aV.copy(dV).addScaledVector(n,-dV.dot(n)).normalize();rV.crossVectors(aV,n);
  const grounded=T-P.contactT<.03;if(!grounded){P.skid=0;return}
  const va=v.dot(aV),vr=v.dot(rV),N=G*n.y,ae=Math.abs(P.e),powder=sm(.08,.25,depthAt(p.x,p.z));
  const muL=mix(.1,.5,powder)+mix(1.35,.8,powder)*sm(.05,.35,ae);
  const dvr=-Math.sign(vr)*Math.min(Math.abs(vr),muL*N*h);v.addScaledVector(rV,dvr);
  P.skid=Math.abs(vr)*sm(1,3,sp);
  // pegou a borda: escorregando de lado pro lado da borda que está enterrada
  if(Math.abs(vr)>3.6&&ae>.22&&Math.sign(P.e)===Math.sign(vr)){P.catchT+=h;if(P.catchT>.1){crash('Pegou a borda!');return}}else P.catchT=0;
  const muK=.045+.03*sm(.3,.7,ae)*Math.min(1,Math.abs(vr));
  let dva=-Math.sign(va)*Math.min(Math.abs(va),muK*N*h)-1.45*P.sink*va*h*powder;
  v.addScaledVector(aV,dva);
  // neve fofa: enterrar o bico derruba
  if(P.sink>.2&&IN.pitch<-.3&&sp>7){crash('Afundou o bico!');return}
}
function airControl(h){
  const ph_=ph.on&&!DEMO;
  let rate=0,dy=ph_||DEMO?norm180(IN.yaw-P.y0):IN.spin*60;
  if(Math.abs(dy)>12){rate=Math.sign(dy)*Math.min(1,(Math.abs(dy)-12)/40)*800;P.spinDir=Math.sign(rate)}
  else{const m=Math.abs(P.S)%180,tg=m>55&&P.spinDir===Math.sign(P.S)?Math.sign(P.S)*Math.ceil(Math.abs(P.S)/180)*180:Math.round(P.S/180)*180;rate=clamp((tg-P.S)*12,-760,760)}
  P.S+=rate*h;
  // flip: inclinar forte (além da borda que você já tinha na decolagem)
  const ex=ph_||DEMO?IN.edge:IN.flip,thr=ph_||DEMO?(Math.sign(ex)===Math.sign(P.e0)?Math.max(.45,Math.abs(P.e0)+.3):.45):.5;let fr=0;
  if(Math.abs(ex)>thr){fr=Math.sign(ex)*Math.min(1,(Math.abs(ex)-thr)/.28)*700;P.flipDir=Math.sign(fr)}
  else{const m=Math.abs(P.R)%360,tg=m>100&&P.flipDir===Math.sign(P.R)?Math.sign(P.R)*Math.ceil(Math.abs(P.R)/360)*360:Math.round(P.R/360)*360;fr=clamp((tg-P.R)*12,-900,900)}
  P.R+=fr*h;
  const g=physGrab();if(g)P.grabs[g]=(P.grabs[g]||0)+h;
  airOrient();
}
function physStep(h){
  T+=h;const p=P.p,v=P.v;
  if(P.mode==='crash'){
    v.y-=G*h;p.addScaledVector(v,h);const b=Hfull(p.x,p.z)+Math.min(offAt(p.x,p.z),0)-.1;
    if(p.y<b){p.y=b;if(v.y<0)v.y=0;v.x*=1-3*h;v.z*=1-3*h;P.crashW.multiplyScalar(1-2.5*h)}
    T1.copy(P.crashW).multiplyScalar(h);qR.setFromEuler(eul.set(T1.x,T1.y,T1.z));P.qCrash.premultiply(qR);P.qBoard.copy(P.qCrash);
    if(T-P.crashT>2.4)respawn('here');return;
  }
  v.y-=G*h;
  const sp=v.length();v.multiplyScalar(1-.0052*(1-.35*P.tuck)*sp*h);
  if(P.mode==='ride')rideForces(h);else airControl(h);
  if(P.mode==='crash')return;
  p.addScaledVector(v,h);
  const sup=support(p.x,p.z,sp);
  if(p.y<=sup){
    normalAt(p.x,p.z,P.n);
    if(P.mode==='air'){if(!land())return}
    p.y=sup;const vn=v.dot(P.n);if(vn<0)v.addScaledVector(P.n,-vn);P.contactT=T;
  }else if(P.mode==='ride'&&T-P.contactT>.08&&p.y-sup>.15)takeoff();
  if(P.mode==='air')P.airMax=Math.max(P.airMax,p.y);
  P.sink+=(sinkEq(p.x,p.z,sp)-P.sink)*Math.min(1,h*8);P.sinkN=clamp(P.sink/.4,0,1);
  if(P.mode!=='crash'&&treeHit(p.x,p.z)){v.multiplyScalar(.2);crash('Árvore!')}
}

/* ======================= manobras e pontos ======================= */
let score=0,best=+(localStorage.getItem('snowcastor-best')||0),combo=0,comboT=0,runScore=0,trickT=0,capT=0;
const GN={nose:'Nose grab',tail:'Tail grab',indy:'Indy',stale:'Stalefish'};
function popUp(name,pts,bad){const el=$('trick');$('tName').textContent=name;$('tPts').textContent=pts;el.classList.remove('on');void el.offsetWidth;el.classList.add('on');el.classList.toggle('bad',!!bad);el.classList.toggle('perf',/PERFEITO/.test(pts));trickT=1.8}
function cap(s){$('cap').textContent=s;$('cap').classList.add('on');capT=2}
function trickParts(live){
  const deg=Math.round(Math.abs(P.S)/180)*180,fl=Math.round(Math.abs(P.R)/360),sw=!!P.sw0,nm=[];let pts=0;
  if(deg>=180){const fs=sw?P.S>0:P.S<0;nm.push(sw?(fs?'Cab':'Switch Backside'):(fs?'Frontside':'Backside'),String(deg));pts+=[0,100,260,480,760,1100,1500,2000][Math.min(7,deg/180)]}
  else if(sw&&!live)nm.push('Switch');
  if(fl){const wild=sw?P.R>0:P.R<0;nm.push((wild?'Wildcat':'Tamedog')+(fl>1?' ×'+fl:''));pts+=700*fl}
  let bg='',bh=0;for(const k in P.grabs)if(P.grabs[k]>bh){bh=P.grabs[k];bg=k}
  if(bg&&bh>.18){nm.push(GN[bg]);pts+=120+Math.round(220*Math.min(bh,1.5))}
  return{nm,pts,sw}
}
function scoreAir(impact){
  const at=T-P.t0,ht=P.airMax-P.p.y,{nm,pts:p0,sw}=trickParts(false);let pts=p0;
  if(!nm.length||(nm.length===1&&nm[0]==='Switch')){if(at<.55)return;nm.unshift('Air')}
  pts+=Math.round(at*90+Math.max(0,ht)*25);if(sw)pts=Math.round(pts*1.2);
  if(impact>12)pts=Math.round(pts*.75);if(P.perfect)pts=Math.round(pts*1.3);
  award(nm.join(" "),pts,impact>12?'pouso pesado':P.perfect?'POUSO PERFEITO':'');
}
function award(name,pts,note){combo++;comboT=6;const m=Math.min(combo,5);score+=pts*m;runScore+=pts*m;popUp(name,'+'+pts+(m>1?'  ×'+m:'')+(note?' · '+note:''));
  if(score>best){best=score;try{localStorage.setItem('snowcastor-best',best)}catch(e){}}}
let carveAcc=0,carveSide=0,powderAcc=0;
function flowBonus(dt){
  if(P.mode!=='ride'){return}
  const sp=P.v.length();
  if(Math.abs(P.e)>.35&&P.skid<1.2&&sp>9){const sd=Math.sign(P.e);if(sd!==carveSide){if(carveAcc>1.2)award('Carve',Math.round(carveAcc*60));carveAcc=0;carveSide=sd}carveAcc+=dt}
  if(P.sinkN>.3&&sp>6){powderAcc+=sp*dt;if(powderAcc>80){award('Powder 80 m',250);powderAcc=0}}
}

/* ======================= entrada: teclado, celular, piloto automático ======================= */
const K={};let paused=false;
addEventListener('keydown',e=>{
  if(e.code==='Escape'){togglePause();return}
  if(paused)return;
  if(e.code==='Space'&&!K.Space&&!DEMO){doPop();e.preventDefault()}
  if(e.code==='KeyR')respawn('here');
  if(e.code==='KeyM'){muted=!muted;$('pMute').textContent='Som: '+(muted?'desligado':'ligado')}
  K[e.code]=true;
});
addEventListener('keyup',e=>{K[e.code]=false});
const ph={on:false,seen:false,q:new Qt(),last:-9,g:'',p:null};
const kb={yaw:0,side:1};
const eulP=new THREE.Euler();
function velPsi(){return Math.atan2(P.v.x,-P.v.z)*R2D}
function gatherInput(dt){
  IN.grab='';IN.spin=0;IN.flip=0;IN.tuck=0;
  if(DEMO){aiStep(dt);return}
  if(ph.on&&performance.now()/1000-ph.last<.6){
    eulP.setFromQuaternion(ph.q,'YZX');IN.yaw=norm180(-eulP.y*R2D);IN.edge=clamp(-eulP.z,-1.1,1.1);IN.pitch=clamp(eulP.x,-.8,.8);IN.grab=ph.g;
    if(P.mode==='ride')IN.yaw=clamp(IN.yaw,-100,100);return}
  const kr=(K.ArrowRight||K.KeyD?1:0)-(K.ArrowLeft||K.KeyA?1:0);
  IN.pitch=0;IN.tuck=K.ArrowUp?1:0;
  if(P.mode==='air'){IN.spin=kr;IN.flip=(K.KeyW?1:0)-(K.KeyS?1:0);['Digit1','Digit2','Digit3','Digit4'].forEach((k,i)=>{if(K[k])IN.grab='RLTB'[i]});return}
  if(kr){kb.side=kr;kb.yaw=clamp(kb.yaw+kr*95*dt,-80,80)}
  else if(K.ArrowDown){kb.yaw+=clamp(kb.side*82-kb.yaw,-260*dt,260*dt)}
  else kb.yaw-=Math.sign(kb.yaw)*Math.min(Math.abs(kb.yaw),75*dt);
  IN.yaw=kb.yaw;
  const sp=P.v.length(),lead=fallPsi(-P.p.z)+kb.yaw;
  IN.edge=sp>1.5?clamp(norm180(lead-velPsi())/22,-1,1)*(K.ArrowDown?.45:.55):0;
}
/* ---- piloto automático ---- */
const ai={plan:0,popped:null,k:null};
const PLANS={S:[{spin:180,grab:'T'},{grab:'R'},{spin:360,grab:'R'}],M:[{spin:360,grab:'R'},{spin:540,grab:'L'},{spin:180,grab:'B'}],L:[{flip:1,grab:'R'},{spin:540,grab:'R'},{spin:720,grab:'L'}]};
function aiStep(dt){
  IN.pitch=.1;IN.grab='';
  if(P.mode==='crash')return;
  const s=-P.p.z,sp=P.v.length(),fp=fallPsi(s);
  if(P.mode==='air'){
    const PL_=PLANS[ai.kt||'S'],pl=ai.k?PL_[ai.plan%PL_.length]:{grab:'R'},at=T-P.t0;
    IN.yaw=P.y0;IN.edge=0;
    if(pl.spin&&Math.abs(P.S)<pl.spin-75&&at>.12)IN.yaw=P.y0+(pl.spin>0?-1:1)*(ai.plan%2?-65:65);
    if(pl.flip&&Math.abs(P.R)<290&&at>.12)IN.edge=-.98;
    if(pl.grab&&at>.18&&P.v.y>-6.5)IN.grab=pl.grab;
    ai.wasAir=true;return}
  if(ai.wasAir){ai.wasAir=false;if(T-P.t0>.5)ai.plan++}
  let k=null;for(const kk of KICK){if(kk.alt||Math.abs(kk.s0-s)>90)continue;const[ls,uk]=kLoc(kk,P.p.x,P.p.z);if(ls>-70&&ls<kk.L+6&&Math.abs(uk)<25){k=kk;break}}
  ai.k=k;if(k)ai.kt=k.t;
  const look=Math.max(7,sp*.9);let tx,tz,vT;
  if(k){const[ls]=kLoc(k,P.p.x,P.p.z);[tx,tz]=kWorld(k,ls+look,0);vT=k.v}
  else{const ts=s+look;tx=cen(ts)+7*Math.sin(s/24);tz=-ts;vT=s>2650?6:17}
  const pd=Math.atan2(tx-P.p.x,-(tz-P.p.z))*R2D,pvel=sp>1?velPsi():fp;
  let lead,edge;
  if(sp>vT+1.2)ai.brk=true;else if(sp<vT-1.5)ai.brk=false;
  if(ai.brk){const sd=Math.sign(norm180(pd-pvel))||1;lead=pvel+sd*44;edge=sd*.32}
  else{lead=pvel+clamp(norm180(pd-pvel),-35,35);edge=clamp(norm180(lead-pvel)/20,-1,1)*.6}
  if(k&&k.s0+k.L-s<16){lead=pd;edge=clamp(norm180(pd-pvel)/20,-1,1)*.3}
  IN.yaw=norm180(lead-fp);IN.edge=edge;
  if(k){const dl=k.L-kLoc(k,P.p.x,P.p.z)[0];if(dl<.35&&dl>-.2&&ai.popped!==k){doPop();ai.popped=k}}
}

/* ======================= conexão com o celular (PeerJS) ======================= */
const PREFIX='snowc-cel-';let code='',peer=null,conn=null;
const mkCode=()=>Array.from({length:5},()=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.random()*32|0]).join('');
const setConn=s=>{$('conn').textContent=s};
function warn(m){const w=$('warn');w.hidden=false;w.textContent=m}
function showLobby(on){$('lobby').classList.toggle('off',!on)}
function togglePause(on){paused=on===undefined?!paused:on;$('pause').classList.toggle('off',!paused);fx(paused?'pause':'resume')}
$('kbd').onclick=()=>{showLobby(false);initAudio()};$('openLobby').onclick=()=>showLobby(true);
$('demoBtn').onclick=()=>{location.search='?demo'};
$('pauseBtn').onclick=()=>togglePause(true);$('pResume').onclick=()=>togglePause(false);
$('pPhone').onclick=()=>{togglePause(false);showLobby(true)};
$('pMute').onclick=()=>{muted=!muted;$('pMute').textContent='Som: '+(muted?'desligado':'ligado')};
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{respawn(b.dataset.go);togglePause(false);$('end').classList.add('off')});
function startPeer(){
  if(typeof Peer==='undefined'){setConn('Só teclado');warn('A biblioteca de conexão não carregou (sem internet?). Dá pra jogar no teclado.');return}
  code=mkCode();$('codeBig').textContent=code;
  const url=new URL('controller.html#'+code,location.href).href;$('url').textContent=url;
  try{const q=qrcode(0,'M');q.addData(url);q.make();$('qr').innerHTML=q.createSvgTag({cellSize:6,margin:0})}catch(e){$('qr').textContent='QR indisponível'}
  peer=new Peer(PREFIX+code);
  peer.on('open',()=>setConn('Aguardando celular · '+code));
  peer.on('connection',c=>{if(conn)try{conn.close()}catch(e){}conn=c;ph.seen=false;ph.p=null;
    c.on('open',()=>{ph.on=true;setConn('Celular conectado')});c.on('data',onData);
    c.on('close',()=>{if(conn===c){conn=null;ph.on=false;setConn('Celular saiu · '+code);showLobby(true)}})});
  peer.on('disconnected',()=>{try{peer.reconnect()}catch(e){}});
  peer.on('error',e=>{if(e.type==='unavailable-id'){peer.destroy();startPeer()}else setConn('Erro: '+e.type)});
}
function onData(d){
  if(!d||typeof d!=='object')return;
  if(d.t==='hello'){showLobby(false);sendSw();return}
  if(d.t==='pause'){togglePause();return}
  if(d.t!=='in'||!Array.isArray(d.q)||d.q.length!==4)return;
  if(!ph.seen){ph.seen=true;ph.on=true;showLobby(false);setConn('Celular conectado')}
  ph.last=performance.now()/1000;ph.q.set(+d.q[0],+d.q[1],+d.q[2],+d.q[3]).normalize();ph.g='TBLR'.includes(d.g)&&d.g?d.g:'';
  const p=+d.p||0;if(ph.p!==null&&p>ph.p)doPop();ph.p=p;
}
function fx(k){if(conn&&conn.open)try{conn.send({t:'fx',k})}catch(e){}}
function sendSw(){if(conn&&conn.open)try{conn.send({t:'sw',v:!!P.hOff})}catch(e){}}
if(DEMO||CAPM){showLobby(false);$('status').style.display='none'}
else{
  if(location.protocol==='file:'||/^(localhost|127\.|0\.0\.0\.0)/.test(location.hostname))warn('Aberto via localhost/arquivo: o celular não alcança esse endereço. Use o link https:// do GitHub Pages.');
  else if(location.protocol!=='https:')warn('Sem HTTPS o celular bloqueia os sensores. Use um endereço https://');
  startPeer();
}

/* ======================= câmera, HUD, loop ======================= */
const camPos=new V3(),camLook=new V3(),camDir=new V3(0,0,-1);let camInit=false,shake=0;
function camera(dt){
  const p=P.p,s=-p.z,sp=P.v.length();
  dirOf(fallPsi(s),T1);T2.set(P.v.x,0,P.v.z);
  if(sp>2&&P.mode!=='crash')T1.multiplyScalar(.5).addScaledVector(T2.normalize(),.5);T1.normalize();
  camDir.lerp(T1,1-Math.exp(-dt*2.2)).normalize();
  const fo=sm(pW(s)+2,pW(s)+12,Math.abs(p.x-cen(s)));const air_=P.mode==='air'?1:0;const dist=6.6+Math.min(3,sp*.08)-2*fo+1.4*air_,ht=2.7+Math.min(1.5,sp*.04)+1.2*fo;
  T2.copy(p).addScaledVector(camDir,-dist);T2.y=p.y+ht;
  const gy=Hfull(T2.x,T2.z)+1.3;if(T2.y<gy)T2.y=gy;
  if(!camInit){camPos.copy(T2);camLook.copy(p);camInit=true}
  camPos.x+=(T2.x-camPos.x)*(1-Math.exp(-dt*6));camPos.z+=(T2.z-camPos.z)*(1-Math.exp(-dt*6));camPos.y+=(T2.y-camPos.y)*(1-Math.exp(-dt*(P.mode==='air'?2.5:6)));
  T1.copy(p).addScaledVector(camDir,5);T1.y=p.y+.6;camLook.lerp(T1,1-Math.exp(-dt*8));
  cam.position.copy(camPos);if(shake>.005){cam.position.x+=(rnd()-.5)*shake;cam.position.y+=(rnd()-.5)*shake;shake*=Math.exp(-dt*9)}cam.lookAt(camLook);
  const fov=60+Math.min(12,Math.max(0,sp-12)*.5);if(Math.abs(cam.fov-fov)>.05){cam.fov+=(fov-cam.fov)*.05;cam.updateProjectionMatrix()}
  U.rider.value.set(p.x,p.y+1,p.z);
  sunL.position.copy(p).addScaledVector(sunDir,120);sunL.target.position.copy(p);
}
let zoneI=-1,zoneT=0;
function hud(dt){
  $('score').textContent=score.toLocaleString('pt-BR');$('sub').textContent='Recorde '+best.toLocaleString('pt-BR')+(combo>1?'  ·  combo ×'+Math.min(combo,5):'');
  $('spd').textContent=Math.round(P.v.length()*3.6);$('alt').textContent=Math.round(P.p.y);
  const m=Math.floor(P.runT/60),ss=Math.floor(P.runT%60);$('tm').textContent=m+':'+String(ss).padStart(2,'0');
  if(trickT>0){trickT-=dt;if(trickT<=0)$('trick').classList.remove('on')}
  if(capT>0){capT-=dt;if(capT<=0)$('cap').classList.remove('on')}
  if(comboT>0){comboT-=dt;if(comboT<=0)combo=0}
  $('live').textContent=P.mode==='air'?trickParts(true).nm.join(' '):'';
  const s=-P.p.z;let zi=-1;for(let i=0;i<ZONES.length;i++)if(s>=ZONES[i][0])zi=i;
  if(zi!==zoneI){zoneI=zi;if(zi>=0){$('zName').textContent=ZONES[zi][1];$('zSub').textContent=ZONES[zi][2];$('zone').classList.add('on');zoneT=3}}
  if(zoneT>0){zoneT-=dt;if(zoneT<=0)$('zone').classList.remove('on')}
}
function effects(dt){
  const p=P.p,sp=P.v.length();
  if(P.mode==='ride'&&T-P.contactT<.05){
    dirOf(P.psi,dV);noseV.copy(dV);if(P.hOff)noseV.negate();
    // marca na neve: prancha afunda até onde ela está apoiada
    const tgt=p.y-Hfull(p.x,p.z),hw=mix(.14,.08,sm(.25,.6,Math.abs(P.e)))+P.sink*.25;const off=P.hOff?-P.e:P.e;
    const sx=-noseV.z,sz=noseV.x;   // lado dos dedos (x local) no plano
    const sh=clamp(off,-.6,.6)*.06;
    stamp(p.x+sx*sh,p.z+sz*sh,noseV.x,noseV.z,.72,hw,Math.min(-.012,tgt-.005),P.sink>.08?P.sink*.35:0);
    // spray: derrapagem, borda e neve fofa
    rV.crossVectors(dV,Y);const vr=P.v.dot(rV),side=Math.sign(vr)||1;
    const nSk=Math.min(14,P.skid*2.2*(1+P.sinkN)),nCv=Math.abs(P.e)>.3&&sp>8?2:0,nPw=P.sinkN>.18&&sp>3?Math.min(22,sp*1.1*P.sinkN):0;
    for(let i=0;i<nSk+nCv;i++){const a=(rnd()-.5)*1.4;emit(p.x+rV.x*side*.15+dV.x*a,p.y+.05,p.z+rV.z*side*.15+dV.z*a,P.v.x*.5+rV.x*side*(1.5+P.skid*.6)*(.6+rnd()),1+rnd()*2.2+P.skid*.3,P.v.z*.5+rV.z*side*(1.5+P.skid*.6)*(.6+rnd()),.06,.35+rnd()*.4,.5+rnd()*.6,.85)}
    for(let i=0;i<nPw;i++){const a=(rnd()-.5)*1.6,sd=rnd()<.5?-1:1;emit(p.x+dV.x*a+rV.x*sd*.2,p.y+.1,p.z+dV.z*a+rV.z*sd*.2,P.v.x*.3+rV.x*sd*(1+rnd()*2.5)*(1+Math.abs(P.e)),1.5+rnd()*3.5+Math.abs(P.e)*2,P.v.z*.3+rV.z*sd*(1+rnd()*2.5)*(1+Math.abs(P.e)),.2,1.2+rnd()*1.2,1.1+rnd(),.55)}
  }
  if(P.mode==='crash'&&T-P.crashT<1.6){noseV.set(0,0,-1).applyQuaternion(P.qBoard);stamp(p.x,p.z,noseV.x,noseV.z,.85,.42,-Math.min(.5,depthAt(p.x,p.z))*.75-.04,.12);
    if(P.v.length()>2)for(let i=0;i<4;i++)emit(p.x,p.y+.2,p.z,(rnd()-.5)*3,1+rnd()*2,(rnd()-.5)*3,.2,.9,1,.6)}
}
function updRider(){
  if(P.mode==='ride')boardFrame(dirOf(P.psi,dV),P.n,P.eT,P.hOff,P.qBoard);
  board.position.copy(P.p);board.quaternion.slerp(P.qBoard,P.mode==='air'?.75:.5);
}
const STEP=H;let acc=0,last=performance.now(),fps=60,qual=1;
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();pMat.uniforms.uScale.value=h*.9}
addEventListener('resize',resize);resize();
function frame(dt){
  if(!paused&&($('lobby').classList.contains('off')||DEMO||CAPM)){
    gatherInput(dt);
    acc+=Math.min(dt,.1);while(acc>=STEP){physStep(STEP);acc-=STEP}
    if(P.runOn&&P.mode!=='crash')P.runT+=dt;
    flowBonus(dt);effects(dt);updParts(dt);updLifts(dt);
    const s=-P.p.z;
    if(s>2650&&P.v.length()<2.5&&P.runOn&&P.mode==='ride'){P.runOn=false;$('endTxt').innerHTML='Descida em <b>'+$('tm').textContent+'</b> · <b>'+runScore.toLocaleString('pt-BR')+'</b> pontos';if(DEMO)setTimeout(()=>respawn('park'),2500);else $('end').classList.remove('off')}
    if(P.mode==='ride'&&P.v.length()<.4&&s<2650){P.stuckT+=dt;if(P.stuckT>5){cap('Parado? Aponte morro abaixo · R levanta');P.stuckT=0}}else P.stuckT=0;
  }
  updRider();pose(dt);movePatch(P.p.x,P.p.z,false);
  if(pDirty){hTex.needsUpdate=true;pDirty=false}
  camera(dt);hud(dt);sound();
  if(!window.__noRender)renderer.render(scene,cam);
}
function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;fps=fps*.95+(1/Math.max(dt,1e-3))*.05;
  if(fps<40&&qual>.6){qual-=.1;renderer.setPixelRatio(Math.min(1.75,devicePixelRatio||1)*qual);resize();fps=55}
  frame(dt);requestAnimationFrame(loop)}
respawn(DEMO?'park':'top');
$('load').classList.add('off');
if(!DEMO)setTimeout(()=>cap('Aponte morro abaixo e incline pra fazer curva'),800);
window.__snow={crash,K,P,IN,T:()=>T,frame,respawn,KICK,cen,Hfull,prof,S_MID,ai,scene,cam,renderer};
if(CAPM){window.__step=(n,dt=1/60)=>{for(let i=0;i<n;i++)frame(dt)}}
else requestAnimationFrame(loop);
}
