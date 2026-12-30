"""Estimate only camera parameters on the 2009 pair at width 920.
Front photo reflected horizontally to share survey conventions.
Wheel centres, rim bounds and glazing corners constrain pose.
"""
from survey import project, root, np, json, least_squares
cases=[
 (627,[[570,495],[854,333]],[[522,427,616,563],[836,289,870,377]],
  [[650,69],[388,68],[591,218],[263,190]]),
 (662,[[834,356],[594,501]],[[816,308,852,404],[546,425,639,579]],
  [[518,99],[203,99],[500,226],[118,203]])]
def fit():
    fitted=json.loads((root/'fitted.json').read_text())
    result={}
    for i,(height,centres,rims,corners) in enumerate(cases):
        v=fitted['fabia'+str(i+1)]
        initial=np.array(v['pose'])
        h=[588,611][i]
        def residual(p):
            def px(points):
                return project(p,np.array(points),i)+[0,(height-h)*.5]
            wheels=np.array([[1.18,.796,.293],[-1.28,.791,.293]])
            out=[((px(wheels)-centres)/4).ravel(),(p-initial)/[2,.45,2,14,6,10,.00001,4]]
            edges=[(.142,.55,1.42),(.841,.624,.995)] if not i else [(-1.48,.609,1.37),(-1.626,.665,1.076)]
            out.append(((px([[x,y*s,z] for x,y,z in edges for s in (1,-1)])-corners)/13).ravel())
            for w,rim in zip(wheels,rims):
                a=np.arange(180)*np.pi/90
                ring=px(w+.201*np.stack([np.cos(a),a*0,np.sin(a)],axis=1))
                out.append((np.r_[ring.min(0),ring.max(0)]-rim)/6)
            return np.concatenate(out)
        p=least_squares(residual,initial).x
        print('wheel centre residuals (px)',np.round(residual(p)[:4]*4,1))
        p[5]=np.degrees(2*np.arctan(np.tan(np.radians(p[5]/2))*height/h))
        result['test'+str(i+1)]=dict(v,width=920,height=height,pose=p.tolist(),status='fitted')
    return result
if __name__=='__main__':
    (root/'validation.json').write_text(json.dumps(fit(),indent=2)+'\n')
