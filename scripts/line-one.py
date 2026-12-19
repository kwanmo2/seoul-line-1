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
relation=16851104
members=next([str(m.ref) for m in r.members if m.type=='w']
 for r in o.FileProcessor(src,o.osm.RELATION).with_filter(o.filter.IdFilter([relation])))
w={}
water={}
ways=o.FileProcessor(src,o.osm.NODE|o.osm.WAY).with_locations()
ways=ways.with_filter(o.filter.EntityFilter(o.osm.WAY)).with_filter(o.filter.KeyFilter(
 'railway','building','highway','natural','landuse','leisure','waterway','public_transport','name','water'))
for way in ways:
 if not way.nodes:continue
 p=way.nodes[0].location
 if not p.valid():continue
 k=str(way.id)
 if 126.82<p.lon<126.936 and 37.476<p.lat<37.532:
  w[k]=[dict(way.tags),[(n.lon,n.lat) for n in way.nodes]]
 if k=='361035206':
  water[k]=[dict(way.tags),[(n.lon,n.lat) for n in way.nodes]]
rel=[k for k in members if k in w]
from pyproj import Transformer
proj=Transformer.from_crs(4326,5186,always_xy=True)
ref=np.array(proj.transform(126.891222,37.508815))
g,f=-.8901381402227727,.45569078476609937
rot=np.array([[g,f],[-f,g]])
origin=np.array([17333.16,-5774.38])
def xy(c):return (np.array(proj.transform(*np.array(c).T)).T-ref)@rot+origin
track=sh.line_merge(sh.MultiLineString([xy(w[k][1]) for k in rel]))
if track.coords[0][0]<track.coords[-1][0]: track=track.reverse()
import rasterio, re
from scipy.ndimage import gaussian_filter1d,minimum_filter,gaussian_filter

from shapely import orient_polygons as orient
from pathlib import Path
out=Path(__file__).resolve().parents[1]/'drive/data'
def save(name,data):
 (out/(name+'.json')).write_text(json.dumps(data,separators=(',',':')),encoding='utf8')
# The stop nodes correspond to the cab, not the platform centres.
st=np.array([4789.22,6121.22,7075.62,8503.67,9451.72,11127.84])
s=np.arange(-600,8101,5)
metres=np.interp(s,[-600,0,1300,2300,3700,4800,6300,8100],[st[0]-600,*st,st[-1]+1800])
points=gaussian_filter1d(sh.get_coordinates(sh.line_interpolate_point(track,metres)),5,axis=0,mode='nearest')
# Ease the deck up to Anyangcheon. The district floor in the game is 8.11.
z=gaussian_filter1d(np.interp(s,[0,1450,2040,2450,3200,4650,5200,6300],[10.4,9.7,15.6,15.6,9.9,9.8,11.7,10.3]),16)
width=np.full(s.shape,4.5)
for at in [2300,4800,6300]:
 t=np.clip((385-abs(s-at+96))/260,0,1)
 width+=10.1*t*t*(3-2*t)
save('gyeongin',np.round(np.column_stack([points,z,width]),3).tolist())
line=LineString(points)
def flat(p):return np.round(sh.get_coordinates(p),1).ravel().tolist()
def tris(p):
 return [v for a in sh.get_parts(sh.constrained_delaunay_triangles(p)) for v in flat(orient(a))[:6]]
def num(t,k,default):
 m=re.match(r'[0-9]+(?:\.\d+)?',t.get(k,''))
 return float(m[0]) if m else default
geo={k:[] for k in 'grass banks slopes parks buildings roads yard paths courts groves'.split()}
def shape(k):return LineString(xy(w[k][1]))

river=LineString(xy(water['361035206'][1])).buffer(34)
river=river.union(shape('835202026').buffer(12)).union(Polygon(shape('383310884')).buffer(0))
land=sh.box(10600,-12600,26700,1000)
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
x,y=np.meshgrid(np.arange(10000,27000,100),np.arange(-13000,2000,100))
grid=np.stack((x,y),axis=-1)
ll=proj.transform(*(((grid-origin)@rot.T+ref).reshape(-1,2).T),direction='INVERSE')
with rasterio.open(terrain) as dem:
 h=np.array(list(dem.sample(zip(*ll)))).reshape(x.shape)
h=gaussian_filter(minimum_filter(h,3),1)
d=sh.distance(sh.points(grid),line)
h=8+np.maximum(h-20,0)*np.clip((d-600)/450,0,1)
geo['terrain']=[170,150,10000,-13000,100,100,h.round().ravel().tolist()]
ranks={'motorway':2,'trunk':2,'primary':2,'secondary':1,'tertiary':1,'residential':0,'unclassified':0,'service':0}
# Reserve the full double-deck corridor through Guil, including the express pair.
reserved=line.buffer(11).union(LineString(points[480:685]).buffer(29))
banks=river.buffer(8)
for k,(t,c) in w.items():
 if len(c)<2:continue
 a=shape(k);dist=a.distance(line)
 if dist>1300:continue
 if t.get('railway')=='rail' and not t.get('tunnel') and dist<220:
  for seg in sh.get_parts(a.intersection(line.buffer(240)).difference(reserved)):
   if seg.length>6:geo['yard'].append([int(t.get('service')=='yard'),flat(seg.simplify(.4))])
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
 if k=='468404266':geo['hospitalIndex']=len(geo['buildings'])
 geo['buildings'].append([typ,floors,height,flat(orient(p).exterior)[:-2],8.1,round(dist)])
# Omit street fragments crossing the rail reserve at grade.
rails=[LineString(np.reshape(a,(-1,2))) for _,a in geo['yard']]
mask=sh.union_all([line.buffer(14)]+[l.buffer(6) for l in rails])
roads=[]
for lanes,rank,bridge,d,pts in geo['roads']:
 for seg in sh.get_parts(LineString(np.reshape(pts,(-1,2))).difference(mask)):
  if seg.length>4:roads.append([lanes,rank,bridge,d,flat(seg)])
geo['roads']=roads
# Internal drives, court and playgrounds of Hyundai Hometown 2.
geo['homeDrives']=[flat(shape(str(i))) for i in (252225432,*range(252225447,252225455))]
geo['homeYards']=[flat(shape(str(i)))[:-2] for i in (469044561,469044562,469046326,469046328)]
# Additional platform polygons for the detailed map.
geo['platforms']=[flat(shape(k)) for k,(t,c) in w.items() if t.get('railway')=='platform' and len(c)>3 and shape(k).distance(line)<80]
print({k:len(v) if isinstance(v,list) else v for k,v in geo.items()})
save('west',geo)
