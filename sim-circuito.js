'use strict';
/* Simulador: transformaciones de la energía eléctrica (tablero libre) */
function circuitoEnergia(box){
  var W=840,H=520;
  var TY={
    b1:{n:'Pila 1,5 V',v:1.5,w:84,h:40,col:'#ffd43b',bat:1}, b2:{n:'Pila 4,5 V',v:4.5,w:112,h:52,col:'#ffa94d',bat:1}, b3:{n:'Pila 9 V',v:9,w:140,h:64,col:'#ff8787',bat:1},
    sw:{n:'Interruptor',w:96}, lamp:{n:'Ampolleta',w:96,load:1}, heater:{n:'Calefactor',w:96,load:1}, motor:{n:'Ventilador',w:96,load:1}, buzzer:{n:'Timbre',w:96,load:1}
  };
  var ORDER=['b1','b2','b3','cable','sw','lamp','heater','motor','buzzer'];
  var NAMES={cable:'Cable',sw:'Interruptor',lamp:'Ampolleta',heater:'Calefactor',motor:'Ventilador',buzzer:'Timbre',b1:'Pila 1,5 V',b2:'Pila 4,5 V',b3:'Pila 9 V'};
  var ENS=[['L','Lumínica','#f59f00'],['T','Térmica','#e8590c'],['K','Cinética','#2b8a3e'],['S','Sonora','#7048e8']];
  var MAP={lamp:{L:1,T:.5},heater:{T:1},motor:{K:1},buzzer:{S:1}};
  function ico(k){
    var s='<svg viewBox="0 0 60 40">';
    if(k==='b1') s+='<rect x="20" y="13" width="20" height="14" rx="3" fill="#ffd43b" stroke="#343a40" stroke-width="2"/><rect x="40" y="18" width="4" height="4" fill="#343a40"/>';
    if(k==='b2') s+='<rect x="13" y="10" width="32" height="20" rx="4" fill="#ffa94d" stroke="#343a40" stroke-width="2"/><rect x="45" y="17" width="5" height="6" fill="#343a40"/>';
    if(k==='b3') s+='<rect x="6" y="6" width="44" height="28" rx="5" fill="#ff8787" stroke="#343a40" stroke-width="2"/><rect x="50" y="16" width="6" height="8" fill="#343a40"/>';
    if(k==='cable') s+='<path d="M8,28 Q30,2 52,28" fill="none" stroke="#343a40" stroke-width="5" stroke-linecap="round"/><path d="M8,28 Q30,2 52,28" fill="none" stroke="#e8975a" stroke-width="2" stroke-linecap="round"/><circle cx="8" cy="28" r="4" fill="#fff" stroke="#343a40" stroke-width="2"/><circle cx="52" cy="28" r="4" fill="#fff" stroke="#343a40" stroke-width="2"/>';
    if(k==='sw') s+='<circle cx="12" cy="28" r="4" fill="#343a40"/><circle cx="48" cy="28" r="4" fill="#343a40"/><line x1="12" y1="28" x2="40" y2="10" stroke="#343a40" stroke-width="4" stroke-linecap="round"/>';
    if(k==='lamp') s+='<circle cx="30" cy="17" r="12" fill="#fff3bf" stroke="#868e96" stroke-width="2.5"/><path d="M25,26 L27,17 L30,22 L33,17 L35,26" fill="none" stroke="#e8590c" stroke-width="2"/><rect x="25" y="29" width="10" height="6" rx="1" fill="#868e96"/>';
    if(k==='heater') s+='<rect x="12" y="8" width="36" height="24" rx="4" fill="#dee2e6" stroke="#495057" stroke-width="2.5"/>'+[14,20,26].map(function(y){return '<line x1="17" y1="'+y+'" x2="43" y2="'+y+'" stroke="#e03131" stroke-width="3" stroke-linecap="round"/>';}).join('');
    if(k==='motor') s+='<circle cx="30" cy="20" r="16" fill="#fff" stroke="#868e96" stroke-width="2.5"/>'+[0,90,180,270].map(function(a){return '<ellipse cx="30" cy="11" rx="4" ry="9" fill="#51cf66" stroke="#2b8a3e" stroke-width="1.5" transform="rotate('+(a+30)+' 30 20)"/>';}).join('')+'<circle cx="30" cy="20" r="2.5" fill="#495057"/>';
    if(k==='buzzer') s+='<path d="M16,30 Q16,10 30,6 Q44,10 44,30 Z" fill="#ffd43b" stroke="#868e96" stroke-width="2.5"/><circle cx="30" cy="34" r="3.5" fill="#868e96"/>';
    return s+'</svg>';
  }
  var side='<div class="fc-box"><h4>Materiales</h4><div class="ce-pal">'+ORDER.map(function(k){ return '<button class="btn2" data-k="'+k+'">'+ico(k)+'<span>'+NAMES[k]+'</span></button>'; }).join('')+'</div><p class="fc-note" style="margin:0">Arrastra al tablero · suelta aquí para quitar</p></div>'+
    '<div class="fc-box"><h4>Energías obtenidas <span id="ceN" style="margin-left:auto;color:var(--acc)"></span></h4><div class="ce-en">'+ENS.map(function(e){ return '<div data-e="'+e[0]+'"><i style="background:'+e[2]+'"></i><b>'+e[1]+'</b><em></em></div>'; }).join('')+'</div></div>'+
    '<div class="fc-btns"><button class="btn2" id="ceR">Reiniciar</button></div>';
  box.innerHTML=simShell('ceS','0 0 '+W+' '+H,'Tablero para armar circuitos eléctricos con pilas, cables, interruptor y receptores',side);
  var svg=box.querySelector('#ceS'), msg=box.querySelector('.fc-status'), cnt=box.querySelector('#ceN'), panel=box.querySelector('.fc-side');
  svg.style.touchAction='none'; svg.style.userSelect='none';
  var parts=[], wires=[], sel='', drag=null, nid=1, dirty=true, an=null, seen={}, t=0, last=0, raf=0, alive=true, snapC=null, msgKey='';
  /* ---------- geometría ---------- */
  function ext(p){ return TY[p.k].w/2+8; }
  function termPos(p,i){ return [p.x+(i?1:-1)*ext(p),p.y]; }
  function pos(id,dep){ dep=dep||0; if(dep>8) return [0,0];
    var m=id.match(/^(p\d+):([01])$/); if(m){ var p=parts.filter(function(q){return q.id===m[1];})[0]; return p?termPos(p,+m[2]):[0,0]; }
    var w=wires.filter(function(q){return q.id===id.slice(0,-1);})[0]; if(!w) return [0,0]; var e=id.slice(-1)==='a'?w.a:w.b; return e.att?pos(e.att,dep+1):[e.x,e.y]; }
  function wireOf(id){ return wires.filter(function(q){return q.id===id.slice(0,-1);})[0]; }
  function endOf(id){ var w=wireOf(id); return id.slice(-1)==='a'?w.a:w.b; }
  function joints(){ var T=[], r=[]; parts.forEach(function(p){ [0,1].forEach(function(i){ T.push([p.id+':'+i,termPos(p,i),p.id]); }); });
    for(var i=0;i<T.length;i++) for(var j=i+1;j<T.length;j++){ if(T[i][2]!==T[j][2]&&Math.hypot(T[i][1][0]-T[j][1][0],T[i][1][1]-T[j][1][1])<4) r.push([T[i][0],T[j][0]]); } return r; }
  function partSnap(p){ var best=null,bd=30; [0,1].forEach(function(i){ var a=termPos(p,i); parts.forEach(function(o){ if(o===p) return; [0,1].forEach(function(k){ var b=termPos(o,k), d=Math.hypot(a[0]-b[0],a[1]-b[1]); if(d<bd){ bd=d; best={dx:b[0]-a[0],dy:b[1]-a[1],q:b}; } }); }); }); return best; }
  function freeze(e,id){ var q=pos(id); e.x=q[0]; e.y=q[1]; e.att=null; }
  /* ---------- análisis del circuito ---------- */
  function analyze(force){
    var par={}; function f(x){ if(par[x]===undefined) par[x]=x; while(par[x]!==x){ par[x]=par[par[x]]; x=par[x]; } return x; } function un(a,b){ par[f(a)]=f(b); }
    var adj={}; function ad(a,b,w){ (adj[a]=adj[a]||[]).push([b,w]); (adj[b]=adj[b]||[]).push([a,w]); }
    wires.forEach(function(w){ un(w.id+'a',w.id+'b'); ad(w.id+'a',w.id+'b',w.id); if(w.a.att){ un(w.id+'a',w.a.att); ad(w.id+'a',w.a.att,null); } if(w.b.att){ un(w.id+'b',w.b.att); ad(w.id+'b',w.b.att,null); } });
    joints().forEach(function(j){ un(j[0],j[1]); ad(j[0],j[1],null); });
    var edges=[]; parts.forEach(function(p){ if(p.k==='sw'&&!p.on&&!force) return; edges.push({c:p,u:f(p.id+':0'),v:f(p.id+':1')}); });
    var nets={}; edges.forEach(function(e){ nets[e.u]=1; nets[e.v]=1; });
    var cyc=[], cnt2=0;
    Object.keys(nets).forEach(function(s){ var used={}, vis={}; vis[s]=1;
      (function dfs(x,path){ if(cnt2>20000) return;
        edges.forEach(function(e,i){ if(used[i]||e.u===e.v) return; var fw,nx; if(e.u===x){ fw=true; nx=e.v; } else if(e.v===x){ fw=false; nx=e.u; } else return;
          var st=path.concat([{e:e,fw:fw}]);
          if(nx===s){ if(path.length>=1){ cnt2++; var em=0, ld=0; st.forEach(function(q){ var T=TY[q.e.c.k]; if(T.bat) em+=(q.fw?1:-1)*T.v; if(T.load) ld++; });
              if(Math.abs(em)>1e-9){ if(em<0){ st=st.slice().reverse().map(function(q){ return {e:q.e,fw:!q.fw}; }); em=-em; } cyc.push({st:st,emf:em,loads:ld}); } } return; }
          if(vis[nx]||nx<s) return; used[i]=1; vis[nx]=1; dfs(nx,st); vis[nx]=0; used[i]=0; }); })(s,[]); });
    var r={pw:{},short:false,shortB:{},dir:{},hasBat:parts.some(function(p){return TY[p.k].bat;}),hasLoad:parts.some(function(p){return TY[p.k].load;})};
    cyc.forEach(function(c){ if(!c.loads){ r.short=true; c.st.forEach(function(q){ if(TY[q.e.c.k].bat) r.shortB[q.e.c.id]=1; }); } });
    if(r.short) return r;
    function path(a,b){ var prev={},q=[a]; prev[a]=null; while(q.length){ var x=q.shift(); if(x===b) break; (adj[x]||[]).forEach(function(n){ if(!(n[0] in prev)){ prev[n[0]]=[x,n[1]]; q.push(n[0]); } }); }
      if(!(b in prev)) return []; var res=[], c=b; while(prev[c]){ var pv=prev[c]; if(pv[1]) res.push([pv[1],pv[0],c]); c=pv[0]; } return res; }
    cyc.forEach(function(c){ var v=c.emf/c.loads;
      c.st.forEach(function(q,i){ var T=TY[q.e.c.k]; if(T.load&&(!r.pw[q.e.c.id]||r.pw[q.e.c.id]<v)) r.pw[q.e.c.id]=v;
        var nq=c.st[(i+1)%c.st.length], ex=q.e.c.id+(q.fw?':1':':0'), en=nq.e.c.id+(nq.fw?':0':':1');
        path(ex,en).forEach(function(s2){ if(!r.dir[s2[0]]) r.dir[s2[0]]=(s2[1]===s2[0]+'a')?'ab':'ba'; }); }); });
    return r;
  }
  /* ---------- dibujo ---------- */
  function fpw(v){ return Math.max(.25,Math.min(1,.25+.75*v/9)); }
  function wpts(w){ var A=pos(w.id+'a'), B=pos(w.id+'b'), d=Math.hypot(B[0]-A[0],B[1]-A[1]), sag=Math.min(46,d*.28); return {A:A,B:B,C:[(A[0]+B[0])/2,(A[1]+B[1])/2+sag]}; }
  function wd(q){ return 'M'+q.A[0].toFixed(1)+','+q.A[1].toFixed(1)+' Q'+q.C[0].toFixed(1)+','+q.C[1].toFixed(1)+' '+q.B[0].toFixed(1)+','+q.B[1].toFixed(1); }
  function drawPart(p,dt){
    var T=TY[p.k], x=p.x, y=p.y, hw=T.w/2, e=ext(p), o='<g data-part="'+p.id+'" style="cursor:grab">', on=!!(an&&an.pw[p.id]), pw=on?fpw(an.pw[p.id]):0, sh=an&&an.shortB[p.id];
    o+='<rect x="'+(x-e-4)+'" y="'+(y-48)+'" width="'+(2*e+8)+'" height="96" fill="transparent"/>';
    var stub=function(x1,y1,x2,y2){ return '<path d="M'+x1+' '+y1+' L'+x2+' '+y2+'" fill="none" stroke="#868e96" stroke-width="5" stroke-linecap="round"/>'; };
    if(T.bat){
      o+=stub(x-e,y,x-hw,y)+stub(x+hw,y,x+e,y)+'<rect x="'+(x-hw)+'" y="'+(y-T.h/2)+'" width="'+T.w+'" height="'+T.h+'" rx="9" fill="'+T.col+'" stroke="#343a40" stroke-width="3"/><rect x="'+(x-hw)+'" y="'+(y-T.h/2)+'" width="20" height="'+T.h+'" rx="9" fill="#000" opacity=".16"/>'+
        '<text x="'+(x-hw+10)+'" y="'+(y+7)+'" text-anchor="middle" style="font:800 20px system-ui" fill="#343a40">−</text><text x="'+(x+hw-12)+'" y="'+(y+7)+'" text-anchor="middle" style="font:800 20px system-ui" fill="#343a40">+</text>'+
        '<text x="'+(x+2)+'" y="'+(y+6)+'" text-anchor="middle" style="font:800 '+(T.h>50?18:15)+'px system-ui" fill="#343a40">'+String(T.v).replace('.',',')+' V</text>';
      if(sh){ for(var z=0;z<3;z++){ var zx=x-30+z*30+Math.sin(t*30+z)*3; o+='<path d="M'+zx+' '+(y-T.h/2-6)+' l6 -14 l-8 0 l8 -16" fill="none" stroke="#fab005" stroke-width="4" stroke-linecap="round" opacity="'+(.5+.5*Math.sin(t*25+z*2))+'"/>'; } }
    } else if(p.k==='sw'){
      o+=stub(x-e,y,x-38,y)+stub(x+38,y,x+e,y)+'<rect x="'+(x-46)+'" y="'+(y+8)+'" width="92" height="9" rx="4" fill="#adb5bd" stroke="#495057" stroke-width="2"/><circle cx="'+(x-38)+'" cy="'+y+'" r="7" fill="#343a40"/><circle cx="'+(x+38)+'" cy="'+y+'" r="7" fill="#343a40"/>'+
        (p.on?'<line x1="'+(x-38)+'" y1="'+y+'" x2="'+(x+38)+'" y2="'+y+'" stroke="#343a40" stroke-width="8" stroke-linecap="round"/>':'<line x1="'+(x-38)+'" y1="'+y+'" x2="'+(x+26)+'" y2="'+(y-40)+'" stroke="#343a40" stroke-width="8" stroke-linecap="round"/>')+
        '<text x="'+x+'" y="'+(y+34)+'" text-anchor="middle" class="fc-note" pointer-events="none">'+(p.on?'cerrado':'abierto')+'</text>';
    } else if(p.k==='lamp'){
      var cy=y-8;
      o+='<path d="M'+(x-e)+' '+y+' Q'+(x-e)+' '+(y+32)+' '+(x-14)+' '+(y+32)+'" fill="none" stroke="#868e96" stroke-width="5" stroke-linecap="round"/><path d="M'+(x+e)+' '+y+' Q'+(x+e)+' '+(y+32)+' '+(x+14)+' '+(y+32)+'" fill="none" stroke="#868e96" stroke-width="5" stroke-linecap="round"/>';
      if(on){ o+='<circle cx="'+x+'" cy="'+cy+'" r="'+(44+60*pw)+'" fill="#ffd43b" opacity="'+(.12+.1*pw)+'"/><circle cx="'+x+'" cy="'+cy+'" r="'+(36+30*pw)+'" fill="#ffd43b" opacity="'+(.22+.2*pw)+'"/>';
        for(var r2=0;r2<10;r2++){ var a=r2*Math.PI/5+t*.5, r1=40, r3=40+8+22*pw; o+='<line x1="'+(x+Math.cos(a)*r1).toFixed(1)+'" y1="'+(cy+Math.sin(a)*r1).toFixed(1)+'" x2="'+(x+Math.cos(a)*r3).toFixed(1)+'" y2="'+(cy+Math.sin(a)*r3).toFixed(1)+'" stroke="#f59f00" stroke-width="4" stroke-linecap="round"/>'; } }
      o+='<circle cx="'+x+'" cy="'+cy+'" r="30" fill="'+(on?'#fff3bf':'#f1f3f5')+'" stroke="#868e96" stroke-width="3"/><path d="M'+(x-10)+' '+(y+16)+' L'+(x-8)+' '+(y+2)+' L'+(x-3)+' '+(y-10)+' L'+x+' '+(y+2)+' L'+(x+3)+' '+(y-10)+' L'+(x+8)+' '+(y+2)+' L'+(x+10)+' '+(y+16)+'" fill="none" stroke="'+(on?'#e8590c':'#868e96')+'" stroke-width="3"/><rect x="'+(x-15)+'" y="'+(y+22)+'" width="30" height="16" rx="3" fill="#868e96"/>';
    } else if(p.k==='heater'){
      o+=stub(x-e,y,x-44,y)+stub(x+44,y,x+e,y);
      if(on){ o+='<rect x="'+(x-52)+'" y="'+(y-40)+'" width="104" height="80" rx="16" fill="#fa5252" opacity="'+(.15+.2*pw)+'"/>';
        for(var w2=0;w2<3;w2++){ var xs=x-26+w2*26, dd=''; for(var yy=y-34;yy>y-84;yy-=4) dd+=(dd?'L':'M')+(xs+6*Math.sin(yy*.22-t*6+w2)).toFixed(1)+' '+yy; o+='<path d="'+dd+'" fill="none" stroke="#e8590c" stroke-width="4" stroke-linecap="round" opacity="'+(.3+.55*pw)+'"/>'; } }
      o+='<rect x="'+(x-44)+'" y="'+(y-28)+'" width="88" height="56" rx="8" fill="#dee2e6" stroke="#495057" stroke-width="3"/>';
      for(var q=0;q<4;q++) o+='<line x1="'+(x-30)+'" y1="'+(y-18+q*12)+'" x2="'+(x+30)+'" y2="'+(y-18+q*12)+'" stroke="'+(on?'#e03131':'#868e96')+'" stroke-width="'+(on?6:4)+'" stroke-linecap="round"/>';
    } else if(p.k==='motor'){
      p.ang=(p.ang||0)+(on?(3+11*pw):0)*dt;
      o+=stub(x-e,y,x-38,y)+stub(x+38,y,x+e,y)+'<circle cx="'+x+'" cy="'+y+'" r="40" fill="#fff" stroke="#868e96" stroke-width="3"/>';
      for(var b=0;b<4;b++){ var ab=p.ang+b*Math.PI/2, bx=x+Math.cos(ab)*19, by=y+Math.sin(ab)*19; o+='<ellipse cx="'+bx.toFixed(1)+'" cy="'+by.toFixed(1)+'" rx="18" ry="7.5" transform="rotate('+(ab*180/Math.PI).toFixed(1)+' '+bx.toFixed(1)+' '+by.toFixed(1)+')" fill="#51cf66" stroke="#2b8a3e" stroke-width="2.5" opacity="'+(on?.85:1)+'"/>'; }
      o+='<circle cx="'+x+'" cy="'+y+'" r="7" fill="#495057"/>';
    } else if(p.k==='buzzer'){
      var shk=on?Math.sin(t*34)*(5+8*pw):0;
      o+=stub(x-e,y,x-26,y)+stub(x+26,y,x+e,y);
      if(on){ for(var s2=0;s2<3;s2++){ var ph=((t*.9+s2/3)%1), rr=30+ph*(30+24*pw); [-1,1].forEach(function(sd){ o+='<path d="M'+(x+sd*rr*.55).toFixed(1)+' '+(y-rr*.7).toFixed(1)+' Q'+(x+sd*rr*1.05).toFixed(1)+' '+y+' '+(x+sd*rr*.55).toFixed(1)+' '+(y+rr*.7).toFixed(1)+'" fill="none" stroke="#7048e8" stroke-width="4" stroke-linecap="round" opacity="'+((1-ph)*.85).toFixed(2)+'"/>'; }); } }
      o+='<g transform="rotate('+shk.toFixed(1)+' '+x+' '+(y-26)+')"><path d="M'+(x-27)+' '+(y+22)+' Q'+(x-27)+' '+(y-12)+' '+x+' '+(y-24)+' Q'+(x+27)+' '+(y-12)+' '+(x+27)+' '+(y+22)+' Z" fill="'+(on?'#ffd43b':'#e9ecef')+'" stroke="#868e96" stroke-width="3"/><circle cx="'+x+'" cy="'+(y+30)+'" r="7" fill="#868e96"/><circle cx="'+x+'" cy="'+(y-29)+'" r="4.5" fill="#868e96"/></g>';
    }
    o+='</g>';
    return o;
  }
  function draw(dt){
    var o='';
    if(!parts.length&&!wires.length) o+='<text x="'+W/2+'" y="'+H/2+'" text-anchor="middle" style="font:700 26px Georgia,serif" fill="#adb5bd" pointer-events="none">Arrastra los materiales aquí</text>';
    o+='<rect x="0" y="0" width="'+W+'" height="'+H+'" fill="transparent" data-bg="1"/>';
    wires.forEach(function(w){ var q=wpts(w), sl=(sel==='w:'+w.id);
      o+='<path d="'+wd(q)+'" fill="none" stroke="'+(sl?'#1f4e8c':'#343a40')+'" stroke-width="'+(sl?11:9)+'" stroke-linecap="round"/><path d="'+wd(q)+'" fill="none" stroke="#e8975a" stroke-width="4" stroke-linecap="round"/><path data-wire="'+w.id+'" d="'+wd(q)+'" fill="none" stroke="transparent" stroke-width="26" style="cursor:pointer"/>'; });
    parts.forEach(function(p){ o+=drawPart(p,dt); });
    if(an&&!an.short){ wires.forEach(function(w){ var d=an.dir[w.id]; if(!d) return; var q=wpts(w), L=Math.hypot(q.B[0]-q.A[0],q.B[1]-q.A[1])+1, n=Math.max(2,Math.round(L/30)), sp=(.35+.04*0)*t;
        for(var k=0;k<n;k++){ var u=((k/n)+sp)%1; if(d==='ba') u=1-u; var m=1-u, px=m*m*q.A[0]+2*m*u*q.C[0]+u*u*q.B[0], py=m*m*q.A[1]+2*m*u*q.C[1]+u*u*q.B[1]; o+='<circle cx="'+px.toFixed(1)+'" cy="'+py.toFixed(1)+'" r="5" fill="#ffd43b" stroke="#e8590c" stroke-width="1.5" pointer-events="none"/>'; } }); }
    /* terminales y extremos */
    var conn={}; joints().forEach(function(j){ conn[j[0]]=1; conn[j[1]]=1; }); wires.forEach(function(w){ [w.a,w.b].forEach(function(e){ if(e.att) conn[e.att]=1; }); });
    parts.forEach(function(p){ [0,1].forEach(function(i){ var q=termPos(p,i); o+='<circle cx="'+q[0]+'" cy="'+q[1]+'" r="6" fill="'+(conn[p.id+':'+i]?'#343a40':'#fff')+'" stroke="#495057" stroke-width="2.5" pointer-events="none"/>'; }); });
    wires.forEach(function(w){ [['a',w.a],['b',w.b]].forEach(function(z){ var id=w.id+z[0], q=pos(id); o+='<circle data-end="'+id+'" cx="'+q[0].toFixed(1)+'" cy="'+q[1].toFixed(1)+'" r="22" fill="transparent"/>'; o+='<circle data-end="'+id+'" cx="'+q[0].toFixed(1)+'" cy="'+q[1].toFixed(1)+'" r="'+(z[1].att?7:11)+'" fill="'+(z[1].att?'#e8975a':'#fff')+'" stroke="#343a40" stroke-width="3" style="cursor:grab"/>'; }); });
    if(snapC) o+='<circle cx="'+snapC[0]+'" cy="'+snapC[1]+'" r="20" fill="none" stroke="#2f9e44" stroke-width="4" pointer-events="none"/>';
    if(sel){ var sx,sy,sid; if(sel.charAt(0)==='w'){ var w3=wires.filter(function(z){return 'w:'+z.id===sel;})[0]; if(w3){ var qq=wpts(w3); sx=(qq.A[0]+2*qq.C[0]+qq.B[0])/4; sy=(qq.A[1]+2*qq.C[1]+qq.B[1])/4-18; sid=w3.id; } }
      else { var p3=parts.filter(function(z){return z.id===sel;})[0]; if(p3){ sx=p3.x+ext(p3)+6; sy=p3.y-50; sid=p3.id; } }
      if(sid) o+='<g data-del="'+sid+'" style="cursor:pointer"><circle cx="'+sx+'" cy="'+sy+'" r="15" fill="#e03131" stroke="#fff" stroke-width="3"/><path d="M'+(sx-6)+' '+(sy-6)+' l12 12 M'+(sx+6)+' '+(sy-6)+' l-12 12" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/></g>'; }
    svg.innerHTML=o;
  }
  /* ---------- estado y mensajes ---------- */
  function refresh(){
    an=analyze(false); dirty=false;
    var act=Object.keys(an.pw), eff={};
    act.forEach(function(id){ var p=parts.filter(function(z){return z.id===id;})[0]; if(!p) return; var m=MAP[p.k]||{}; for(var e in m){ if(!eff[e]||eff[e]<m[e]) eff[e]=m[e]; if(m[e]===1) seen[e]=true; } });
    var txt='', cls='fc-status';
    if(!parts.length&&!wires.length) txt='Arrastra los materiales al tablero y únelos con cables.';
    else if(an.short){ txt='¡Cortocircuito! La pila queda unida solo con cables: agrega un receptor.'; cls+=' bad'; }
    else if(act.length){ var nm={L:'lumínica',T:'térmica',K:'cinética',S:'sonora'}, a=[]; ['L','T','K','S'].forEach(function(q){ if(eff[q]) a.push(nm[q]); }); txt='Circuito cerrado: la energía eléctrica se transforma en energía '+a.join(' y ')+'.'; cls+=' ok'; }
    else if(!an.hasBat) txt='Falta una fuente de energía: agrega una pila.';
    else if(!an.hasLoad) txt='Falta un receptor: agrega una ampolleta, un calefactor, un ventilador o un timbre.';
    else { var hasOpen=parts.some(function(p){return p.k==='sw'&&!p.on;}); if(hasOpen&&Object.keys(analyze(true).pw).length) txt='Cierra el interruptor.'; else txt='Circuito abierto: conecta todo con cables formando un camino completo.'; }
    msg.textContent=txt; msg.className=cls;
    box.querySelectorAll('[data-e]').forEach(function(d){ var e=d.getAttribute('data-e'), v=eff[e]||0; d.style.opacity=(v||seen[e])?1:.45; d.style.background=v?'color-mix(in srgb,#ffd43b 28%,var(--panel))':''; d.querySelector('em').textContent=seen[e]?'✓':''; });
    cnt.textContent=Object.keys(seen).length+' / 4';
  }
  function loop(ts){ if(!alive) return; var dt=last?Math.min(.1,(ts-last)/1000):0; last=ts; t+=dt; if(dirty) refresh(); draw(dt); raf=requestAnimationFrame(loop); }
  /* ---------- interacción ---------- */
  function svgPt(e){ var pt=svg.createSVGPoint(); pt.x=e.clientX; pt.y=e.clientY; var m=svg.getScreenCTM(); if(!m) return [0,0]; var q=pt.matrixTransform(m.inverse()); return [q.x,q.y]; }
  function overPanel(e){ var r=panel.getBoundingClientRect(); return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom; }
  function inSvg(e){ var r=svg.getBoundingClientRect(); return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom; }
  function clampP(x,y){ return [Math.max(70,Math.min(W-70,x)),Math.max(60,Math.min(H-50,y))]; }
  function slot(){ var n=parts.length+wires.length; return [150+(n%4)*180,120+(((n/4)|0)%3)*140]; }
  function addPart(k,x,y){ var c=clampP(x,y), p={id:'p'+(nid++),k:k,x:c[0],y:c[1],on:0,ang:0}; parts.push(p); dirty=true; return p; }
  function addWire(x,y,x2,y2){ var w={id:'w'+(nid++),a:{x:x,y:y,att:null},b:{x:x2,y:y2,att:null}}; wires.push(w); dirty=true; return w; }
  function delPart(id){ var q=parts.filter(function(z){return z.id===id;})[0]; if(!q) return;
    wires.forEach(function(w){ [['a',w.a],['b',w.b]].forEach(function(z){ if(z[1].att&&z[1].att.indexOf(id+':')===0) freeze(z[1],w.id+z[0]); }); });
    parts=parts.filter(function(z){return z.id!==id;}); if(sel===id) sel=''; dirty=true; }
  function delWire(id){ var w=wires.filter(function(z){return z.id===id;})[0]; if(!w) return;
    wires.forEach(function(o2){ [['a',o2.a],['b',o2.b]].forEach(function(z){ if(z[1].att&&(z[1].att===id+'a'||z[1].att===id+'b')) freeze(z[1],o2.id+z[0]); }); });
    wires=wires.filter(function(z){return z.id!==id;}); if(sel==='w:'+id) sel=''; dirty=true; }
  function nearest(P,exceptWire){ var best=null,bd=26;
    parts.forEach(function(p){ [0,1].forEach(function(i){ var q=termPos(p,i), d=Math.hypot(q[0]-P[0],q[1]-P[1]); if(d<bd){ bd=d; best={id:p.id+':'+i,q:q}; } }); });
    wires.forEach(function(w){ if(w.id===exceptWire) return; ['a','b'].forEach(function(s){ var id=w.id+s, q=pos(id), d=Math.hypot(q[0]-P[0],q[1]-P[1]); if(d<bd){ bd=d; best={id:id,q:q}; } }); });
    return best; }
  function cyc(id,target){ /* evita ciclos de enganche */ var c=target,n=0; while(c&&n<10){ if(c.slice(0,-1)===id.slice(0,-1)&&/^w/.test(c)) return true; var m=c.match(/^w\d+[ab]$/); if(!m) return false; var e=endOf(c); c=e.att; n++; } return false; }
  svg.addEventListener('pointerdown',function(e){
    try{ svg.setPointerCapture(e.pointerId); }catch(_){}
    var P=svgPt(e), tg=e.target.closest?e.target:null, d=tg&&tg.closest('[data-del]'); if(d){ var id=d.getAttribute('data-del'); if(id.charAt(0)==='w') delWire(id); else delPart(id); e.preventDefault(); return; }
    var en=tg&&tg.closest('[data-end]'); if(en){ var eid=en.getAttribute('data-end'), ed=endOf(eid); if(ed.att) freeze(ed,eid); drag={kind:'end',id:eid}; dirty=true; sel=''; e.preventDefault(); return; }
    var pr=tg&&tg.closest('[data-part]'); if(pr){ var pid=pr.getAttribute('data-part'), p=parts.filter(function(z){return z.id===pid;})[0]; parts.splice(parts.indexOf(p),1); parts.push(p); drag={kind:'part',id:pid,ox:P[0]-p.x,oy:P[1]-p.y,moved:false,sx:e.clientX,sy:e.clientY}; e.preventDefault(); return; }
    var wr=tg&&tg.closest('[data-wire]'); if(wr){ drag={kind:'wire',id:wr.getAttribute('data-wire'),px:P[0],py:P[1],moved:false,sx:e.clientX,sy:e.clientY}; e.preventDefault(); return; }
    sel=''; });
  box.querySelectorAll('[data-k]').forEach(function(b){ b.addEventListener('pointerdown',function(e){ drag={kind:'tile',k:b.getAttribute('data-k'),sx:e.clientX,sy:e.clientY,moved:false}; e.preventDefault(); }); });
  window.addEventListener('pointermove',onMove); window.addEventListener('pointerup',onUp); window.addEventListener('pointercancel',onUp);
  function onMove(e){ if(!drag) return; var P=svgPt(e);
    if(drag.kind==='tile'){ if(Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)>6) drag.moved=true; if(drag.moved&&inSvg(e)){ if(drag.k==='cable'){ var w=addWire(P[0]-65,P[1],P[0]+65,P[1]); drag={kind:'wire',id:w.id,px:P[0],py:P[1],moved:true,sx:e.clientX,sy:e.clientY}; } else { var p=addPart(drag.k,P[0],P[1]); drag={kind:'part',id:p.id,ox:0,oy:0,moved:true,sx:e.clientX,sy:e.clientY}; } } return; }
    if(drag.kind==='part'){ if(Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)>5) drag.moved=true; if(drag.moved){ var p2=parts.filter(function(z){return z.id===drag.id;})[0]; if(p2){ var c=clampP(P[0]-drag.ox,P[1]-drag.oy); p2.x=c[0]; p2.y=c[1]; var ps=partSnap(p2); snapC=ps?ps.q:null; dirty=true; } } return; }
    if(drag.kind==='wire'){ if(Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)>5) drag.moved=true; if(drag.moved){ var w4=wires.filter(function(z){return z.id===drag.id;})[0]; if(!w4) return;
        [['a',w4.a],['b',w4.b]].forEach(function(z){ if(z[1].att) freeze(z[1],w4.id+z[0]); });
        wires.forEach(function(o2){ [['a',o2.a],['b',o2.b]].forEach(function(z){ if(z[1].att&&z[1].att.slice(0,-1)===w4.id) freeze(z[1],o2.id+z[0]); }); });
        var dx=P[0]-drag.px, dy=P[1]-drag.py; w4.a.x+=dx; w4.a.y+=dy; w4.b.x+=dx; w4.b.y+=dy; drag.px=P[0]; drag.py=P[1]; sel=''; dirty=true;
        var na=nearest([w4.a.x,w4.a.y],w4.id), nb2=nearest([w4.b.x,w4.b.y],w4.id); snapC=na?na.q:(nb2?nb2.q:null); } return; }
    if(drag.kind==='end'){ var ed=endOf(drag.id); ed.x=Math.max(10,Math.min(W-10,P[0])); ed.y=Math.max(10,Math.min(H-10,P[1])); ed.att=null; var nb=nearest(P,drag.id.slice(0,-1)); snapC=nb&&!cyc(drag.id,nb.id)?nb.q:null; } }
  function onUp(e){ if(!drag) return; var d=drag; drag=null; snapC=null;
    if(d.kind==='tile'){ if(!d.moved){ var s=slot(); if(d.k==='cable'){ var w=addWire(s[0]-60,s[1],s[0]+60,s[1]); sel='w:'+w.id; } else { var p=addPart(d.k,s[0],s[1]); sel=p.id; } } return; }
    if(d.kind==='part'){ var q=parts.filter(function(z){return z.id===d.id;})[0]; if(!q) return; if(overPanel(e)){ delPart(d.id); return; }
      if(!d.moved){ if(q.k==='sw'){ q.on=q.on?0:1; dirty=true; } else sel=(sel===q.id?'':q.id); } else { var ps=partSnap(q); if(ps){ q.x+=ps.dx; q.y+=ps.dy; } dirty=true; } return; }
    if(d.kind==='wire'){ var w5=wires.filter(function(z){return z.id===d.id;})[0]; if(!w5) return;
      if(!d.moved){ var s5='w:'+d.id; sel=(sel===s5?'':s5); return; }
      if(overPanel(e)){ delWire(d.id); return; }
      [['a',w5.a],['b',w5.b]].forEach(function(z){ var nb=nearest([z[1].x,z[1].y],w5.id); if(nb&&!cyc(w5.id+z[0],nb.id)) z[1].att=nb.id; }); dirty=true; return; }
    if(d.kind==='end'){ if(overPanel(e)){ delWire(d.id.slice(0,-1)); return; } var ed=endOf(d.id), nb=nearest([ed.x,ed.y],d.id.slice(0,-1)); if(nb&&!cyc(d.id,nb.id)){ ed.att=nb.id; } dirty=true; var w2=wireOf(d.id); if(w2&&Math.hypot(w2.a.x-w2.b.x,w2.a.y-w2.b.y)<14&&!w2.a.att&&!w2.b.att) delWire(w2.id); } }
  box.querySelector('#ceR').onclick=function(){ parts=[]; wires=[]; sel=''; seen={}; dirty=true; };
  raf=requestAnimationFrame(loop);
  return function stop(){ alive=false; cancelAnimationFrame(raf); window.removeEventListener('pointermove',onMove); window.removeEventListener('pointerup',onUp); window.removeEventListener('pointercancel',onUp); };
}
