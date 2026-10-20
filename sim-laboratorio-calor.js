'use strict';
/* Simulador: laboratorio virtual del equilibrio térmico */
function laboratorioCalor(box){
  var CAP=350, KC=0.25, LF=334, CW=4.18, TR=20, KAIR=0.0003, TAU=15;
  var INK='#13233a';
  box.innerHTML=
   '<div class="lv-wrap">'+
    '<div class="lv-main"><div class="lv-scene"><svg id="lvS" viewBox="10 96 740 392" role="img" aria-label="Mesa de laboratorio con hervidor, tazas, hielo, termómetros y cronómetro"></svg><div class="lv-over" id="lvO" hidden></div></div><p class="lv-status" id="lvM" aria-live="polite"></p></div>'+
    '<aside class="lv-side">'+
      '<div class="lv-box"><h4>Cronómetro</h4><div class="lv-sw" id="lvT">00:00</div><div class="lv-btns"><button class="lv-b pri" id="lvGo">Iniciar</button><button class="lv-b" id="lvRs">Reiniciar</button></div></div>'+
      '<div class="lv-box"><h4>Velocidad del tiempo</h4><div class="lv-seg" id="lvSp"><button data-v="0">Pausa</button><button data-v="1">1×</button><button data-v="10" class="on">10×</button><button data-v="30">30×</button></div></div>'+
      '<div class="lv-box"><h4>Hervidor: <span id="lvK">1000</span> mL · verter</h4><div class="lv-seg" id="lvQ"><button data-q="50">50</button><button data-q="100" class="on">100</button><button data-q="150">150</button><button data-q="200">200</button></div><button class="lv-b" id="lvFill" hidden>Rellenar hervidor</button></div>'+
      '<div class="lv-box lv-tab"><h4>Tabla de resultados</h4><div class="lv-tbl" id="lvTb"></div><button class="lv-b pri" id="lvNote">Anotar medición</button></div>'+
      '<div class="lv-btns"><button class="lv-b" id="lvGr">Gráfico</button><button class="lv-b" id="lvRv">Revisar</button><button class="lv-b" id="lvNew">De nuevo</button></div>'+
    '</aside></div>';
  var svg=box.querySelector('#lvS'), msgEl=box.querySelector('#lvM'), ov=box.querySelector('#lvO'), tbl=box.querySelector('#lvTb');
  var st;
  function init(){
    st={speed:10,qty:100,kettle:1000,sw:{run:false,t:0,used:false},world:0,rows:[],pour:null,drag:null,
      kt:{id:'kt',x:85,y:325},
      cups:{A:{x:285,w:0,T:TR,hot:0,iceBefore:false,iceEver:0,melt:null},B:{x:500,w:0,T:TR,hot:0,iceBefore:false,iceEver:0,melt:null}},
      ice:[{id:'i1',loc:'tray',x:0,y:0,hx:62,hy:430,m:25,cup:null},{id:'i2',loc:'tray',x:0,y:0,hx:118,hy:430,m:25,cup:null}],
      th:[{id:'t1',x:630,y:332,hx:630,hy:332,r:TR,loc:'air',cup:null,ice:null,col:'#e03131'},{id:'t2',x:700,y:332,hx:700,hy:332,r:TR,loc:'air',cup:null,ice:null,col:'#1c7ed6'}],
      f:{kettle:false,ice:{}}};
    msg('Arrastra los objetos para armar el experimento. Puedes hacerlo en el orden que quieras.');
    ov.hidden=true; syncUI(); drawTable();
  }
  function msg(t){ msgEl.textContent=t; }
  function $(id){ return box.querySelector(id); }
  function clamp(v,a,b){ return Math.max(a,Math.min(b,v)); }
  function fmt(s){ s=Math.floor(s); var m=Math.floor(s/60), r=s%60; return (m<10?'0':'')+m+':'+(r<10?'0':'')+r; }
  function iceIn(k){ return st.ice.filter(function(o){ return o.loc==='cup'&&o.cup===k; }); }
  function ysurf(c){ return 358-126*Math.min(c.w/CAP,.96); }
  function hw(y){ return 54+12*(362-y)/137; }
  function iceSize(o){ return Math.max(7,34*Math.pow(Math.max(o.m,0)/25,1/3)); }
  function iceXY(o){
    if(o.loc==='tray') return {x:o.hx,y:o.hy};
    if(o.loc==='cup'){ var c=st.cups[o.cup], l=iceIn(o.cup), i=l.indexOf(o), s=iceSize(o); return {x:c.x-26+i*30, y:c.w>0?ysurf(c)-s*0.3:358-s/2}; }
    return {x:o.x,y:o.y};
  }
  function lerp(a,b,t){ return Math.round(a+(b-a)*t); }
  function wcol(T){ var t=clamp(T/100,0,1); return 'rgb('+lerp(116,255,t)+','+lerp(192,107,t)+','+lerp(252,107,t)+')'; }
  function tgtOf(th){
    if(th.loc==='kettle') return 100;
    if(th.loc==='ice') return 0;
    if(th.loc==='cup'){ var c=st.cups[th.cup]; if(c.w>0) return c.T; return iceIn(th.cup).length?0:TR; }
    return TR;
  }
  function readCup(k){ for(var i=0;i<st.th.length;i++){ if(st.th[i].loc==='cup'&&st.th[i].cup===k) return st.th[i].r; } return null; }

  /* ---- física ---- */
  function phys(h){
    st.world+=h; if(st.sw.run) st.sw.t+=h;
    ['A','B'].forEach(function(k){
      var c=st.cups[k]; if(c.w<=0) return;
      var l=iceIn(k);
      if(l.length){
        var M=0; l.forEach(function(o){ M+=o.m; });
        var P=KC*l.length*Math.max(0,c.T), Q=Math.min(P*h,M*LF), dm=Q/LF;
        var E=c.w*CW*c.T-Q; c.w+=dm; c.T=E/(c.w*CW);
        l.forEach(function(o){ o.m-=dm*o.m/M; if(o.m<0.4){ o.m=0; o.loc='gone'; } });
        if(!iceIn(k).length&&c.melt===null){ c.melt=st.world; }
      }
      c.T+=(TR-c.T)*KAIR*h;
    });
    st.th.forEach(function(th){
      th.r+=(tgtOf(th)-th.r)*(1-Math.exp(-h/TAU));
      if(th.loc==='kettle'&&Math.abs(th.r-100)<1) st.f.kettle=true;
      if(th.loc==='ice'&&th.ice&&Math.abs(th.r)<1) st.f.ice[th.ice]=true;
    });
  }
  function pourStep(dr){
    var p=st.pour; if(!p) return; var c=st.cups[p.cup], dv=Math.min(p.left,150*dr);
    c.T=(c.w*c.T+dv*100)/(c.w+dv); c.w+=dv; c.hot+=dv; p.left-=dv;
    if(c.w>CAP){ c.hot-=(c.w-CAP); c.w=CAP; msg('¡Se derramó agua! La taza solo guarda '+CAP+' mL.'); }
    if(p.left<=0.01){ st.pour=null; }
  }

  /* ---- dibujo ---- */
  function cubeSVG(o,drag){
    var p=iceXY(o), s=iceSize(o);
    return '<g data-id="'+o.id+'" style="cursor:grab"><rect x="'+(p.x-s/2-8)+'" y="'+(p.y-s/2-8)+'" width="'+(s+16)+'" height="'+(s+16)+'" fill="transparent"/><rect x="'+(p.x-s/2)+'" y="'+(p.y-s/2)+'" width="'+s+'" height="'+s+'" rx="'+Math.max(3,s/6)+'" fill="#d0ebff" fill-opacity=".92" stroke="#1c7ed6" stroke-width="3"/><path d="M'+(p.x-s/2+5)+' '+(p.y-s/2+7)+' l'+(s/4)+' -'+(s/10)+'" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>';
  }
  function cupSVG(k){
    var c=st.cups[k], cx=c.x, s='', ys=ysurf(c);
    if(c.w>0){ var w=hw(ys); s+='<polygon points="'+(cx-w+3)+','+ys+' '+(cx+w-3)+','+ys+' '+(cx+51)+',358 '+(cx-51)+',358" fill="'+wcol(c.T)+'" fill-opacity=".85"/>'; }
    s+='<path d="M'+(cx-66)+',225 L'+(cx-54)+',362 L'+(cx+54)+',362 L'+(cx+66)+',225" fill="none" stroke="#343a40" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>';
    s+='<path d="M'+(cx+63)+',248 h16 q10 0 10 12 v18 q0 12 -10 12 h-10" fill="none" stroke="#343a40" stroke-width="5"/>';
    [100,200,300].forEach(function(v){ var y=358-126*v/CAP, w=hw(y); s+='<line x1="'+(cx-w)+'" x2="'+(cx-w+12)+'" y1="'+y+'" y2="'+y+'" stroke="#343a40" stroke-width="3"/><text x="'+(cx-w-6)+'" y="'+(y+5)+'" text-anchor="end" font-size="16" font-weight="800" fill="'+INK+'">'+v+'</text>'; });
    s+='<text x="'+(cx-hw(232)-6)+'" y="228" text-anchor="end" font-size="15" font-weight="800" fill="'+INK+'">mL</text>';
    if(c.w>0&&c.T>55){ for(var i=0;i<3;i++){ var sx=cx-24+i*24; s+='<path d="M'+sx+',212 q8,-10 0,-20 q-8,-10 0,-20" fill="none" stroke="#adb5bd" stroke-width="4" stroke-linecap="round" opacity="'+clamp((c.T-55)/40,.25,.9)+'"/>'; } }
    s+='<text x="'+cx+'" y="398" text-anchor="middle" font-size="24" font-weight="800" fill="'+INK+'">Taza '+k+'</text>';
    if(c.melt!==null) s+='<text x="'+cx+'" y="424" text-anchor="middle" font-size="17" font-weight="800" fill="#2b8a3e">Hielo derretido</text>';
    return s;
  }
  function kettleSVG(){
    var k=st.kt, pour=st.pour, x=k.x, y=k.y, rot=0;
    if(pour){ var c=st.cups[pour.cup]; x=c.x-95; y=190; rot=28; }
    var g='<g data-id="kt" style="cursor:grab" transform="translate('+x+','+y+') rotate('+rot+')"><rect x="-52" y="-44" width="104" height="90" fill="transparent"/>'+
      '<path d="M-46,-24 q0,-26 46,-26 q46,0 46,26 v52 q0,18 -18,18 h-56 q-18,0 -18,-18 z" fill="#ced4da" stroke="#343a40" stroke-width="4"/>'+
      '<path d="M44,-6 L74,-34 L68,-42 L40,-26" fill="#ced4da" stroke="#343a40" stroke-width="4" stroke-linejoin="round"/>'+
      '<path d="M-46,-14 q-22,0 -22,22 t22,22" fill="none" stroke="#343a40" stroke-width="6"/>'+
      '<ellipse cx="0" cy="-52" rx="12" ry="5" fill="#868e96"/>';
    if(!pour){ for(var i=0;i<2;i++){ g+='<path d="M'+(-10+i*20)+',-62 q7,-9 0,-18 q-7,-9 0,-18" fill="none" stroke="#adb5bd" stroke-width="4" stroke-linecap="round"/>'; } }
    g+='</g>';
    if(!pour) g+='<text x="'+x+'" y="'+(y-102)+'" text-anchor="middle" font-size="19" font-weight="800" fill="'+INK+'">Agua hirviendo</text>';
    else { var cc=st.cups[pour.cup]; g+='<line x1="'+(cc.x-15)+'" y1="196" x2="'+(cc.x-15)+'" y2="'+Math.max(ysurf(cc),205)+'" stroke="#a5d8ff" stroke-width="9" stroke-linecap="round"/>'; }
    return g;
  }
  function thSVG(th){
    var x=th.x,y=th.y,top=y-100, by=th.id==='t2'?36:0, h=clamp((th.r+10)/120*92,4,92);
    return '<g data-id="'+th.id+'" style="cursor:grab"><rect x="'+(x-18)+'" y="'+(top-6)+'" width="36" height="124" fill="transparent"/>'+
      '<rect x="'+(x-7)+'" y="'+top+'" width="14" height="100" rx="7" fill="#fff" stroke="#343a40" stroke-width="3"/>'+
      '<rect x="'+(x-3)+'" y="'+(y-h)+'" width="6" height="'+h+'" fill="'+th.col+'"/>'+
      '<circle cx="'+x+'" cy="'+y+'" r="11" fill="'+th.col+'" stroke="#343a40" stroke-width="3"/>'+
      '<rect x="'+(x-40)+'" y="'+(top-36-by)+'" width="80" height="30" rx="8" fill="#fff" stroke="'+th.col+'" stroke-width="3"/>'+
      '<text x="'+x+'" y="'+(top-14-by)+'" text-anchor="middle" font-size="18" font-weight="800" fill="'+INK+'">'+th.r.toFixed(1)+' °C</text></g>';
  }
  function render(){
    var s='<rect width="760" height="480" fill="#f8f9fa"/><rect y="366" width="760" height="114" fill="#f1e4c3"/><line x1="0" x2="760" y1="366" y2="366" stroke="#c9b48a" stroke-width="4"/>';
    s+='<rect x="30" y="398" width="140" height="58" rx="8" fill="#e7f5ff" stroke="#1c7ed6" stroke-width="3"/><text x="100" y="474" text-anchor="middle" font-size="19" font-weight="800" fill="'+INK+'">Hielo</text>';
    s+='<rect x="604" y="350" width="120" height="16" rx="4" fill="#ced4da" stroke="#868e96" stroke-width="2"/>';
    s+=cupSVG('A')+cupSVG('B');
    st.ice.forEach(function(o){ if(o.loc!=='gone'&&o.loc!=='drag') s+=cubeSVG(o); });
    s+=kettleSVG();
    st.ice.forEach(function(o){ if(o.loc==='drag') s+=cubeSVG(o); });
    st.th.forEach(function(th){ s+=thSVG(th); });
    svg.innerHTML=s;
    $('#lvT').textContent=fmt(st.sw.t); $('#lvK').textContent=Math.round(st.kettle);
    $('#lvFill').hidden=st.kettle>0;
  }
  function syncUI(){
    $('#lvGo').textContent=st.sw.run?'Detener':'Iniciar';
    box.querySelectorAll('#lvSp button').forEach(function(b){ b.classList.toggle('on',+b.getAttribute('data-v')===st.speed); });
    box.querySelectorAll('#lvQ button').forEach(function(b){ b.classList.toggle('on',+b.getAttribute('data-q')===st.qty); });
  }
  function drawTable(){
    var h='<table><thead><tr><th>Tiempo</th><th>Taza A (°C)</th><th>Taza B (°C)</th><th></th></tr></thead><tbody>';
    st.rows.forEach(function(r,i){ h+='<tr><td>'+fmt(r.t)+'</td><td>'+(r.a===null?'—':r.a.toFixed(1))+'</td><td>'+(r.b===null?'—':r.b.toFixed(1))+'</td><td><button data-del="'+i+'" aria-label="Borrar fila">×</button></td></tr>'; });
    h+='</tbody></table>'; tbl.innerHTML=h; tbl.scrollTop=tbl.scrollHeight;
  }

  /* ---- arrastrar ---- */
  function pt(e){ var m=svg.getScreenCTM(); var p=svg.createSVGPoint(); p.x=e.clientX; p.y=e.clientY; return p.matrixTransform(m.inverse()); }
  function find(id){ if(id==='kt') return st.kt; var a=st.ice.concat(st.th); for(var i=0;i<a.length;i++) if(a[i].id===id) return a[i]; return null; }
  function cupAt(p){ var best=null,bd=1e9; ['A','B'].forEach(function(k){ var c=st.cups[k], d=Math.abs(p.x-c.x); if(d<85&&p.y>190&&p.y<390&&d<bd){ best=k; bd=d; } }); return best; }
  svg.addEventListener('pointerdown',function(e){
    if(st.pour||!ov.hidden) return;
    var el=e.target.closest&&e.target.closest('[data-id]'); if(!el) return;
    var o=find(el.getAttribute('data-id')); if(!o) return;
    var p=pt(e);
    if(o.id.charAt(0)==='i'){ var q=iceXY(o); o.x=q.x; o.y=q.y; o.loc='drag'; o.cup=null; }
    if(o.id.charAt(0)==='t'){ o.loc='drag'; o.cup=null; o.ice=null; }
    st.drag={o:o,dx:o.x-p.x,dy:o.y-p.y};
    try{ svg.setPointerCapture(e.pointerId); }catch(err){}
    e.preventDefault();
  });
  svg.addEventListener('pointermove',function(e){
    if(!st.drag) return; var p=pt(e), o=st.drag.o;
    o.x=clamp(p.x+st.drag.dx,10,750); o.y=clamp(p.y+st.drag.dy,40,470);
  });
  function endDrag(e){
    if(!st.drag) return; var o=st.drag.o, p=pt(e); st.drag=null;
    if(o.id==='kt'){ dropKettle(o,p); return; }
    if(o.id.charAt(0)==='i'){ dropIce(o,p); return; }
    dropTh(o,p);
  }
  svg.addEventListener('pointerup',endDrag);
  svg.addEventListener('pointercancel',endDrag);
  function dropKettle(o,p){
    var c=cupAt(p), home={x:85,y:325}, far=Math.hypot(p.x-home.x,p.y-home.y)>130;
    o.x=home.x; o.y=home.y;
    if(c){
      if(st.kettle<=0){ msg('El hervidor está vacío. Presiona «Rellenar hervidor».'); return; }
      var amt=Math.min(st.qty,st.kettle); st.kettle-=amt;
      var cu=st.cups[c]; if(iceIn(c).length) cu.iceBefore=true;
      st.pour={cup:c,left:amt};
      msg('Vertiste '+amt+' mL de agua hirviendo en la taza '+c+'.');
    } else if(far){
      var a2=Math.min(st.qty,st.kettle); st.kettle-=a2; msg('Se derramó agua hirviendo sobre la mesa. Cuidado: el agua hirviendo quema.');
    }
  }
  function dropIce(o,p){
    var c=cupAt(p);
    if(c&&iceIn(c).length<3){
      o.loc='cup'; o.cup=c; var cu=st.cups[c]; cu.iceEver++; if(cu.w<=0) cu.iceBefore=true;
      msg('Pusiste un hielo en la taza '+c+'.'); return;
    }
    if(Math.hypot(p.x-85,p.y-310)<75){ o.loc='gone'; msg('El hielo cayó al hervidor y se derritió.'); return; }
    if(p.x<185&&p.y>385){ o.loc='tray'; return; }
    o.loc='table'; o.x=clamp(p.x,20,740); o.y=clamp(p.y,395,455);
  }
  function dropTh(o,p){
    var c=cupAt(p), idx=st.th.indexOf(o);
    if(c){ o.loc='cup'; o.cup=c; o.x=st.cups[c].x+(idx?24:-24); o.y=338; msg('Termómetro dentro de la taza '+c+'. Espera unos segundos para que marque bien.'); return; }
    if(Math.hypot(p.x-85,p.y-310)<75){ o.loc='kettle'; o.x=97; o.y=330; msg('Termómetro en el agua hirviendo. Espera unos segundos para que marque bien.'); return; }
    for(var i=0;i<st.ice.length;i++){ var cb=st.ice[i]; if(cb.loc==='gone'||cb.loc==='cup'||cb.loc==='drag') continue; var q=iceXY(cb); if(Math.hypot(p.x-q.x,p.y-q.y)<38){ o.loc='ice'; o.ice=cb.id; o.x=q.x+14; o.y=q.y+12; msg('Termómetro tocando el hielo. Espera unos segundos para que marque bien.'); return; } }
    o.loc='air'; o.x=clamp(p.x,20,740); o.y=clamp(p.y,150,350);
  }

  /* ---- panel ---- */
  $('#lvGo').onclick=function(){ st.sw.run=!st.sw.run; if(st.sw.run) st.sw.used=true; syncUI(); };
  $('#lvRs').onclick=function(){ st.sw.run=false; st.sw.t=0; syncUI(); };
  box.querySelectorAll('#lvSp button').forEach(function(b){ b.onclick=function(){ st.speed=+b.getAttribute('data-v'); syncUI(); }; });
  box.querySelectorAll('#lvQ button').forEach(function(b){ b.onclick=function(){ st.qty=+b.getAttribute('data-q'); syncUI(); }; });
  $('#lvFill').onclick=function(){ st.kettle=1000; msg('Hervidor lleno otra vez.'); };
  $('#lvNote').onclick=function(){
    var a=readCup('A'), b=readCup('B');
    st.rows.push({t:st.sw.t,a:a,b:b,w:st.world}); drawTable();
    msg('Anotaste la medición en '+fmt(st.sw.t)+' del cronómetro.'+((a===null||b===null)?' Una taza no tenía termómetro.':''));
  };
  tbl.addEventListener('click',function(e){ var d=e.target.getAttribute&&e.target.getAttribute('data-del'); if(d!==null&&d!==undefined){ st.rows.splice(+d,1); drawTable(); } });
  $('#lvNew').onclick=function(){ init(); };
  function overlay(html){ ov.innerHTML='<button class="lv-b pri" id="lvX" style="align-self:flex-end;flex:none">Volver al laboratorio</button>'+html; ov.hidden=false; $('#lvX').onclick=function(){ ov.hidden=true; }; }
  $('#lvGr').onclick=function(){
    var pts=st.rows.filter(function(r){ return r.a!==null||r.b!==null; });
    if(pts.length<2){ overlay('<p style="font:800 24px system-ui;color:'+INK+'">Anota al menos 2 mediciones con termómetros dentro de las tazas para ver el gráfico.</p>'); return; }
    var tmax=Math.max(60,Math.ceil(Math.max.apply(null,st.rows.map(function(r){return r.t;}))/60)*60), W=700,H=360,L=70,R=20,T=20,B=56;
    function X(t){ return L+(W-L-R)*t/tmax; } function Y(v){ return T+(H-T-B)*(1-v/100); }
    var g='<div style="flex:1;min-height:0"><svg viewBox="0 0 '+W+' '+H+'" style="width:100%;height:100%">';
    [0,25,50,75,100].forEach(function(v){ g+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+Y(v)+'" y2="'+Y(v)+'" stroke="#ced4da"/><text x="'+(L-8)+'" y="'+(Y(v)+6)+'" text-anchor="end" font-size="18" font-weight="800" fill="'+INK+'">'+v+'</text>'; });
    var nt=Math.min(10,Math.round(tmax/60)); for(var i=0;i<=nt;i++){ var tt=tmax*i/nt; g+='<text x="'+X(tt)+'" y="'+(H-30)+'" text-anchor="middle" font-size="18" font-weight="800" fill="'+INK+'">'+(Math.round(tt/6)/10)+'</text>'; }
    g+='<line x1="'+L+'" x2="'+L+'" y1="'+T+'" y2="'+(H-B)+'" stroke="#343a40" stroke-width="3"/><line x1="'+L+'" x2="'+(W-R)+'" y1="'+(H-B)+'" y2="'+(H-B)+'" stroke="#343a40" stroke-width="3"/>';
    g+='<text x="'+((L+W-R)/2)+'" y="'+(H-6)+'" text-anchor="middle" font-size="19" font-weight="800" fill="'+INK+'">Tiempo (minutos)</text><text x="18" y="'+((T+H-B)/2)+'" transform="rotate(-90 18 '+((T+H-B)/2)+')" text-anchor="middle" font-size="19" font-weight="800" fill="'+INK+'">Temperatura (°C)</text>';
    [['a','#1c7ed6','Taza A'],['b','#e8590c','Taza B']].forEach(function(sr,si){
      var d=st.rows.filter(function(r){ return r[sr[0]]!==null; }).sort(function(p,q){return p.t-q.t;});
      if(d.length){ g+='<polyline fill="none" stroke="'+sr[1]+'" stroke-width="4" points="'+d.map(function(r){ return X(r.t)+','+Y(r[sr[0]]); }).join(' ')+'"/>'; d.forEach(function(r){ g+='<circle cx="'+X(r.t)+'" cy="'+Y(r[sr[0]])+'" r="6" fill="'+sr[1]+'"/>'; }); }
      g+='<rect x="'+(L+16+si*150)+'" y="'+(T+4)+'" width="26" height="8" fill="'+sr[1]+'"/><text x="'+(L+48+si*150)+'" y="'+(T+14)+'" font-size="19" font-weight="800" fill="'+INK+'">'+sr[2]+'</text>';
    });
    overlay('<h3 style="margin:0;font:800 26px system-ui;color:'+INK+'">Gráfico de mis resultados</h3>'+g+'</svg></div>');
  };
  $('#lvRv').onclick=function(){
    var A=st.cups.A,B=st.cups.B, ck=[];
    function add(ok,t,d){ ck.push({ok:ok,t:t,d:d}); }
    add(st.f.kettle,'Medí la temperatura del agua hirviendo','Termómetro en el hervidor hasta que marcó bien.');
    add(!!(st.f.ice.i1&&st.f.ice.i2),'Medí la temperatura de los dos cubos de hielo','Un termómetro tocando cada hielo.');
    add(A.hot>0&&B.hot>0&&Math.abs(A.hot-B.hot)>5,'Eché distinta cantidad de agua hirviendo en cada taza','A: '+Math.round(A.hot)+' mL · B: '+Math.round(B.hot)+' mL');
    add(A.iceEver>0&&B.iceEver>0,'Sumergí un hielo en cada taza','Taza A: '+A.iceEver+' · Taza B: '+B.iceEver);
    add(!A.iceBefore&&!B.iceBefore&&A.iceEver>0&&B.iceEver>0,'Eché el agua antes de poner el hielo','El hielo debe entrar a un agua que ya está caliente.');
    add(st.sw.used,'Usé el cronómetro','Sirve para medir el tiempo de cada medición.');
    var okT=st.rows.length>=4; for(var i=1;i<st.rows.length;i++){ var dt=st.rows[i].t-st.rows[i-1].t; if(dt<45||dt>75) okT=false; }
    add(okT,'Anoté la temperatura cada 1 minuto','Mediciones anotadas: '+st.rows.length);
    add(st.rows.length>0&&st.rows.every(function(r){ return r.a!==null&&r.b!==null; }),'Había termómetro en las dos tazas al anotar','Cada fila debe tener las dos temperaturas.');
    add(A.melt!==null&&B.melt!==null,'El hielo se derritió en las dos tazas','Hay que esperar a que se igualen las temperaturas.');
    var lastW=st.rows.length?st.rows[st.rows.length-1].w:-1, mm=Math.max(A.melt===null?1e9:A.melt,B.melt===null?1e9:B.melt);
    add(A.melt!==null&&B.melt!==null&&lastW>=mm-60,'Seguí anotando hasta el equilibrio térmico','Última medición cerca de cuando se derritió el hielo.');
    var n=ck.filter(function(c){return c.ok;}).length;
    var h='<h3 style="margin:0;font:800 26px system-ui;color:'+INK+'">Revisión de mi experimento: '+n+' de '+ck.length+'</h3><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">';
    ck.forEach(function(c){ h+='<div style="display:flex;gap:10px;align-items:flex-start;border:2px solid '+(c.ok?'#2b8a3e':'#e03131')+';border-radius:10px;padding:6px 10px;background:'+(c.ok?'#ebfbee':'#fff5f5')+'"><span style="flex:none;font:800 26px system-ui;color:'+(c.ok?'#2b8a3e':'#e03131')+'">'+(c.ok?'✔':'✘')+'</span><span style="font:800 17px/1.25 system-ui;color:'+INK+'">'+c.t+'<br><span style="font-weight:700;font-size:15px">'+c.d+'</span></span></div>'; });
    h+='</div>';
    if(A.melt!==null&&B.melt!==null) h+='<p style="margin:0;font:800 19px/1.3 system-ui;color:'+INK+';background:#fff3bf;border-radius:10px;padding:8px 12px">Mira tus datos: el agua caliente se enfrió y el hielo se calentó hasta derretirse. El calor fluyó del objeto caliente al frío hasta igualar la temperatura.</p>';
    overlay(h);
  };

  var raf, last=performance.now();
  function frame(now){
    var dr=Math.min(.1,(now-last)/1000); last=now;
    pourStep(dr);
    var ds=dr*st.speed; if(ds>0){ var n=Math.max(1,Math.ceil(ds)), h=ds/n; for(var i=0;i<n;i++) phys(h); }
    render(); raf=requestAnimationFrame(frame);
  }
  window.__lv=function(){ return st; };
  init(); raf=requestAnimationFrame(frame);
  return function stop(){ cancelAnimationFrame(raf); };
}
