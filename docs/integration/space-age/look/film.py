# The two shots of the film, clean, from one list of bars.
import subprocess,sys,numpy as np
K=[(0,.01,.30,.05,0,.06),(.20,.26,.48,.14,.01,.34),(.42,.48,.66,.40,.10,.52),(.72,.76,.88,.76,.62,.92),(1,1,1,.95,1,1.25)]
def bars(t):
    t=min(max(t,0),1); x=[k[0] for k in K]; return [float(np.interp(t,x,[k[i] for k in K])) for i in range(1,6)]
FPS=24; N=dict(globe=264,ground=264)
tt=lambda f,n: min(1,max(0,(f/FPS-.7)/(n/FPS-2.6)))
def lines(k):
    n=N[k]; o=[]
    for f in range(n):
        a,w,q,l,c=bars(tt(f,n)); s=f/n
        o.append(f"{44-86*s:.4f} 12 {a} {w} {q} {l} {.05+.16*s:.5f} {f/FPS}" if k=='globe' else f"{a} {w} {q} {l} {c} {f/FPS*.8:.4f} {-15+12*s:.4f}")
    return '\n'.join(o)+'\n'
if __name__=='__main__':
    k=sys.argv[1]; cmd=['./globe','318','1280','720','2'] if k=='globe' else ['./ground','1280','720','2']
    a=subprocess.Popen(cmd,stdin=subprocess.PIPE,stdout=subprocess.PIPE); b=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','1280x720','-r','24','-i','-','-c:v','libx264','-crf','6','-preset','veryfast','-pix_fmt','yuv444p',f'{k}.mkv'],stdin=a.stdout)
    a.stdin.write(lines(k).encode()); a.stdin.close(); b.wait(); print(k,'done')
