// Field coordinates are in the two original artboards, in pixels.
// The outline keeps the actual coach pixels, including mirrors and wheel arches.
(() => {
'use strict';
const hero=document.querySelector('#hero'), canvas=document.querySelector('#scene');
const ctx=canvas.getContext('2d',{alpha:false});
const motion=document.querySelector('#motion');
const tall=matchMedia('(max-aspect-ratio:9/10)');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const {min,max,sin,cos,PI}=Math;
const art={
 wide:{
  x:1150,y:652,w:844,h:420, road:689, vanishing:2210,
  outline:`M814 321 Q824 282 843 271 L855 265 Q861 252 891 251 L896 256 Q982 238 1080 240 L1088 241 Q1108 228 1128 236 L1160 245 L1170 254 L1241 261 L1340 293 L1351 310 L1384 319 L1431 318 L1496 339 L1506 355 L1544 364 Q1566 372 1567 397 Q1574 465 1571 551 Q1572 564 1563 566 L1538 575 L1515 582 Q1514 608 1500 607 L1473 608 Q1468 615 1453 614 L1410 614 Q1402 614 1399 599 L1316 607 L1307 615 L1233 620 L1225 617 L1222 638 L1203 641 Q1198 651 1180 650 L1159 650 Q1148 649 1142 630 L1123 629 L1115 633 L1072 635 L932 634 Q924 654 911 654 L885 654 Q871 655 862 630 L785 628 Q776 593 779 544 L781 486 Q792 397 808 343 L768 339 Q748 345 753 355 L754 394 Q754 411 745 409 L734 408 Q726 409 729 386 L730 363 L735 349 Q741 316 783 317 Z`,
  rims:[[1192,593,13.8,31.8],[1467,572,8.8,23],[1500,569,8,22]],
  lights:[[797,601],[1027,599]], led:[[800,551],[1025,547]],
  markers:[[1149,597],[1264,589],[1347,582],[1435,574],[1523,566],[1563,559]],
  glass:'M836 294 Q960 271 1068 280 L1052 485 Q920 507 785 486 Q804 346 836 294Z M1099 271 L1561 382 L1568 472 L1114 442Z',
  shadow:[1167,637,433,29], win:[1270,385,120,109]
 },
 tall:{
  x:477,y:997,w:692,h:345,road:1030,vanishing:1370,
  outline:`M201 726 Q208 691 229 684 L240 681 Q248 665 274 669 L276 672 Q355 657 424 661 Q440 650 455 657 L491 667 L496 672 L552 677 L634 702 L641 718 L671 725 L707 725 L760 742 L767 756 L798 762 Q817 767 818 792 L822 868 L820 928 L798 939 L775 942 Q773 962 764 962 L743 962 L733 966 L693 967 Q684 966 681 955 L611 962 L600 969 L540 973 L536 971 L535 987 L523 989 Q519 997 508 996 L486 996 Q474 995 472 982 L423 985 L299 983 Q292 1000 281 999 L257 999 Q246 999 240 981 L178 977 Q171 962 173 909 L176 859 Q184 787 197 745 L165 743 Q148 746 151 757 L151 791 Q149 802 135 797 Q128 795 131 775 L133 749 Q138 716 201 726Z`,
  rims:[[511.5,951,11.9,26.5],[737,934,7.5,18.5],[764,930,6.6,18]],
  lights:[[189,956],[375,955]],led:[[191,917],[374,909]],
  markers:[[477,950],[570,946],[639,940],[710,933],[783,928],[811,922]],
  glass:'M220 702 Q326 685 405 696 L395 851 Q270 868 178 855 Q197 738 220 702Z M439 685 L812 778 L820 852 L449 825Z',
  shadow:[458,986,349,21],win:[572,777,97,86]
 }
};
let w,h,scale,anchor,base,gx,gy,sw,sh,plate,rider,edge,glass,layout,A,ratio,trees;
let visible=true,paused=reduced.matches,time=paused?4:0,last=0,frame=0,rev=0;
let px=0,py=0,dx=0,dy=0;
const cache={};
const image=src=>{const im=new Image();im.src='assets/'+src+'.webp';return im.decode().then(()=>im)};
function load(){
 const key=tall.matches?'tall':'wide';
 const ticket=++rev;
 if(key===layout)return size();
 cache[key]??=Promise.all([image('hills-'+key),image('coach-'+key)]);
 cache[key].then(images=>{
   if(rev!==ticket)return;
   [plate,rider]=images;
   A=art[key];layout=key;edge=new Path2D(A.outline);glass=new Path2D(A.glass);
   trees=roadsideLayer(key==='tall');
   size();start();
 });
}
function size(){
 if(!A)return;
 w=hero.clientWidth;h=hero.clientHeight;
 ratio=min(window.devicePixelRatio||1,2.5,Math.sqrt(2700000/(w*h)));
 canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
 const form=document.getElementById('booking'),compact=layout==='tall';
 const f=form.offsetTop;
 if(compact){
   const copy=document.querySelector('.copy'), t=copy.offsetTop+copy.offsetHeight;
   // Reserve road beneath the front axle and air above the bus, including short phones.
   const available=f-t;
   scale=min(w*.782/A.w,available*.67/A.h);
   anchor=w*.528;
   base=t+(.508*available-min(6,max(0,(250-available)*.21)))+A.h*scale*.5;
   motion.style.top=Math.round(f-motion.offsetHeight-max(8,h*.018))+'px';
   sw=w*1.022;sh=plate.height*max(w/plate.width*.8,min(w/plate.width*1.24,scale*1.025));
   gx=(w-sw)/2;
   gy=base-997*(sh/1774);
 }else{
   scale=min(w*.506/A.w,h*.494/A.h);
   anchor=w*.686;base=min(h*.697,f-max(19,h*.062));
   sw=w*1.022;sh=max(h*1.01,base/.692);
   gx=(w-sw)/2;gy=base-sh*(652/941);
   motion.style.removeProperty('top');
 }
 paint();
}
function layer(width,height){
 const c=document.createElement('canvas');c.width=width;c.height=height;return c;
}
// A soft-edged foreground layer at the side of the road. Use the trees in
// each plate, keeping both the ridgeline and the sunset at their original depth.
function roadsideLayer(small){
 const width=small?180:638,height=small?300:605;
 const c=layer(width,height),p=c.getContext('2d');
 p.drawImage(plate,0,small?638:0,width,height,0,0,width,height);
 p.globalCompositeOperation='destination-in';
 const horizontal=p.createLinearGradient(0,0,width,0);
 horizontal.addColorStop(0,'#0000');horizontal.addColorStop(.18,'#000');
 horizontal.addColorStop(.65,'#000');horizontal.addColorStop(1,'#0000');
 p.fillStyle=horizontal;p.fillRect(0,0,width,height);
 const fade=p.createLinearGradient(0,0,0,height);
 fade.addColorStop(0,small?'#0000':'#000');fade.addColorStop(.45,'#000');
 fade.addColorStop(.89,'#000');fade.addColorStop(.97,'#0000');
 p.fillStyle=fade;p.fillRect(0,0,width,height);
 return c;
}
function roadside(t,small){
 const width=trees.width;
 const period=small?2.35:3.1;
 ctx.save();
 for(let i=0;i<2;i++){
   const fraction=(t/period+i*.5+.25)%1;
   const x=width*(1.54*fraction-1);
   ctx.globalAlpha=(small?.54:.78)*Math.pow(sin(PI*fraction),2);
   ctx.drawImage(trees,x,small?640:0);
 }
 ctx.restore();
}
// A feathered light sprite keeps highlights soft on high density displays.
const glows=new Map();
function glow(x,y,rx,ry,color,opacity,tilt=0){
 let sprite=glows.get(color);
 if(!sprite){
   sprite=layer(256,256);const c=sprite.getContext('2d');
   const g=c.createRadialGradient(128,128,0,128,128,128);
   g.addColorStop(0,color);g.addColorStop(.22,color+'a1');g.addColorStop(.54,color+'38');g.addColorStop(1,color+'00');
   c.fillStyle=g;c.fillRect(0,0,256,256);glows.set(color,sprite);
 }
 ctx.save();ctx.globalAlpha=min(1,max(0,opacity));ctx.translate(x,y);if(tilt)ctx.rotate(tilt);
 ctx.drawImage(sprite,-rx,-ry,rx*2,ry*2);ctx.restore();
}
let seed=5324;
const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const brush=Array.from({length:142},()=>[rand(),rand(),rand()]);
// A translating road in perspective. Each stripe has a fixed world-space length.
// Camera travels along the lane with the coach, so the road recedes to the right.
function highway(t,small){
 const W=plate.width,H=plate.height,v=A.vanishing,vy=small?864:495;
 const slope=small?.165:.164;
 const line=small?1100:857;
 const roadY=x=>(small?1009:718)-x*(small?.088:.082);
 ctx.save();
 ctx.beginPath();ctx.moveTo(0,roadY(0));ctx.lineTo(W,roadY(W));ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.closePath();ctx.clip();
 // Shade the road, leaving a thin wet shoulder next to the guardrail.
 const wash=ctx.createLinearGradient(0,roadY(0),29,roadY(0)+224);
 wash.addColorStop(0,'#18284000');wash.addColorStop(.19,'#1c2d468c');wash.addColorStop(.38,'#243853dc');wash.addColorStop(.7,'#142339ed');wash.addColorStop(1,'#0b16285a');
 ctx.fillStyle=wash;ctx.fillRect(0,0,W,H);
 for(const [z,y,k] of brush){
    const p=(z+t*(.88+.25*y))%1;
    const depth=1/(.84+p*(small?2.33:3.45));
    const x=v-v*depth;
    const yy=vy+(line+((y-.42)*401)-vy)*depth;
    if(x< -220||x>W+220||yy>H)continue;
    glow(x,yy,(48+125*k)*depth,max(.7,k*3.1*depth),k>.6?'#adc2d7':'#08121e',.14+k*.12,-Math.atan((yy-vy)/(v-x)));
 }
 const project=z=>v-v/z;
 // White road paint and reflector studs. Each strip narrows with distance.
 for(let i=0;i<6;i++){
    const z=.36+i*.74+(t*.985)%.74;
    const x0=project(z),x1=project(z+.246);
    if(x1<0||x0>W*.965)continue;
    const yy=x=>line-slope*x;
    const g=ctx.createLinearGradient(x0,0,x1,0);
    g.addColorStop(0,'#ffffff00');g.addColorStop(.13,'#d4dfeb74');g.addColorStop(.9,'#f4ede2b3');g.addColorStop(1,'#ebf2ff00');
    ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x0,yy(x0));ctx.lineTo(x1,yy(x1));ctx.lineTo(x1,yy(x1)+8/(z+.24));ctx.lineTo(x0,yy(x0)+8/z);ctx.fill();
    glow(x1,yy(x1)-4,23/z,3/z,'#fff2cf',.78,-slope);
 }
 ctx.restore();
 // The supports and reflectors recede behind the bus along the road axis.
 const rY=small?949:604;
 for(let i=0;i<20;i++){
   const z=.97+i*.082+(t*.86)%.082,x=project(z);
   if(x<0||x>W*.65)continue;
   const y=rY-x*(small?.04:.034);
   glow(x,y+33/z,25/z,53/z,'#040b0f',.73);
   glow(x-4/z,y+8/z,60/z,3/z,'#d1d3de',.28,-.04);
 }
 for(let i=0;i<10;i++){
   const z=.75+i*.334+(t*.86)%.334,x=project(z);
   if(x<0||x>W*.92)continue;
   const y=rY-x*(small?.04:.034);
   glow(x,y,45/z,4/z,'#ff9644',.52,-.04);glow(x,y,12/z,2/z,'#fff3d9',.94,-.04);
 }
}
function coach(t,dolly,small){
 const k=small?.82:1;
 const travel=(1-dolly);
 const ax=anchor+scale*(travel*76*k+sin(t*.71)*13*k+dx*5);
 const ay=base+scale*(-travel*10*k-sin(t*.71)*1.14*k+dy*1.4);
 const d=scale*(1-.11*travel+.012*sin(.56*t));
 ctx.save();
 ctx.translate(ax,ay);ctx.scale(d,d);ctx.translate(-A.x,-A.y);
 const [sx,sy,sr,sh]=A.shadow;
 glow(sx,sy+10,sr*1.22,sh*1.45,'#020407',1,-.113);
 glow(sx,sy+8,sr*1.12,sh,'#020306',1,-.113);
 glow(sx+154*k,sy-10*k,sr*.78,sh*.76,'#010407',.96,-.136);
 glow(sx-181*k,sy+18*k,sr*.73,sh*.83,'#000407',.9,-.08);
 A.rims.forEach(([x,y,rx,ry])=>glow(x-6,y+ry*1.74,rx*6,ry*.37,'#02040a',1,-.112));
 glow(A.lights[0][0]+98*k,sy+23*k,106*k,14*k,'#02050b',.98,-.11);
 ctx.globalCompositeOperation='screen';
 for(const [x,y] of A.lights){
   const yy=y+83*k;
   glow(x-7,yy+27*k,88*k,135*k,'#ff9951',.84,-.03);
   glow(x-9,yy+7*k,41*k,70*k,'#ffc683',.89,-.045);
   glow(x-11,yy,31*k,13*k,'#ffce91',.99,-.12);
   for(let j=0;j<25;j++){
     const yy2=yy+((j*7)%160)*k;
     const phase=sin(j*41.2+t*12);
     glow(x-12+17*phase,yy2,(22+17*sin(j*12+t*6))*k,2.45*k,'#ffd495',(.68-j*.021)*(.72+.22*phase),-.17);
   }
 }
 for(const [x,y] of A.markers)glow(x,y+91*k,12*k,70*k,'#ff6c17',.52+sin(t*7+x)*.13);
 ctx.globalCompositeOperation='source-over';
 // Suspension compresses a few millimetres. Wheel centres stay fixed on the ground.
 const lift=k*(sin(5.7*t)*.9+sin(11*t)*.29+sin(2.08*t)*1.2);
 ctx.save();ctx.translate(0,lift);ctx.clip(edge);
 const left=small?126:725,top=small?650:230;
 ctx.drawImage(rider,left,top,A.w+16,A.h+9,left,top,A.w+16,A.h+9);
 ctx.save();ctx.clip(glass);ctx.globalCompositeOperation='screen';
 const phase=(t%4.6)/4.6;
 const pos=left+phase*(A.w+450)-225;
 glow(pos,top+188*k,106*k,331*k,'#9fd3ee',.23,.27);
 glow(pos-60*k,top+188*k,9*k,276*k,'#c6e8ff',.09,.27);
 glow(...A.win,'#ff9143',.15+.055*sin(2.25*t));
 ctx.restore();ctx.restore();
 // Rotate each hub in its own wheel plane. The ellipse is its projection as
 // seen from the front three-quarter tracking camera. Keep the specular light fixed.
 const theta=-t*22;
 for(const [x,y,rx,ry] of A.rims){
    ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);
    ctx.beginPath();ctx.arc(0,0,1,0,2*PI);ctx.clip();
    ctx.rotate(theta);
    for(const opacity of [1,.38,.24]){
      ctx.globalAlpha=opacity;
      ctx.drawImage(rider,x-rx,y-ry,rx*2,ry*2,-1,-1,2,2);ctx.rotate(.135);
    }
    ctx.restore();
    glow(x-rx*.5,y-ry*.66,rx*.55,ry*.58,'#ffd4a9',.3,.25);
 }
 ctx.globalCompositeOperation='screen';
 for(const [x,y] of A.lights){
   glow(x,y+lift,65*k,43*k,'#ff983f',.45+.17*sin(1.84*t));
   glow(x,y+lift,29*k,13*k,'#ffddad',.79);
   glow(x-13*k,y+lift,93*k,1.85*k,'#ffce9a',.44,-.02);
 }
 for(const [x,y] of A.led)glow(x,y+lift,75*k,20*k,'#c5ebff',.18+.13*cos(1.7*t),-.05);
 ctx.restore();
}
function paint(){
 if(!A)return;
 const t=time, small=layout==='tall';
 const dolly=1-Math.pow(1-min(1,t/2.55),3.5);
 ctx.setTransform(ratio,0,0,ratio,0,0);
 ctx.fillStyle='#061629';ctx.fillRect(0,0,w,h);
 ctx.save();
 const shift=(small?1.5:min(w*.006,7))*sin(t*.32)+dx*1.15;
 ctx.translate(gx+shift,gy+dy*1.5);ctx.scale(sw/plate.width,sh/plate.height);
 if(gy> -4)ctx.drawImage(plate,0,0,plate.width,1,0,-plate.height,plate.width,plate.height+1);
 ctx.drawImage(plate,0,0);
 roadside(t,small);
 if(gy+sh<h+4)ctx.drawImage(plate,0,plate.height-1,plate.width,1,0,plate.height-1,plate.width,plate.height);
 highway(t,small);
 ctx.globalCompositeOperation='screen';
 if(small)glow(741,596,304,138,'#ffa24a',.16+.08*sin(t*.73));
 else{
   glow(1467,189,350,93,'#ff9144',.15+.08*sin(t*.73));
   glow(801+90*sin(t*.28),230,330,52,'#b0cee6',.115,.13);
 }
 ctx.restore();
 coach(t,dolly,small);
}
function render(now){
 frame=0;
 if(paused||document.hidden||!A)return;
 if(!last)last=now;
 const elapsed=now-last;
 if(elapsed>=1000/60-1){
   time+=min(elapsed*.001,.066);last=now;
   dx+=(px-dx)*.055;dy+=(py-dy)*.055;
   paint();
 }
 frame=requestAnimationFrame(render);
}
function start(){
 if(frame)cancelAnimationFrame(frame);
 frame=0;last=0;
 if(visible&&A&&!paused&&!document.hidden)frame=requestAnimationFrame(render);
 const label=paused?'Play animation':'Pause animation';
 motion.setAttribute('aria-label',label);motion.title=label;
 motion.querySelector('use').setAttribute('href',paused?'#play':'#pause');
}
motion.addEventListener('click',()=>{paused=!paused;start()});
reduced.addEventListener('change',()=>{paused=reduced.matches;start()});
document.addEventListener('visibilitychange',start);
hero.addEventListener('pointermove',e=>{
 if(e.pointerType==='mouse'&&!paused){px=2*e.clientX/w-1;py=2*e.clientY/h-1}
});
hero.addEventListener('pointerleave',()=>{px=py=0});
tall.addEventListener('change',load);
new ResizeObserver(size).observe(hero);
document.fonts.ready.then(size);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;start()}).observe(hero);
start();load();
})();
