// Sky, moon, mountains, water and mist. Colours and mood arrive as uniforms from Scene.tsx.
export const fragmentShader = `precision highp float;
uniform vec2 R;uniform float T,A,F,S,D,M,LV,HZ,SC,DIM,CY;uniform vec3 Z,H,G,L;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+vec2(17.3,9.1);a*=.5;}return s;}
vec3 scene(vec2 q){
 vec3 c=mix(H,Z,smoothstep(-.02,.62,q.y));
 float d=length(q-vec2(0.,CY*SC));
 float cl=fb(q*vec2(1.6,5.)+vec2(T*.008,3.));
 c+=(H-Z)*.45*smoothstep(.45,.85,cl)*(1.-smoothstep(.1,.7,q.y));
 if(D<.99){vec2 g=q*95.;vec2 id=floor(g);float r=h(id);vec2 o=vec2(h(id+3.),h(id+7.))*.6+.2;
  float st=smoothstep(.09,.0,length(fract(g)-o))*step(.955,r);
  c+=st*(.5+.5*sin(T*(.6+r)+r*90.))*(1.-D)*smoothstep(.12,.5,q.y)*.9;}
 float lit=1.+LV*.55;
 c+=G*(exp(-d*5.2/SC)*.34+exp(-max(d-.13*SC,0.)*24./SC)*.26)*lit*mix(1.,.5,D);
 float disc=smoothstep(.132,.127,d/SC);
 vec3 dc=mix(G,vec3(1.,.985,.94),.42-.30*smoothstep(.03,.13,d/SC))*(.97+.16*(fb(q*vec2(13.)+4.)-.5));
 c=mix(c,dc,disc*mix(.97,.82,D));
 for(int i=0;i<3;i++){float k=float(i);
  float f=F*(1.+k*.75);float x=q.x*f+k*13.7+4.1;
  float e=fb(vec2(x,k*5.));float v=smoothstep(.0,.55,abs(q.x));
  float top=A*(1.-k*.30)*(e*1.15-.18)*(.42+.75*v);
  float m=smoothstep(.0,.0035,top-q.y);
  vec3 lc=mix(mix(H,L,.42+k*.27),L,k*.25);
  float face=.6*n(vec2(x*9.+q.y*34.,q.y*46.-x*6.))+.4*n(vec2(x*26.-q.y*60.,q.y*130.));
  lc+=S*(1.-k*.45)*G*smoothstep(.16,.0,top-q.y)*smoothstep(.47,.60,face)*mix(.30,.35,D);
  lc+=G*exp(-d*5./SC)*.12;
  lc=mix(lc,H,exp(-q.y*13.)*(.55-k*.12));
  c=mix(c,lc,m);}
 return c;}
void main(){
 vec2 p=(gl_FragCoord.xy-.5*R)/R.y;float y=p.y-HZ;vec3 c;
 if(y>=0.)c=scene(vec2(p.x,y));
 else{float dp=-y;
  float w=n(vec2(p.x*7./(.25+dp*3.),dp*110.-T*.55))-.5;float w2=n(vec2(p.x*16./(.3+dp*3.),dp*230.+T*.4))-.5;
  c=scene(vec2(p.x+(w*.07+w2*.03)*(.15+dp*3.),dp*1.22+w2*.012));
  vec3 deep=mix(Z*.75,mix(H,vec3(.96),.35),D);
  c=mix(c*mix(.70,.96,D),deep,smoothstep(.0,.30,dp)*.80);
  float path=exp(-abs(p.x)*(9.-dp*5.)/SC)*smoothstep(.08,.42,w+w2*.6)*exp(-dp*6.);
  c+=G*path*(.55+LV*.5)*mix(1.,.4,D);}
 float mi=fb(vec2(p.x*1.5+T*.022,y*4.2-T*.006));float mj=fb(vec2(p.x*2.6-T*.03,y*7.+5.));
 float ms=smoothstep(mix(.34,.12,M),mix(.85,.66,M),mi*.65+mj*.45)*exp(-abs(y+.015)*mix(9.,2.5,M));
 vec3 mc=mix(H,G,.18+.22*M)*mix(1.+.12*M,1.04,D);
 c=mix(c,mc,clamp(ms*(.5+M*.8),0.,.9));
 c=mix(c,mix(Z*.6,vec3(.95,.955,.94),D),DIM);
 c*=1.-(1.-D)*.35*dot(p,p);
 c+=(h(gl_FragCoord.xy+fract(T))-.5)*.014;
 gl_FragColor=vec4(c,1.);}`;

export const vertexShader = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
