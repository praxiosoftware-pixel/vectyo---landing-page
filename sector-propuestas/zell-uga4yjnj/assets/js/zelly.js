// Zelly real: la foto del muñeco con relieve. La luz, la mirada y la noche son en vivo.
export async function zelly(cv,{base='',foco=[.36,.45]}={}){
 const gl=cv.getContext('webgl',{antialias:false});if(!gl)throw 0;
 const V='attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0.,1.);}';
 const F=`precision highp float;varying vec2 v;uniform sampler2D C,N,D,S;uniform vec2 R,E,O,luz,mir;uniform float no,t,ap,neg;const float A=1.665;
 vec3 li(vec3 c){return pow(c,vec3(2.2));}vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
 float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 void main(){vec2 u=O+v*E;vec4 d0=texture2D(D,u);float dep=d0.g;vec2 w=u+(dep-.45)*(mir)*vec2(-.014,-.016)*step(.02,d0.b);
  vec4 d=texture2D(D,w);float ojo=smoothstep(.2,.5,d.r)*(1.-smoothstep(.68,.85,d.r));vec2 g=w-ojo*mir*vec2(.0135,.009);
  vec3 c=li(texture2D(C,g).rgb);vec3 n=normalize(texture2D(N,w).rgb*2.-1.);float a=smoothstep(.12,.85,d.b);a*=mix(smoothstep(.12,.3,d.r),1.,smoothstep(0.,1.,ap));
  vec2 p=u*vec2(A,1.),L2=luz*vec2(A,1.);vec3 L=vec3(L2-p,.42-dep*.2);float q=dot(L,L);L=normalize(L);
  float nl=max(dot(n,L),0.),at=1./(1.+q*9.);vec3 H=normalize(L+vec3(0.,0.,1.));float di=smoothstep(.7,.95,d.r);
  float sp=pow(max(dot(n,H),0.),70.)*.55+pow(max(dot(n,H),0.),12.)*.06;vec3 no2=ojo>.3?normalize(n+vec3(0.,0.,.4)):n;sp+=ojo*pow(max(dot(no2,H),0.),260.)*3.;
  float br=h(floor(w*vec2(620.,372.)));sp+=di*(pow(max(dot(normalize(n+vec3(br-.5,h(w.yx+br)-.5,0.)*.9),H),0.),26.)*3.4);
  // día
  vec3 k=normalize(vec3(-.55,-.7,.75));float kl=max(dot(n,k),0.);vec3 dia=c*(vec3(.50,.47,.50)+vec3(1.02,.95,.84)*kl*.86)+vec3(1.,.96,.9)*(pow(max(dot(n,normalize(k+vec3(0.,0.,1.))),0.),42.)*.10+sp*at*.35);
  dia+=c*vec3(1.,.78,.2)*max(dot(n,normalize(vec3(.9,.25,.25))),0.)*.35;
  // noche: linterna + rojo de abajo
  float fl=.86+.14*sin(t*9.)*sin(t*3.7)*sin(t*1.3);vec3 ab=normalize(vec3(.25,.95,.3));float rl=max(dot(n,ab),0.);
  vec3 noc=c*vec3(.010,.011,.022)+c*vec3(1.35,1.22,1.)*nl*at*2.3+vec3(1.,.95,.85)*sp*at*2.3+c*vec3(1.,.035,.02)*(rl*.42+pow(rl,3.)*.7)*fl+vec3(1.,.06,.03)*pow(max(dot(n,normalize(ab+vec3(0.,0.,1.))),0.),34.)*.28*fl;
  noc+=ojo*vec3(1.,.05,.02)*.018;
  // fondo con la sombra que tiene cuernos
  vec2 ss=u+(luz-vec2(.4,.4))*vec2(-.05,-.05)*(.35+.65*no);float s=texture2D(S,ss).r;float vi=1.-.32*length((u-vec2(.74,.42))*vec2(1.1,1.));
  vec3 fd=mix(vec3(1.12,.43,.0),vec3(.62,.19,.0),s*.7)*vi*1.3;float dl=length((p-L2)*vec2(.8,1.));vec3 fn=(vec3(.030,.0012,.002)+vec3(.30,.006,.006)*fl*smoothstep(.95,.05,length(u-vec2(.76,.62)))+vec3(.55,.12,.05)*.55/(1.+dl*dl*12.))*(1.-s*.955);
  fn*=1.-neg;fd*=1.-neg;dia=mix(fd,dia,a);noc=mix(fn,noc,a);vec3 o=mix(dia,noc,no);vec2 z=v-.5;o*=1.-dot(z,z)*mix(.25,.9,no);o=aces(o*mix(.92,1.25,no));o=pow(o,vec3(1./2.2));o+=(h(v*R+t)-.5)*mix(.018,.04,no);gl_FragColor=vec4(o,1.);}`;
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
 const P=gl.createProgram();gl.attachShader(P,sh(gl.VERTEX_SHADER,V));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,F));gl.linkProgram(P);gl.useProgram(P);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(P,0,'p');gl.vertexAttribPointer(gl.getAttribLocation(P,'p'),2,gl.FLOAT,false,0,0);
 const U=n=>gl.getUniformLocation(P,n);await Promise.all(['color','normal','datos','sombra'].map((n,i)=>new Promise((ok,no)=>{const m=new Image;m.onload=()=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,m);for(const[k,x]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,x);gl.uniform1i(U('CNDS'[i]),i);ok()};m.onerror=no;m.src=base+n+(n=='color'?'.webp':'.jpg')})));
 const st={luz:[.42,.35],mir:[0,0],no:0,ap:1};let E=[1,1],O=[0,0];
 const talla=()=>{const r=Math.min(devicePixelRatio||1,1.6),w=cv.clientWidth,h=cv.clientHeight;cv.width=w*r;cv.height=h*r;const A=1920/1153,a=w/h;E=a>A?[1,A/a]:[a/A,1];O=[Math.min(Math.max(foco[0]-E[0]/2,0),1-E[0]),Math.min(Math.max(foco[1]-E[1]/2,0),1-E[1])];if(a>A)O[1]=(1-E[1])*.28;gl.viewport(0,0,cv.width,cv.height)};
 const pinta=t=>{gl.uniform2f(U('R'),cv.width,cv.height);gl.uniform2f(U('E'),...E);gl.uniform2f(U('O'),...O);gl.uniform2f(U('luz'),...st.luz);gl.uniform2f(U('mir'),...st.mir);gl.uniform1f(U('no'),st.no);gl.uniform1f(U('ap'),st.ap);gl.uniform1f(U('neg'),st.neg||0);gl.uniform1f(U('t'),t);gl.drawArrays(gl.TRIANGLES,0,3)};
 const apunta=(x,y)=>{const u=[O[0]+x*E[0],O[1]+y*E[1]];return{luz:u,mir:[Math.max(-1,Math.min(1,(u[0]-.42)*2.4)),Math.max(-1,Math.min(1,(u[1]-.33)*2.2))]}};
 talla();addEventListener('resize',talla);return{st,pinta,apunta,talla,fin:()=>{removeEventListener('resize',talla);gl.getExtension('WEBGL_lose_context')?.loseContext()}}}
