from tailor import *
s=Fit('him'); ims=[]
gs=[s.f['legL'],s.legsfield(),s.f['torso'],s.f['armL'],s.f['all'],s.torso(),bridge(s.torso(),.022,.002),s.top(ease=.014,arm_ease=.013,sig=.022,slope=.16)]
for g in gs:
    for sl in (g[:,::-1,45].T,g[N[0]//2+6,::-1,:]):
        a=np.clip(128+sl*1500,0,255).astype(np.uint8); a=cv2.applyColorMap(a,cv2.COLORMAP_TWILIGHT_SHIFTED); a[(np.abs(sl)<.004)]=(0,255,0); ims.append(a)
cv2.imwrite('out/f.png',np.concatenate(ims,1)); print(s.crotch,s.hipy,s.shy)
