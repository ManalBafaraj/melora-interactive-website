// Standalone, dependency-free motion engine. WebGL draws the silk as a deforming surface.
const VS = `
attribute vec2 aUV;
uniform float uAspect, uTime, uPointer, uScroll;
varying vec2 vUV;
float sq(float a){return a*a;}
vec3 silk(vec2 uv) {
  float s=uv.x, q=uv.y-.5;
  float x=uAspect*(-.10+1.24*s);
  float y=1.13-1.24*s+.12*sin(6.283*s-.55);
  float width=.30+.16*sin(3.14159*s)+.08*s;
  float tangentX=uAspect*1.24;
  float tangentY=-1.24+.754*cos(6.283*s-.55);
  vec2 side=normalize(vec2(-tangentY,tangentX));
  float wave=.03*sin(7.0*s+uTime*.65)+.017*sin(13.0*s-uTime*.48);
  vec2 p=vec2(x,y)+side*(q*width+wave);
  // Varied, broad longitudinal creases; no flat bands or periodic zebra stripes.
  float ridge1=exp(-sq((q+.17+.075*sin(s*5.7+uTime*.35))/.17));
  float ridge2=exp(-sq((q-.23+.07*sin(s*7.2-uTime*.42))/.12));
  float z=.11*ridge1+.052*ridge2-.055*cos(q*6.0+s*3.0)
          +.052*sin(5.2*s+q*2.5+uTime*.49);
  p.x+=z*.20+uPointer*.017;
  p.y-=z*.16-uScroll*.035;
  return vec3(p,z);
}
void main(){
 vUV=aUV; vec3 p=silk(aUV);
 gl_Position=vec4(p.x/uAspect*2.0-1.0,1.0-2.0*p.y,0.,1.);
}
`;
const FS = `
precision highp float;
uniform float uAspect, uTime, uPointer, uScroll;
varying vec2 vUV;
float sq(float a){return a*a;}
vec3 silk(vec2 uv) {
 float s=uv.x,q=uv.y-.5;
 float x=uAspect*(-.10+1.24*s),y=1.13-1.24*s+.12*sin(6.283*s-.55);
 float width=.30+.16*sin(3.14159*s)+.08*s;
 vec2 side=normalize(vec2(1.24-.754*cos(6.283*s-.55),uAspect*1.24));
 float wave=.03*sin(7.0*s+uTime*.65)+.017*sin(13.0*s-uTime*.48);
 vec2 p=vec2(x,y)+side*(q*width+wave);
 float r1=exp(-sq((q+.17+.075*sin(s*5.7+uTime*.35))/.17));
 float r2=exp(-sq((q-.23+.07*sin(s*7.2-uTime*.42))/.12));
 float z=.11*r1+.052*r2-.055*cos(q*6.+s*3.)+.052*sin(5.2*s+q*2.5+uTime*.49);
 p.x+=z*.20+uPointer*.017; p.y-=z*.16-uScroll*.035;
 return vec3(p,z);
}
void main(){
 vec3 p=silk(vUV);
 vec3 along=normalize(silk(vUV+vec2(.001,0.))-silk(vUV-vec2(.001,0.)));
 vec3 crosswise=normalize(silk(vUV+vec2(0.,.001))-silk(vUV-vec2(0.,.001)));
 vec3 n=normalize(cross(along,crosswise));if(n.z<0.)n=-n;
 vec3 light=normalize(vec3(-.5,-.65,.85));
 vec3 h=normalize(light+vec3(0.,0.,1.));
 float d=max(dot(n,light),0.);
 float sheen=pow(max(dot(n,h),0.),16.);
 float broad=pow(max(dot(n,h),0.),3.);
 float shade=smoothstep(.03,.95,d);
 vec3 dark=vec3(.49,.34,.23);
 vec3 cream=vec3(.95,.87,.75);
 vec3 col=mix(dark,cream,.19+.76*shade);
 col+=vec3(.095,.08,.055)*sheen+vec3(.045,.035,.02)*broad;
 float edge=smoothstep(0.,.04,vUV.y)*smoothstep(0.,.04,1.-vUV.y);
 col*=.91+.09*edge;
 float grain=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5;
 col+=grain*.009;
 gl_FragColor=vec4(clamp(col,0.,1.),1.);
}
`;
function createSilk(canvas) {
 const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false});
 if(!gl)return null;
 function shader(type,src){const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)){const msg=gl.getShaderInfoLog(sh);gl.deleteShader(sh);throw Error(msg);}return sh;}
 let program, buffer, indices, vert, frag;
 try{
  vert=shader(gl.VERTEX_SHADER,VS);frag=shader(gl.FRAGMENT_SHADER,FS);
  program=gl.createProgram();gl.attachShader(program,vert);gl.attachShader(program,frag);gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 }catch(error){console.warn('MELORA silk fallback:',error);return null;}
 const nx=128,ny=48,uv=[],idx=[];
 for(let i=0;i<=nx;i++)for(let j=0;j<=ny;j++)uv.push(i/nx,j/ny);
 for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const a=i*(ny+1)+j,b=a+ny+1;idx.push(a,b,a+1,a+1,b,b+1);}
 buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(uv),gl.STATIC_DRAW);
 indices=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx),gl.STATIC_DRAW);
 gl.useProgram(program);const loc=gl.getAttribLocation(program,'aUV');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
 const u=Object.fromEntries(['uAspect','uTime','uPointer','uScroll'].map(k=>[k,gl.getUniformLocation(program,k)]));
 gl.clearColor(0,0,0,0);
 return {
  draw(time,pointer,scroll){
   const rect=canvas.getBoundingClientRect();if(!rect.width||!rect.height)return;
   const dpr=Math.min(window.devicePixelRatio||1,1.65);
   const w=Math.round(rect.width*dpr),h=Math.round(rect.height*dpr);
   if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h);}
   gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform1f(u.uAspect,w/h);gl.uniform1f(u.uTime,time);gl.uniform1f(u.uPointer,pointer);gl.uniform1f(u.uScroll,scroll);gl.drawElements(gl.TRIANGLES,idx.length,gl.UNSIGNED_SHORT,0);
  },
  destroy(){gl.deleteBuffer(buffer);gl.deleteBuffer(indices);gl.deleteProgram(program);gl.deleteShader(vert);gl.deleteShader(frag);}
 };
}
export function mountHeroMotion(root){
 const stage=root.querySelector('.mh-stage'),canvas=root.querySelector('.mh-silk');
 if(!stage||!canvas)return ()=>{};
 const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
 const fine=window.matchMedia('(pointer:fine)');
 const silk=createSilk(canvas);
 if(silk)stage.dataset.silk='webgl';
 let px=0,py=0,tx=0,ty=0,raf=0,visible=true;
 const start=performance.now();
 const objects=Array.from(root.querySelectorAll('[data-depth]'));
 const onPointer=e=>{if(!fine.matches||reduce.matches)return;const b=root.getBoundingClientRect();tx=Math.max(-1,Math.min(1,(e.clientX-b.left)/b.width*2-1));ty=Math.max(-1,Math.min(1,(e.clientY-b.top)/b.height*2-1));};
 const reset=()=>{tx=ty=0;};
 const contextLost=e=>{e.preventDefault();delete stage.dataset.silk;};
 canvas.addEventListener('webglcontextlost',contextLost);
 function render(now){
  const staticMotion=reduce.matches;
  if(visible){
   const t=staticMotion?0:(now-start)*.001;
   px=staticMotion?0:px+(tx-px)*.07;py=staticMotion?0:py+(ty-py)*.07;
   const scroll=staticMotion?0:Math.min(1,Math.max(0,-root.getBoundingClientRect().top/root.offsetHeight));
   if(silk&&!canvas.getContext('webgl').isContextLost())silk.draw(t,px,scroll);
   objects.forEach((el,i)=>{
    const d=Number(el.dataset.depth)||0;
    const float=staticMotion?0:Math.sin(t*(.72+i*.09)+i*1.3)*d*2;
    el.style.setProperty('--mx',`${px*d*8}px`);
    el.style.setProperty('--my',`${py*d*5+float-scroll*d*8}px`);
    el.style.setProperty('--mr',`${px*d*.65}deg`);
   });
  }
  raf=requestAnimationFrame(render);
 }
 const intersection=new IntersectionObserver(([e])=>{visible=e.isIntersecting;},{rootMargin:'100px'});intersection.observe(root);
 root.addEventListener('pointermove',onPointer,{passive:true});root.addEventListener('pointerleave',reset);
 raf=requestAnimationFrame(render);
 return()=>{cancelAnimationFrame(raf);intersection.disconnect();root.removeEventListener('pointermove',onPointer);root.removeEventListener('pointerleave',reset);canvas.removeEventListener('webglcontextlost',contextLost);silk?.destroy();};
}
