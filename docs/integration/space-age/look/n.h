#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
#define PI 3.14159265f
#define D2R (PI/180)
static inline float cl(float v,float a,float b){return v<a?a:v>b?b:v;}
static inline float mix(float a,float b,float t){return a+(b-a)*t;}
static inline float st(float a,float b,float v){float t=cl((v-a)/(b-a),0,1);return t*t*(3-2*t);}
static inline float hs(int x,int y,int z){uint32_t n=(uint32_t)x*374761393u+(uint32_t)y*668265263u+(uint32_t)z*2246822519u;n=(n^(n>>13))*1274126177u;return ((n^(n>>16))&0xffffff)/16777216.f;}
static inline float n3(float x,float y,float z){int X=floorf(x),Y=floorf(y),Z=floorf(z);float u=x-X,v=y-Y,w=z-Z;u=u*u*u*(u*(u*6-15)+10);v=v*v*v*(v*(v*6-15)+10);w=w*w*w*(w*(w*6-15)+10);
 float a=mix(mix(hs(X,Y,Z),hs(X+1,Y,Z),u),mix(hs(X,Y+1,Z),hs(X+1,Y+1,Z),u),v),b=mix(mix(hs(X,Y,Z+1),hs(X+1,Y,Z+1),u),mix(hs(X,Y+1,Z+1),hs(X+1,Y+1,Z+1),u),v);return mix(a,b,w);}
static inline float fbm(float x,float y,float z,int o){float s=0,a=.5,t=0;for(int i=0;i<o;i++){s+=a*n3(x,y,z);t+=a;a*=.5;float X=x*1.6f+y*1.2f+7.1f,Y=-x*1.2f+y*1.6f+3.3f;x=X;y=Y;z=z*2.01f+1.7f;}return s/t;}
typedef struct{float x,y,z;}V;
static inline V v3(float a,float b,float c){V r={a,b,c};return r;}
static inline V add(V a,V b){return v3(a.x+b.x,a.y+b.y,a.z+b.z);}
static inline V mul(V a,float k){return v3(a.x*k,a.y*k,a.z*k);}
static inline V had(V a,V b){return v3(a.x*b.x,a.y*b.y,a.z*b.z);}
static inline V vm(V a,V b,float t){return add(mul(a,1-t),mul(b,t));}
static inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
static inline V nrm(V a){return mul(a,1/sqrtf(dot(a,a)+1e-20f));}
static inline float lin(float c){return c<.04045f?c/12.92f:powf((c+.055f)/1.055f,2.4f);}
static inline V hex(uint32_t h){return v3(lin((h>>16&255)/255.f),lin((h>>8&255)/255.f),lin((h&255)/255.f));}
static inline float tone(float c){c=fmaxf(c,0)*.80f;c=c*(2.51f*c+.03f)/(c*(2.43f*c+.59f)+.14f);c=cl(c,0,1);return c<.0031308f?c*12.92f:1.055f*powf(c,1/2.4f)-.055f;}
