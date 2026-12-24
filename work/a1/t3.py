from wardrobe import *
s=fit('her'); y0=s.waisty+.018; g=s.skirtfield(y0,.30,.006,.010); o=[]
for y in(.95,.8,.7,.6,.5,.45): 
    j=int((y-LO[1])/H); a=g[:,j].T[::-1]; b=s.f['all'][:,j].T[::-1]; im=np.clip(128+a*1200,0,255).astype(np.uint8); im=cv2.cvtColor(im,cv2.COLOR_GRAY2BGR); im[np.abs(a)<.004]=(0,255,0); im[np.abs(b)<.004]=(0,0,255); o.append(im)
cv2.imwrite('out/s.png',np.concatenate(o,0))
V,F_=cutout(s,g,[lambda P:P[:,1]-(s.leg['L'][1][1]+.035),lambda P:y0-P[:,1]]); print(len(V),[ (len(l),V[l].mean(0).round(2)) for l in loops(F_)])
