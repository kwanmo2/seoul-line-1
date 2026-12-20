import {clamp} from './sim.js';

export const hospitalSite={center:[18358,8.11,5472.92],right:[-.273,0,-.962],front:[.962,0,-.273]};
export const sights=[
 {key:'hometown',name:'개봉 현대홈타운',s:1465,center:[20520,8.1,5280],roof:[20535,91,5322],color:'#79f2c1'},
 {key:'hospital',name:'구로 우리아이들병원',s:3490,center:hospitalSite.center,roof:[18358,68.5,5472.92],color:'#ffcb70'}
];

// Both sites are south of the railway. Measure distance in plan from
// the active cab, including the lateral separation at closest approach.
export function nearbySight(route,s,position=null){
 if(route.line!==1)return null;
 const east=(route.outbound?route.mirror-s:s)-(route.offset||0);
 for(const site of sights){
    if(route.branch&&site.key==='hometown')continue;
    const ahead=(route.outbound?-1:1)*(site.s-east);
    if(ahead>820||ahead< -170)continue;
    const distance=position?Math.hypot(position[0]-site.center[0],position[2]-site.center[2]):null;
    return {...site,ahead,distance,side:route.outbound?-1:1}
 }
 return null
}

// Follow the roof while it is in the windscreen. Pin a direction cue
// inside the safe area when the landmark moves out of the field of view.
export function markerPosition(site,VP,focused,width,height){
 const [x,y,z]=site.roof;
 const project=i=>VP[i]*x+VP[i+4]*y+VP[i+8]*z+VP[i+12];
 const depth=project(3);
 const u=depth>0?.5+.5*project(0)/depth:.5+site.side;
 const v=depth>0?.5-.5*project(1)/depth:0;
 const pad=Math.min(.48,Math.max(.14,102/width));
 if(focused){
    if(width<650)return {left:.5,top:.72,pinned:true};
    if(site.key==='hometown'&&height>540)return {left:.5,top:.23,pinned:true};
    return {left:.78,top:height<540?.49:.39,pinned:true}
 }
 const left=clamp(u,pad,1-pad);
 const floor=height<540?.51:width<650?.43:left<.29?.49:.38;
 const top=clamp(v-19/height,floor,.57);
 return {left,top,pinned:Math.abs(u-left)>.03||Math.abs(v-top)>.13}
}

export function sightMarker(button){
 const name=button.querySelector('b'),details=button.querySelector('small');
 return (site,VP,focused)=>{
    if(!site){button.hidden=true;return}
    const {left,top,pinned}=markerPosition(site,VP,focused,innerWidth,innerHeight);
    button.hidden=false;
    const fade=focused?1:clamp((820-site.ahead)/230,.6,1)*clamp((170+site.ahead)/80,.5,1);
    button.style.opacity=fade.toFixed(2);
    button.style.scale=String(.88+.12*fade);
    button.style.left=Math.round(left*innerWidth)+'px';button.style.top=Math.round(top*innerHeight)+'px';
    if(button.dataset.site!==site.key){
       button.dataset.site=site.key;
       button.style.setProperty('--accent',site.color);
       name.textContent=site.name
    }
    const side=site.side<0?'왼쪽':'오른쪽';
    const label=focused?'이전 시점  ·  X':side+'  ·  '+Math.round(site.distance/5)*5+' m  ·  보기';
    if(details.textContent!==label)details.textContent=label;
    button.classList.toggle('pinned',pinned);
    if(button.getAttribute('aria-pressed')!==String(focused))button.setAttribute('aria-pressed',String(focused))
 }
}
