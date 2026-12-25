import json
def c(who,wear,hair,cam,say,shape={},col={},**k):
    w=dict(top='tee',bottom='jeans',onepiece='none',over='none'); w.update(wear); 
    return dict(who=who,shape=shape,look=dict(hair=hair,wear=w,colours=col,**k),cam=cam,say=say)
o=[]
A=lambda y,d=1.05:[0,-.12,.02,d,y,3]
o+=[c('her',dict(hat='none'),'ponytail',[0,.05,-.03,.95,88,4],'ponytail bare'),c('her',dict(hat='cap'),'ponytail',[0,.05,-.03,.95,88,4],'ponytail cap')]
o+=[c('him',dict(hat='flatcap',scarf='wound',over='coat'),'short',A(20),'flatcap wound coat'),c('him',dict(scarf='wound',over='coat'),'short',A(88),'wound side')]
o+=[c('her',dict(scarf='wound',top='jumper'),'wavy',A(15),'wound wavy'),c('her',dict(scarf='wound',top='jumper'),'wavy',A(170),'wound back'),c('her',dict(scarf='loose',over='leather'),'bob',A(15,1.3),'loose leather'),c('her',dict(scarf='loose',over='leather'),'bob',A(88,1.3),'loose side')]
o+=[c('him',dict(necklace='crucifix',top='shirt'),'short',[0,-.17,.05,.6,10,3],'crucifix shirt'),c('him',dict(necklace='crucifix',top='tee'),'short',[0,-.17,.05,.6,35,3],'crucifix over tee',col=dict(necklace='silver',top='navy')),c('her',dict(necklace='cross',top='vest'),'bun',[0,-.15,.05,.6,10,3],'cross'),c('her',dict(necklace='locket',top='tee',earrings='pearls'),'bun',[0,-.13,.05,.6,30,3],'locket',col=dict(top='wine'))]
o+=[c('her',dict(necklace='pearls',top='vest',earrings='long'),'bun',[0,-.10,.05,.6,20,3],'pearls'),c('him',dict(necklace='thick',top='tee',earrings='smallhoops'),'crop',[0,-.10,.05,.6,20,3],'thick')]
H=lambda x,y,d,z=.02:[x,z-.62,.05,d,y,6]
o+=[c('him',dict(belt='leather',watch='leather'),'short',H(0,10,1.1),'belt, watch'),c('her',dict(belt='slim',watch='metal'),'bob',H(0,15,1.0,.08),'slim belt'),c('her',dict(belt='wide',onepiece='dress',gloves='leather'),'bob',H(0,25,1.1,.08),'wide on dress')]
o+=[c('him',dict(watch='leather'),'short',[.45,-.50,.18,.36,60,30],'watch L'),c('him',dict(watch='metal',over='jacket',top='tee'),'short',[.45,-.50,.18,.36,60,30],'watch jacket'),c('her',dict(gloves='knitted',top='jumper'),'bob',[.40,-.50,.2,.45,60,15],'knit gloves'),c('her',dict(gloves='leather',watch='metal'),'bob',[.40,-.50,.2,.45,40,25],'leather gloves')]
json.dump(o,open('/tmp/rest.json','w'))
