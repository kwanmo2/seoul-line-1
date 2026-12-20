"""Offline build for the pinned 2026-12-14 Geofabrik Korea extract.
Usage: python scripts/line-one.py south-korea-261214.osm.pbf Copernicus_DSM_COG_10_N37_00_E126_00_DEM.tif
Dependencies: osmium, shapely>=2.1, numpy, pyproj, scipy, rasterio.
The way IDs, cab stop distances and projection anchor belong to this snapshot.
"""
import json,numpy as np,shapely as sh
from shapely.geometry import LineString,Point,Polygon
import osmium as o
import sys
src,terrain=sys.argv[1:]
rels={}
for r in o.FileProcessor(src,o.osm.RELATION).with_filter(o.filter.IdFilter([16851104,8692830])):
 rels[r.id]=[(m.type,m.ref,m.role) for m in r.members]
ids={i for a in rels.values() for t,i,_ in a if t=='n'}
nodes={}
for n in o.FileProcessor(src,o.osm.NODE).with_filter(o.filter.IdFilter(list(ids))):
 nodes[str(n.id)]=[dict(n.tags),[n.location.lon,n.location.lat]]
w={}
for way in o.FileProcessor(src,o.osm.NODE|o.osm.WAY).with_locations().with_filter(o.filter.EntityFilter(o.osm.WAY)).with_filter(o.filter.KeyFilter('railway','building','highway','natural','landuse','leisure','waterway','public_transport','name','water')):
 if not way.nodes:continue
 p=way.nodes[0].location
 if p.valid() and 126.74<p.lon<126.99 and 37.44<p.lat<37.55:
  w[str(way.id)]=[dict(way.tags),[(n.lon,n.lat) for n in way.nodes]]
rivers={}
for r in o.FileProcessor(src,o.osm.RELATION).with_filter(o.filter.IdFilter([152336,3769481,3769500])):
 rivers[r.id]=[(m.ref,m.role) for m in r.members if m.type=='w']
edges={}
for way in o.FileProcessor(src,o.osm.NODE|o.osm.WAY).with_locations().with_filter(o.filter.EntityFilter(o.osm.WAY)).with_filter(o.filter.IdFilter([i for m in rivers.values() for i,_ in m]+[361035206])):
 edges[str(way.id)]=[(n.lon,n.lat) for n in way.nodes]
from pyproj import Transformer
proj=Transformer.from_crs(4326,5186,always_xy=True)
ref=np.array(proj.transform(126.891222,37.508815))
g,f=-.8901381402227727,.45569078476609937
rot=np.array([[g,f],[-f,g]])
origin=np.array([17333.16,-5774.38])
def xy(c):return (np.array(proj.transform(*np.array(c).T)).T-ref)@rot+origin
import rasterio, re
from scipy.ndimage import gaussian_filter1d,minimum_filter,gaussian_filter

from shapely import orient_polygons as orient
from pathlib import Path
out=Path(__file__).resolve().parents[1]/'drive/data'
def save(name,data):
 (out/(name+'.json')).write_text(json.dumps(data,separators=(',',':')),encoding='utf8')
basins=[]
for rid,ways in rivers.items():
 def polygons(role):
  parts=sh.line_merge(sh.MultiLineString([xy(edges[str(i)]) for i,kind in ways if kind==role]))
  return sh.union_all([Polygon(p).buffer(0) for p in sh.get_parts(parts) if p.is_closed])
 basins.append(polygons('outer').difference(polygons('inner')))
han=sh.union_all(basins)
def mapped(relation,stops,marks,heights,islands):
 members=rels[relation]
 track=sh.line_merge(sh.MultiLineString([xy(w[str(i)][1]) for t,i,r in members if t=='w' and str(i) in w and not r]))
 assert track.geom_type=='LineString'
 if track.coords[0][0]<track.coords[-1][0]:track=track.reverse()
 distances=[track.project(Point(xy([nodes[str(n)][1]])[0])) for n in stops]
 assert np.all(np.diff(distances)>0)
 s=np.arange(-600,marks[-1]+1801,5)
 metres=np.interp(s,[-600,*marks,marks[-1]+1800],[distances[0]-600,*distances,distances[-1]+1800])
 points=sh.get_coordinates(sh.line_interpolate_point(track,np.maximum(0,metres)))
 # Extend the tangent where the extract runs out beyond an end stop.
 for i in np.flatnonzero(metres<80):
  points[i]=np.array(track.interpolate(80).coords[0])+(metres[i]-80)*(np.array(track.interpolate(100).coords[0])-track.interpolate(80).coords[0])/20
 points=gaussian_filter1d(points,5,axis=0,mode='nearest')
 z=gaussian_filter1d(np.interp(s,*zip(*heights)),16)
 width=np.full(s.shape,4.5)
 for at in islands:
  t=np.clip((385-abs(s-at+96))/260,0,1)
  width+=10.1*t*t*(3-2*t)
 return np.round(np.column_stack([points,z,width]),3)

