'use strict';
/* Línea de tiempo animada de la historia del atomismo (se usa dentro de las clases de 8°) */
function historiaAtomismo(box){
  var W=1664,H=590,G=480,DF='font-family:Domine,Georgia,serif',NF='font-family:Nunito Sans,Arial,sans-serif';
  var SC=[
   {d:8,c:'Hace más de 2400 años, en la antigua Grecia, Leucipo y su discípulo Demócrito se hacían una gran pregunta.'},
   {d:7,c:'¿De qué está hecha la materia? No tenían microscopios ni laboratorios: solo podían observar y razonar.'},
   {d:10,c:'Imaginaron cortar una piedra por la mitad, luego otra vez, y otra… ¿se podría dividir para siempre?'},
   {d:10,c:'Concluyeron que no: debía existir una partícula mínima. Demócrito la llamó átomo, que significa «indivisible».'},
   {d:10,c:'Propusieron que todo está hecho de átomos: eternos, indivisibles, de distintas formas y en movimiento en el vacío.'},
   {d:9,c:'Según su idea, la forma en que los átomos se unen y se mueven explicaría las propiedades de cada material.'},
   {d:9,c:'Era solo una idea filosófica, sin experimentos. Más de 2000 años después, Dalton la retomó con base científica.'}
  ];
  var s=0,t=0,playing=true,raf=0,last=0,alive=true,dots='';
  for(var i=0;i<SC.length;i++) dots+='<span class="hs-dot" data-i="'+i+'" style="width:26px;height:26px;border-radius:50%;background:#cbd5e1;cursor:pointer;display:inline-block"></span>';
  var bs='font:800 32px Nunito Sans,Arial,sans-serif;background:#13233a;color:#fff;border:0;border-radius:14px;padding:8px 26px;cursor:pointer';
  box.style.cssText+=';display:flex;flex-direction:column;gap:16px;flex:1;min-height:0';
  box.innerHTML='<div style="flex:1;min-height:0;border-radius:24px;overflow:hidden;box-shadow:0 4px 18px rgba(19,35,58,.18);background:#fff"><svg class="hs-svg" preserveAspectRatio="xMidYMid slice" viewBox="0 0 '+W+' '+H+'" style="width:100%;height:100%;display:block"></svg></div>'+
   '<div class="hs-cap" style="background:#13233a;color:#f3f5f7;border-radius:20px;padding:20px 36px;font:600 41px/1.3 Nunito Sans,Arial,sans-serif;min-height:112px;display:flex;align-items:center"></div>'+
   '<div style="display:flex;align-items:center;gap:16px"><button class="hs-b" data-h="prev" style="'+bs+'">⏮</button><button class="hs-b" data-h="play" style="'+bs+';min-width:210px">⏸ Pausa</button><button class="hs-b" data-h="next" style="'+bs+'">⏭</button><span style="flex:1"></span><span style="display:flex;gap:12px;align-items:center">'+dots+'</span><span class="hs-n" style="font:800 32px Nunito Sans,Arial,sans-serif;color:#1b2733;min-width:150px;text-align:right"></span></div>';
  var svg=box.querySelector('.hs-svg'), cap=box.querySelector('.hs-cap'), pb=box.querySelector('[data-h=play]'), nn=box.querySelector('.hs-n');
  function ez(x){ x=Math.max(0,Math.min(1,x)); return x*x*(3-2*x); }
  function cl(x,a,b){ return Math.max(a,Math.min(b,x)); }
  function T(x,y,sz,col,txt,anc,extra){ return '<text x="'+x+'" y="'+y+'" font-size="'+sz+'" fill="'+col+'" text-anchor="'+(anc||'middle')+'" '+(extra||'')+'>'+txt+'</text>'; }
  function person(x,y,tun,trim,name,sub,face,walk,gest,sc){
    sc=sc||0.85; var leg=walk?Math.sin(walk*9)*16:0, g=gest?Math.sin(gest*4)*14:0;
    var o='<g transform="translate('+x+','+y+') scale('+(face*sc)+','+sc+')">';
    o+='<line x1="-14" y1="-70" x2="'+(-14+leg)+'" y2="0" stroke="#7a5230" stroke-width="13" stroke-linecap="round"/><line x1="14" y1="-70" x2="'+(14-leg)+'" y2="0" stroke="#7a5230" stroke-width="13" stroke-linecap="round"/>';
    o+='<line x1="-30" y1="-175" x2="-42" y2="-118" stroke="#f1c27d" stroke-width="12" stroke-linecap="round"/>';
    o+='<polygon points="-36,-195 36,-195 52,-66 -52,-66" fill="'+tun+'"/><rect x="-52" y="-84" width="104" height="18" fill="'+trim+'"/>';
    o+='<line x1="30" y1="-175" x2="'+(58+g)+'" y2="'+(-135-g)+'" stroke="#f1c27d" stroke-width="12" stroke-linecap="round"/>';
    o+='<circle cx="0" cy="-228" r="33" fill="#f1c27d"/><path d="M-33,-232 Q-30,-268 0,-266 Q30,-268 33,-232 Q20,-250 0,-248 Q-20,-250 -33,-232Z" fill="#adb5bd"/>';
    o+='<path d="M-24,-214 Q0,-170 24,-214 Q10,-200 0,-200 Q-10,-200 -24,-214Z" fill="#eef0f2"/>';
    o+='<circle cx="12" cy="-232" r="3.5" fill="#222"/></g>';
    o+=T(x,y+40,30,'#13233a',name,'middle','font-weight="800" style="'+NF+'"');
    if(sub) o+=T(x,y+74,24,'#475569',sub,'middle','style="'+NF+'"');
    return o;
  }
  function sky(temple){
    var o='<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9ed0f5"/><stop offset="1" stop-color="#fff1d6"/></linearGradient></defs><rect width="'+W+'" height="'+H+'" fill="url(#sk)"/>';
    o+='<circle cx="1480" cy="105" r="95" fill="#ffe9a8" opacity=".55"/><circle cx="1480" cy="105" r="58" fill="#ffd43b"/>';
    o+='<path d="M0,'+(G-70)+' Q300,'+(G-170)+' 620,'+(G-80)+' T1250,'+(G-110)+' T'+W+','+(G-60)+' L'+W+','+G+' L0,'+G+'Z" fill="#cfe3b4"/>';
    if(temple){ var x0=700; o+='<polygon points="'+(x0-20)+','+(G-190)+' '+(x0+300)+','+(G-190)+' '+(x0+140)+','+(G-270)+'" fill="#efe3c6" stroke="#d3c19a" stroke-width="4"/>'; for(var k=0;k<6;k++) o+='<rect x="'+(x0+k*52)+'" y="'+(G-185)+'" width="30" height="185" fill="#f7eed9" stroke="#d3c19a" stroke-width="3"/>'; o+='<rect x="'+(x0-20)+'" y="'+(G-12)+'" width="340" height="12" fill="#d3c19a"/>'; }
    o+='<rect x="0" y="'+G+'" width="'+W+'" height="'+(H-G)+'" fill="#e9d8a6"/><line x1="0" y1="'+G+'" x2="'+W+'" y2="'+G+'" stroke="#c9b27a" stroke-width="4"/>';
    return o;
  }
  var LEU=['#f8f9fa','#4c6ef5'], DEM=['#e8a07a','#c2410c'];
  function f1(t){
    var a=ez(t/4.5), xl=140+(620-140)*a, xd=1520+(1050-1520)*a, w=t<4.5?t:0;
    var o=sky(true)+person(xl,G,LEU[0],LEU[1],'Leucipo','siglo V a. C.',1,w,0)+person(xd,G,DEM[0],DEM[1],'Demócrito','c. 460 – 370 a. C.',-1,w,0);
    o+=T(60,70,40,'#13233a','Antigua Grecia · siglo V a. C.','start','font-weight="800" style="'+DF+'"');
    return o;
  }
  function f2(t){
    var o=sky(true)+person(620,G,LEU[0],LEU[1],'Leucipo','siglo V a. C.',1,0,t)+person(1050,G,DEM[0],DEM[1],'Demócrito','c. 460 – 370 a. C.',-1,0,t+1);
    var b=ez(t/1.2);
    o+='<g transform="translate(832,'+(135)+') scale('+b+')" opacity="'+b+'"><ellipse cx="0" cy="0" rx="330" ry="105" fill="#fff" stroke="#13233a" stroke-width="5"/><circle cx="-110" cy="118" r="14" fill="#fff" stroke="#13233a" stroke-width="4"/><circle cx="-135" cy="150" r="9" fill="#fff" stroke="#13233a" stroke-width="4"/>'+T(0,-20,46,'#13233a','¿De qué está hecha','middle','font-weight="800" style="'+DF+'"')+T(0,38,46,'#13233a','la materia?','middle','font-weight="800" style="'+DF+'"')+'</g>';
    var items=[['#868e96','piedra'],['#339af0','agua'],['#37b24d','planta'],['#f76707','fuego']];
    for(var i=0;i<4;i++){ var k=ez((t-1.6-i*0.9)/0.6); if(k<=0) continue; var x=[130,320,1340,1530][i], y=330;
      o+='<g transform="translate('+x+','+y+') scale('+k+')">';
      if(i==0) o+='<polygon points="-34,20 -20,-26 20,-30 40,12 10,30" fill="#868e96" stroke="#495057" stroke-width="4"/>';
      if(i==1) o+='<path d="M0,-38 Q34,6 0,32 Q-34,6 0,-38Z" fill="#339af0" stroke="#1c7ed6" stroke-width="4"/>';
      if(i==2) o+='<rect x="-6" y="0" width="12" height="34" fill="#7a5230"/><circle cx="0" cy="-12" r="30" fill="#37b24d" stroke="#2b8a3e" stroke-width="4"/>';
      if(i==3) o+='<path d="M0,-40 Q34,-2 20,26 Q0,40 -20,26 Q-34,-2 0,-40Z" fill="#fd7e14" stroke="#e8590c" stroke-width="4"/><path d="M0,-12 Q14,8 0,26 Q-14,8 0,-12Z" fill="#ffd43b"/>';
      o+=T(0,62,26,'#13233a',items[i][1],'middle','font-weight="700" style="'+NF+'"')+'</g>'; }
    return o;
  }
  function f3(t){
    var lv=t<1.5?0:t<3.5?1:t<5.5?2:t<7.5?3:4, t0=[0,1.5,3.5,5.5,7.5][lv];
    var o=sky(false)+person(300,G,LEU[0],LEU[1],'Leucipo','',1,0,0,0.8)+person(1360,G,DEM[0],DEM[1],'Demócrito','',-1,0,0,0.8);
    var cols=Math.pow(2,Math.ceil(lv/2)), rows=Math.pow(2,Math.floor(lv/2)), WW=380,HH=250, gap=ez((t-t0)/0.7)*(lv>0?10:0), cx=832, cy=310;
    var pw=(WW-gap*(cols-1))/cols, ph=(HH-gap*(rows-1))/rows;
    for(var r=0;r<rows;r++) for(var c=0;c<cols;c++){ var x=cx-WW/2+c*(pw+gap), y=cy-HH/2+r*(ph+gap);
      o+='<rect x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+pw.toFixed(1)+'" height="'+ph.toFixed(1)+'" rx="'+Math.min(10,pw/4).toFixed(1)+'" fill="#adb5bd" stroke="#495057" stroke-width="'+(lv>2?2:4)+'"/>'; }
    if(lv>0 && t-t0<0.5){ var k=1-(t-t0)/0.5; var vert=(lv%2==1); o+= vert? '<line x1="'+cx+'" y1="'+(cy-HH/2-30)+'" x2="'+cx+'" y2="'+(cy+HH/2+30)+'" stroke="#e03131" stroke-width="6" stroke-dasharray="14 10" opacity="'+k+'"/>' : '<line x1="'+(cx-WW/2-30)+'" y1="'+cy+'" x2="'+(cx+WW/2+30)+'" y2="'+cy+'" stroke="#e03131" stroke-width="6" stroke-dasharray="14 10" opacity="'+k+'"/>'; }
    var n=Math.pow(2,lv); o+=T(832,90,56,'#13233a',n===1?'1 piedra':n+' trozos','middle','font-weight="800" style="'+DF+'"');
    o+=T(832,150,36,'#495057',lv>=4?'¿y si seguimos cortando…?':'¿se puede seguir cortando?','middle','style="'+NF+'"');
    return o;
  }
  function f4(t){
    var o='<rect width="'+W+'" height="'+H+'" fill="#13233a"/>';
    for(var i=1;i<=5;i++) o+='<circle cx="832" cy="170" r="'+(i*70+((t*20)%70))+'" fill="none" stroke="#2c4a6e" stroke-width="2" opacity="'+(0.5-i*0.07)+'"/>';
    var g=ez(t/3), r=6+g*60, pul=1+Math.sin(t*3)*0.05*g;
    o+='<circle cx="832" cy="150" r="'+(r*1.7*pul)+'" fill="#ffa94d" opacity=".18"/><circle cx="832" cy="150" r="'+(r*pul)+'" fill="#868e96" stroke="#f3f5f7" stroke-width="5"/>';
    o+=T(60,60,34,'#9fb3c8','Zoom a la partícula más pequeña…','start','style="'+NF+'"');
    var a1=ez((t-3.2)/0.8); o+=T(832,360,120,'#f3f5f7','ÁTOMO','middle','font-weight="800" opacity="'+a1+'" style="'+DF+'"');
    var a2=ez((t-5.2)/0.8); o+=T(832,420,44,'#ffa94d','«a» = sin     ·     «tomo» = corte','middle','font-weight="700" opacity="'+a2+'" style="'+NF+'"');
    var a3=ez((t-7.2)/0.8); o+=T(832,490,52,'#f3f5f7','= indivisible','middle','font-weight="800" opacity="'+a3+'" style="'+DF+'"');
    return o;
  }
  var COLS=['#ffa94d','#74c0fc','#8ce99a','#ff8787','#da77f2','#ffd43b'];
  function shape(k,x,y,sz,rot,col){
    var tr='translate('+x.toFixed(1)+','+y.toFixed(1)+') rotate('+rot.toFixed(0)+')', st=' fill="'+col+'" stroke="#fff" stroke-width="3"/>';
    if(k==0) return '<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+sz+'"'+st;
    if(k==1) return '<polygon transform="'+tr+'" points="0,'+(-sz*1.2)+' '+(sz*1.1)+','+(sz*.8)+' '+(-sz*1.1)+','+(sz*.8)+'"'+st;
    if(k==2) return '<rect transform="'+tr+'" x="'+(-sz)+'" y="'+(-sz)+'" width="'+(sz*2)+'" height="'+(sz*2)+'" rx="4"'+st;
    var p=[];for(var j=0;j<6;j++){ p.push((Math.cos(j*Math.PI/3)*sz*1.1).toFixed(1)+','+(Math.sin(j*Math.PI/3)*sz*1.1).toFixed(1)); }
    return '<polygon transform="'+tr+'" points="'+p.join(' ')+'"'+st;
  }
  function f5(t){
    var o='<rect width="'+W+'" height="'+H+'" fill="#0b1626"/>';
    for(var s2=0;s2<40;s2++){ o+='<circle cx="'+((s2*397)%W)+'" cy="'+((s2*211)%H)+'" r="'+(1+s2%3)+'" fill="#fff" opacity="'+(0.25+0.2*Math.sin(t*2+s2))+'"/>'; }
    for(var i=0;i<22;i++){ var cx=120+((i*397)%1424), cy=170+((i*211)%300), ax=60+(i%5)*20, ay=40+(i%3)*25, w=1+(i%4)*0.25;
      o+=shape(i%4,cx+ax*Math.sin(0.9*t*w+i),cy+ay*Math.sin(0.7*t*w+i*1.7),22+(i%3)*5,t*40*((i%3)-1),COLS[i%6]); }
    var ch=['Eternos','Indivisibles','De distintas formas','En movimiento en el vacío'], x=50;
    for(var j=0;j<4;j++){ var wd=ch[j].length*21+56, a=ez((t-0.8-j*2)/0.6);
      o+='<g opacity="'+a+'"><rect x="'+x+'" y="26" width="'+wd+'" height="62" rx="31" fill="#13233a" stroke="#ffa94d" stroke-width="4"/>'+T(x+wd/2,68,32,'#f3f5f7',ch[j],'middle','font-weight="800" style="'+NF+'"')+'</g>'; x+=wd+22; }
    return o;
  }
  function f6(t){
    var o='<rect width="'+W+'" height="'+H+'" fill="#eef2f7"/>', P=[{x:42,t:'Agua',s:'átomos lisos que se deslizan'},{x:582,t:'Piedra',s:'átomos que se traban entre sí'},{x:1122,t:'Aire',s:'átomos muy separados y veloces'}];
    for(var p=0;p<3;p++){ var x0=P[p].x; o+='<rect x="'+x0+'" y="24" width="500" height="380" rx="22" fill="#fff" stroke="#cbd5e1" stroke-width="4"/>';
      if(p==0){ for(var i=0;i<20;i++){ var c=i%5,r=(i/5)|0; o+='<circle cx="'+(x0+90+c*80+14*Math.sin(t*1.6+i))+'" cy="'+(110+r*80+14*Math.cos(t*1.3+i*2))+'" r="30" fill="#74c0fc" stroke="#1c7ed6" stroke-width="3"/>'; } }
      if(p==1){ for(var i2=0;i2<20;i2++){ var c2=i2%5,r2=(i2/5)|0; o+='<rect x="'+(x0+64+c2*80+3*Math.sin(t*9+i2))+'" y="'+(80+r2*80+3*Math.cos(t*8+i2*2))+'" width="52" height="52" rx="6" fill="#adb5bd" stroke="#495057" stroke-width="3"/>'; } }
      if(p==2){ for(var i3=0;i3<6;i3++){ var xx=x0+250+190*Math.sin(t*(1.1+i3*0.23)+i3*1.9), yy=214+140*Math.sin(t*(0.9+i3*0.31)+i3*2.4); o+='<circle cx="'+cl(xx,x0+32,x0+468).toFixed(1)+'" cy="'+yy.toFixed(1)+'" r="22" fill="#96f2d7" stroke="#0ca678" stroke-width="3"/>'; } }
      o+=T(x0+250,452,52,'#13233a',P[p].t,'middle','font-weight="800" style="'+DF+'"')+T(x0+250,500,30,'#475569',P[p].s,'middle','style="'+NF+'"'); }
    return o;
  }
  function f7(t){
    var o='<rect width="'+W+'" height="'+H+'" fill="#fffaf0"/>', x1=220,x2=1400,y=270, pr=ez((t-0.8)/5.5);
    o+='<line x1="'+x1+'" y1="'+y+'" x2="'+x2+'" y2="'+y+'" stroke="#cbd5e1" stroke-width="10" stroke-dasharray="4 20" stroke-linecap="round"/><line x1="'+x1+'" y1="'+y+'" x2="'+(x1+(x2-x1)*pr)+'" y2="'+y+'" stroke="#ffa94d" stroke-width="12" stroke-linecap="round"/>';
    o+='<circle cx="'+x1+'" cy="'+y+'" r="30" fill="#4c6ef5" stroke="#fff" stroke-width="6"/>';
    o+=T(x1,150,56,'#13233a','c. 450 a. C.','middle','font-weight="800" style="'+DF+'"')+T(x1,205,34,'#4c6ef5','Leucipo y Demócrito','middle','font-weight="800" style="'+NF+'"')+T(x1,365,30,'#475569','Idea de átomo:','middle','style="'+NF+'"')+T(x1,405,30,'#475569','filosofía, sin experimentos','middle','style="'+NF+'"');
    var dx=x1+(x2-x1)*pr, yr=-450+pr*2258, lab=yr<0?Math.round(-yr)+' a. C.':Math.round(yr);
    o+='<circle cx="'+dx+'" cy="'+y+'" r="20" fill="#ffa94d" stroke="#fff" stroke-width="5"/>'+(pr<0.96?T(dx,y-44,40,'#e8590c',lab,'middle','font-weight="800" style="'+NF+'"'):'');
    var a=ez((t-3.2)/0.8); o+=T((x1+x2)/2,y+110,46,'#13233a','Más de 2000 años después…','middle','font-weight="800" opacity="'+a+'" style="'+DF+'"');
    var k=ez((t-6.2)/0.6); o+='<g opacity="'+k+'"><circle cx="'+x2+'" cy="'+y+'" r="30" fill="#2b8a3e" stroke="#fff" stroke-width="6"/>'+T(x2,150,56,'#13233a','1808','middle','font-weight="800" style="'+DF+'"')+T(x2,205,34,'#2b8a3e','John Dalton','middle','font-weight="800" style="'+NF+'"')+T(x2,365,30,'#475569','Primer modelo atómico','middle','style="'+NF+'"')+T(x2,405,30,'#475569','con base científica','middle','style="'+NF+'"')+'</g>';
    return o;
  }
  var FR=[f1,f2,f3,f4,f5,f6,f7];
  function labels(){ cap.textContent=SC[s].c; nn.textContent='Escena '+(s+1)+' de '+SC.length; box.querySelectorAll('.hs-dot').forEach(function(d,i){ d.style.background=i===s?'#ffa94d':(i<s?'#13233a':'#cbd5e1'); }); }
  function go(i){ s=Math.max(0,Math.min(SC.length-1,i)); t=0; labels(); }
  function setPlay(v){ playing=v; pb.textContent=v?'⏸ Pausa':(s===SC.length-1&&t>=SC[s].d?'↻ Repetir':'▶ Reproducir'); }
  function loop(ts){ if(!alive) return; var dt=last?Math.min(0.1,(ts-last)/1000):0; last=ts;
    if(playing){ t+=dt; if(t>=SC[s].d){ if(s<SC.length-1){ go(s+1); } else { t=SC[s].d; setPlay(false); } } }
    svg.innerHTML=FR[s](Math.min(t,SC[s].d)); raf=requestAnimationFrame(loop); }
  box.querySelector("[data-h=prev]").onclick=function(){ go(s-(t>2?0:1)); setPlay(true); };
  box.querySelector("[data-h=next]").onclick=function(){ go(s+1); setPlay(true); };
  pb.onclick=function(){ if(!playing&&s===SC.length-1&&t>=SC[s].d){ go(0); setPlay(true); } else setPlay(!playing); };
  box.querySelectorAll('.hs-dot').forEach(function(d){ d.onclick=function(){ go(parseInt(d.getAttribute('data-i'),10)); setPlay(true); }; });
  labels(); raf=requestAnimationFrame(loop);
  return function stop(){ alive=false; cancelAnimationFrame(raf); };
}