main=mapped(16851104,[5900500305,5900500321,5900500331,3174423898,5900500344,5900500352,5900500360,5896638405,5900362223,355172683,3213703909,5900362274,3215386387,3834816087],
 [0,1150,2650,4000,5850,7150,8150,9550,10650,12150,13150,13950,15300,18150],
 [(0,10.6),(2650,12),(5150,10.4),(5850,10.4),(7300,9.7),(7890,15.6),(8300,15.6),(9050,9.9),(10500,9.8),(11050,11.7),(12150,10.3),(13950,11.5),(15300,12.8),(15900,17),(16950,17),(18150,10.6)],
 [8150,10650,12150,13950,15300,18150])
south=mapped(8692830,[3153793711,3426723670,3426723651,3426723655],
 [0,1250,3050,5700],[(0,9.7),(2600,11.2),(4370,10),(5700,9.9)],[])
# Retain the original central alignment without moving platform and cab markers.
core=np.array(json.loads((out/'gyeongin.json').read_text()))
main[1290:2551]=core[120:1381]
for i in range(60):
 t=i/60
 south[1260-i,:3]=main[2030-i,:3]*(1-t)+south[1260-i,:3]*t
save('extensions',dict(west=main[:1290].tolist(),east=main[2551:].tolist(),south=south[:1260].tolist()))
line=sh.union_all([LineString(main[:,:2]),LineString(south[:1261,:2])])
points=core[:,:2]
def flat(p):return np.round(sh.get_coordinates(p),1).ravel().tolist()
def tris(p):
 return [v for a in sh.get_parts(sh.constrained_delaunay_triangles(p)) for v in flat(orient(a))[:6]]
def num(t,k,default):
 m=re.match(r'[0-9]+(?:\.\d+)?',t.get(k,''))
 return float(m[0]) if m else default
geo={k:[] for k in 'grass banks slopes parks buildings roads yard paths courts groves'.split()}
def shape(k):return LineString(xy(w[k][1]))

river=LineString(xy(edges['361035206'])).buffer(34)
river=river.union(shape('835202026').buffer(12)).union(Polygon(shape('383310884')).buffer(0))
land=sh.box(7900,-12600,30300,1400)
river=river.union(han)
river=river.intersection(land).simplify(4)
geo['land']=tris(land.difference(river))
geo['water']=tris(river)
for p in sh.get_parts(river):
 a=orient(p).exterior
 geo['banks'].append(flat(a))
 b=p.buffer(8).exterior
 for tri in sh.get_parts(sh.constrained_delaunay_triangles(Polygon(b,[a]))):
  for pt in list(orient(tri).exterior.coords)[:3]:
   geo['slopes']+=np.round(pt,1).tolist()+[3.31 if a.distance(Point(pt))<1 else 8.11]
# Remove roofs and tree crowns from DSM, keeping distant hills.
x,y=np.meshgrid(np.arange(7900,30300,100),np.arange(-13000,2000,100))
grid=np.stack((x,y),axis=-1)
ll=proj.transform(*(((grid-origin)@rot.T+ref).reshape(-1,2).T),direction='INVERSE')
with rasterio.open(terrain) as dem:
 h=np.array(list(dem.sample(zip(*ll)))).reshape(x.shape)
h=gaussian_filter(minimum_filter(h,3),1)
d=sh.distance(sh.points(grid),line)
h=8+np.maximum(h-20,0)*np.clip((d-600)/450,0,1)
geo['terrain']=[224,150,7900,-13000,100,100,h.round().ravel().tolist()]
ranks={'motorway':2,'trunk':2,'primary':2,'secondary':1,'tertiary':1,'residential':0,'unclassified':0,'service':0}
# Reserve the full double-deck corridor through Guil, including the express pair.
reserved=line.buffer(11).union(LineString(points[480:685]).buffer(29))
banks=river.buffer(8)
yardLimit=line.buffer(240).difference(han.buffer(15))
landmarks={181525932,181526305,469022408,1041227527,635031851,606419988,313260160,384018492,384018499,492705276,492722395,492723094,492727626,64989671,621752526,621752527,621752528,500362301,874639189,874639190}
geo['landmarks']={}
for k,(t,c) in w.items():
 if len(c)<2:continue
 a=shape(k);dist=a.distance(line)
 if dist>1300:continue
 if t.get('railway')=='rail' and not t.get('tunnel') and dist<220:
  for seg in sh.get_parts(a.intersection(yardLimit).difference(reserved)):
   if seg.geom_type=='LineString' and seg.length>6:geo['yard'].append([int(t.get('service')=='yard'),flat(seg.simplify(.4))])
 if t.get('highway') in ranks and 'tunnel' not in t:
  rank=ranks[t['highway']]
  if dist<[180,430,820][rank]:
   geo['roads'].append([int(np.clip(num(t,'lanes',rank+1),1,5)),rank,int('bridge' in t),round(dist),flat(a.simplify(1))])
 if len(c)<4 or c[0]!=c[-1]:continue
 p=Polygon(a).buffer(0).simplify(1)
 if p.geom_type!='Polygon' or p.area<35:continue
 if t.get('leisure')=='park' or t.get('landuse') in ['grass','forest']:
  if dist<550:
   for patch in sh.get_parts(p.difference(banks)):
    if patch.geom_type=='Polygon' and patch.area>25:
     geo['parks'].append(flat(patch.exterior)[:-2])
     geo['grass']+=tris(patch)
 if k=='258637347':
  geo['dome']=flat(p.centroid)+[num(t,'height',62)]
  continue
 if 'building' not in t or p.distance(line)<19 or t['building'] in ['roof','train_station','platform']:continue
 typ={'apartments':0,'residential':0,'commercial':1,'office':1}.get(t['building'],2)
 floors=int(num(t,'building:levels',([15,7,4][typ] if p.area>300 else 2+int(k)%3)))
 height=num(t,'height',round(floors*[3,3.9,3.3][typ],1))
 if dist>max(285,min(1200,height*16)) or height<2:continue
 # Hyundai Hometown 2, inside OSM residential way 565082140.
 if 252227181<=int(k)<=252227191:
  geo.setdefault('hometown',{})[t['name']]=len(geo['buildings'])
 if int(k) in landmarks:geo['landmarks'][k]=len(geo['buildings'])
 if k=='468404266':geo['hospitalIndex']=len(geo['buildings'])
 geo['buildings'].append([typ,floors,height,flat(orient(p).exterior)[:-2],8.1,round(dist)])
# Omit street fragments crossing the rail reserve at grade.
rails=[LineString(np.reshape(a,(-1,2))) for _,a in geo['yard']]
mask=sh.union_all([line.buffer(14)]+[l.buffer(6) for l in rails])
roads=[]
for lanes,rank,bridge,d,pts in geo['roads']:
 for seg in sh.get_parts(LineString(np.reshape(pts,(-1,2))).difference(mask)):
  if seg.geom_type=='LineString' and seg.length>4:roads.append([lanes,rank,bridge,d,flat(seg)])
geo['roads']=roads
# Internal drives, court and playgrounds of Hyundai Hometown 2.
geo['homeDrives']=[flat(shape(str(i))) for i in (252225432,*range(252225447,252225455))]
geo['homeYards']=[flat(shape(str(i)))[:-2] for i in (469044561,469044562,469046326,469046328)]
# Additional platform polygons for the detailed map.
geo['platforms']=[flat(shape(k)) for k,(t,c) in w.items() if t.get('railway')=='platform' and len(c)>3 and shape(k).distance(line)<80]
print({k:len(v) if isinstance(v,list) else v for k,v in geo.items()})
save('west',geo)
