'use strict';
/* Animación: modelos atómicos 3D manipulables (8° básico, OA 12, Clase 2) */
ANIMS.atomo3d=function(el){
  var MODEL=el.getAttribute('data-model')||'dalton', LW=900, LH=900, CX=450, CY=470, F=1400;
  var yaw=.5, pitch=.35, auto=true, idle=0, drag=null, T=0, opt={a:false,b:false}, jump=0, photon=null;
  function rot(p){ var cy=Math.cos(yaw), sy=Math.sin(yaw), cp=Math.cos(pitch), sp=Math.sin(pitch);
    var x=p[0]*cy+p[2]*sy, z=-p[0]*sy+p[2]*cy, y=p[1]*cp-z*sp; z=p[1]*sp+z*cp; return [x,y,z]; }
  function proj(q){ var s=F/(F+q[2]); return [CX+q[0]*s,CY+q[1]*s,s]; }
  function shade(c,x,y,r,col,alpha){ var g=c.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r); g.addColorStop(0,'#fff'); g.addColorStop(.25,col[0]); g.addColorStop(1,col[1]);
    c.save(); c.globalAlpha=alpha==null?1:alpha; c.fillStyle=g; c.beginPath(); c.arc(x,y,r,0,7); c.fill(); c.restore(); }
  var C={p:['#ff6b6b','#a61e1e'],n:['#adb5bd','#495057'],e:['#4dabf7','#1864ab'],d:['#ced4da','#5c6773'],th:['#ffc9c9','#e8818a'],o:['#ff8787','#c92a2a'],h:['#f1f3f5','#868e96'],cc:['#495057','#151a1f']};
  /* datos de cada modelo */
  var nuc=[]; function mkNuc(n,r){ nuc=[]; for(var i=0;i<n;i++){ var k=i+.5, phi=Math.acos(1-2*k/n), th=Math.PI*(1+Math.sqrt(5))*k, rr=n>1?r*Math.cbrt((i+1)/n):0; nuc.push({p:[Math.cos(th)*Math.sin(phi)*rr,Math.sin(th)*Math.sin(phi)*rr,Math.cos(phi)*rr],c:i%2?'n':'p'}); } }
  var TH=[], PL=[]; for(var i=0;i<14;i++){ var k=i+.5, phi=Math.acos(1-2*k/14), th=Math.PI*(1+Math.sqrt(5))*k, rr=150*(.45+.5*((i*37)%10)/10); TH.push([Math.cos(th)*Math.sin(phi)*rr,Math.sin(th)*Math.sin(phi)*rr,Math.cos(phi)*rr]); }
  for(i=0;i<16;i++){ k=i+.5; phi=Math.acos(1-2*k/16); th=Math.PI*(1+Math.sqrt(5))*k+1; rr=210*(.3+.6*((i*53)%10)/10); PL.push([Math.cos(th)*Math.sin(phi)*rr,Math.sin(th)*Math.sin(phi)*rr,Math.cos(phi)*rr]); }
  var DEM=[]; [['s',-200,-120,60,0],['c',40,-170,90,1],['t',220,-60,80,2],['s',-60,40,45,3],['c',-230,140,70,4],['t',60,200,95,5],['s',230,170,55,6],['c',140,40,50,7]].forEach(function(d){ DEM.push({k:d[0],p:[d[1],d[2],((d[4]*97)%7-3)*45],s:d[3],a:d[4]}); });
  var CLOUD=[]; function gauss(){ return (Math.random()+Math.random()+Math.random()+Math.random()-2)*1.2; }
  for(i=0;i<500;i++){ var v=[gauss(),gauss(),gauss()], l=Math.hypot(v[0],v[1],v[2])||1, r=Math.abs(gauss())*110+15; CLOUD.push({o:'s',p:[v[0]/l*r,v[1]/l*r,v[2]/l*r]}); }
  [['x','#40c057'],['y','#f59f00'],['z','#7048e8']].forEach(function(ax,ai){ for(var j=0;j<360;j++){ var sgn=Math.random()<.5?-1:1, d=(170+Math.abs(gauss())*85)*sgn, w=Math.abs(d)*.42*Math.sqrt(Math.random()), a=Math.random()*6.283, q;
      var u=Math.cos(a)*w, t=Math.sin(a)*w; q=ai===0?[d,u,t]:(ai===1?[u,d,t]:[u,t,d]); CLOUD.push({o:'p',c:ax[1],p:q}); } });
  if(MODEL==='ruth') mkNuc(9,22); if(MODEL==='bohr') mkNuc(23,40); if(MODEL==='cuant') mkNuc(13,26);
  var INFO={demo:['Demócrito (c. 400 a.C.)','Partículas indivisibles de distintas formas'],dalton:['Modelo de Dalton (1803)','Esfera sólida e indivisible'],thomson:['Modelo de Thomson (1904)','Esfera positiva con electrones incrustados'],
    ruth:['Modelo de Rutherford (1911)','Núcleo pequeño y electrones alrededor'],bohr:['Modelo de Bohr (1913)','Electrones en niveles de energía'],cuant:['Modelo mecano-cuántico (1926)','Nube de electrones: orbitales']};
  function cube(c,o,s,a){ var V=[],F2=[[0,1,2,3],[4,5,6,7],[0,1,5,4],[2,3,7,6],[0,3,7,4],[1,2,6,5]]; for(var i=0;i<8;i++) V.push(rot(rx([((i&1)^((i>>1)&1))?s:-s,(i&2)?s:-s,(i&4)?s:-s],a,o)));
    return F2.map(function(f){ return {z:(V[f[0]][2]+V[f[1]][2]+V[f[2]][2]+V[f[3]][2])/4,f:f.map(function(i){return V[i];})}; }); }
  function tetra(c,o,s,a){ var P=[[1,1,1],[-1,-1,1],[-1,1,-1],[1,-1,-1]].map(function(q){ return rot(rx([q[0]*s*.7,q[1]*s*.7,q[2]*s*.7],a,o)); }), F3=[[0,1,2],[0,1,3],[0,2,3],[1,2,3]];
    return F3.map(function(f){ return {z:(P[f[0]][2]+P[f[1]][2]+P[f[2]][2])/3,f:f.map(function(i){return P[i];})}; }); }
  function rx(q,a,o){ var t=a+T*.4, c1=Math.cos(t), s1=Math.sin(t), x=q[0]*c1-q[1]*s1, y=q[0]*s1+q[1]*c1, z=q[2]; c1=Math.cos(t*.7); s1=Math.sin(t*.7); var y2=y*c1-z*s1, z2=y*s1+z*c1; return [x+o[0],y2+o[1],z2+o[2]]; }
  function face(c,f,col){ var pts=f.f.map(proj), a=f.f[0], b=f.f[1], d=f.f[2], u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]], v=[d[0]-a[0],d[1]-a[1],d[2]-a[2]], n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]], l=Math.hypot(n[0],n[1],n[2])||1, li=Math.abs((-n[0]*.4-n[1]*.6-n[2]*.7)/l);
    c.beginPath(); pts.forEach(function(p,i){ c[i?'lineTo':'moveTo'](p[0],p[1]); }); c.closePath(); c.fillStyle='hsl('+col+',45%,'+(35+li*35)+'%)'; c.fill(); c.strokeStyle='rgba(0,0,0,.25)'; c.lineWidth=1.5; c.stroke(); }
  function orbit(list,R,tilt,tz,col,w){ var N=72; for(var i=0;i<N;i++){ var a=i/N*6.2832, b=(i+1)/N*6.2832; var A=rot(tp([Math.cos(a)*R,0,Math.sin(a)*R],tilt,tz)), B=rot(tp([Math.cos(b)*R,0,Math.sin(b)*R],tilt,tz)); list.push({z:(A[2]+B[2])/2,d:function(c,A,B){ return function(){ var p=proj(A), q=proj(B); c.strokeStyle=col; c.lineWidth=w; c.beginPath(); c.moveTo(p[0],p[1]); c.lineTo(q[0],q[1]); c.stroke(); }; }(ctxRef,A,B)}); } }
  function tp(q,tx,tz){ var c1=Math.cos(tx), s1=Math.sin(tx), y=q[1]*c1-q[2]*s1, z=q[1]*s1+q[2]*c1, x=q[0]; c1=Math.cos(tz); s1=Math.sin(tz); return [x*c1-y*s1,x*s1+y*c1,z]; }
  var ctxRef=null;
  function sph(list,p,r,col,alpha,lab){ var q=rot(p); list.push({z:q[2],d:function(){ var s=proj(q); shade(ctxRef,s[0],s[1],r*s[2],col,alpha); if(lab){ anTxt(ctxRef,lab,s[0],s[1]+1,Math.max(12,r*s[2]*1.2),'#fff',900,'center'); } }}); }
  var H=animHost(el,LW,LH,{bg:'#f8fafc',
    step:function(dt){ T+=dt; if(!drag){ idle+=dt; if(auto&&idle>2.5) yaw+=dt*.35; } if(jump>0){ jump-=dt; if(jump<=0) photon={k:0}; } if(photon){ photon.k+=dt; if(photon.k>2) photon=null; } },
    draw:function(c){ ctxRef=c; var L=[];
      if(MODEL==='demo'){ DEM.forEach(function(o){ if(o.k==='s') sph(L,rx([0,0,0],o.a,o.p),o.s,C.d); else (o.k==='c'?cube(c,o.p,o.s*.75,o.a):tetra(c,o.p,o.s,o.a)).forEach(function(f){ L.push({z:f.z,d:function(){ face(c,f,o.k==='c'?28:200); }}); }); }); }
      else if(MODEL==='dalton'){ if(!opt.a){ sph(L,[0,0,0],230,['#a5d8ff','#1c4e80']);
          var R=230; for(var m=0;m<6;m++){ var N=48; for(var i2=0;i2<N;i2++){ var a=i2/N*6.2832, b=(i2+1)/N*6.2832, ph=m*Math.PI/6; var A=rot([R*Math.cos(a)*Math.cos(ph),R*Math.sin(a),R*Math.cos(a)*Math.sin(ph)]), B=rot([R*Math.cos(b)*Math.cos(ph),R*Math.sin(b),R*Math.cos(b)*Math.sin(ph)]); if((A[2]+B[2])/2<0) (function(A,B){ L.push({z:-1e4,d:function(){ var p=proj(A),q=proj(B); c.strokeStyle='rgba(255,255,255,.55)'; c.lineWidth=2.5; c.beginPath(); c.moveTo(p[0],p[1]); c.lineTo(q[0],q[1]); c.stroke(); }}); })(A,B); } } }
        else { sph(L,[-210,0,0],95,C.cc,1,'C'); sph(L,[40,0,0],120,C.o,1,'O'); sph(L,[250,-20,60],60,C.h,1,'H'); } }
      else if(MODEL==='thomson'){ TH.forEach(function(p){ var q=rot(p); L.push({z:q[2],d:function(){ var s=proj(q); shade(c,s[0],s[1],20*s[2],C.e); anTxt(c,'−',s[0],s[1]+1,26*s[2],'#fff',900,'center'); }}); });
        PL.forEach(function(p){ var q=rot(p); L.push({z:q[2]+1,d:function(){ var s=proj(q); anTxt(c,'+',s[0],s[1],30*s[2],'#c92a2a',900,'center'); }}); });
        L.push({z:0,d:function(){ var g=c.createRadialGradient(CX-70,CY-80,20,CX,CY,250); g.addColorStop(0,'rgba(255,240,240,.55)'); g.addColorStop(1,'rgba(240,140,150,.55)'); c.fillStyle=g; c.beginPath(); c.arc(CX,CY,250,0,7); c.fill(); c.strokeStyle='#e8818a'; c.lineWidth=3; c.stroke(); }}); }
      else if(MODEL==='ruth'){ nuc.forEach(function(n){ sph(L,n.p,13,C[n.c]); });
        [[.3,0,330],[1.3,1,300],[2.2,-.8,360],[-.9,.5,280]].forEach(function(o,i){ orbit(L,o[2],o[0],o[1],'rgba(28,126,214,.45)',2); var a=T*(1.4-i*.15)+i*2; sph(L,tp([Math.cos(a)*o[2],0,Math.sin(a)*o[2]],o[0],o[1]),15,C.e); }); }
      else if(MODEL==='bohr'){ nuc.forEach(function(n){ sph(L,n.p,15,C[n.c]); }); var lv=[[130,2],[220,8],[310,1]];
        lv.forEach(function(v,li){ orbit(L,v[0],0,0,'rgba(28,126,214,.55)',3); for(var j=0;j<v[1];j++){ var R2=v[0]; if(li===2&&jump>0) R2=400; var a=T*(1.2-li*.3)+j*6.2832/v[1]; sph(L,[Math.cos(a)*R2,0,Math.sin(a)*R2],15,C.e); } var q=rot([v[0],0,0]); L.push({z:-2e4,d:function(){ var s=proj(q); anPill(c,'n = '+(li+1),s[0]+30,s[1]-14,22,'#1c7ed6','#fff'); }}); });
        if(jump>0) orbit(L,400,0,0,'rgba(240,140,0,.6)',3); }
      else if(MODEL==='cuant'){ nuc.forEach(function(n){ sph(L,n.p,11,C[n.c]); });
        CLOUD.forEach(function(o){ if(o.o==='p'&&!opt.b) return; if(o.o==='s'&&opt.a) return; var q=rot(o.p); L.push({z:q[2],d:function(){ var s=proj(q); c.fillStyle=o.o==='s'?'rgba(28,126,214,.5)':o.c; c.globalAlpha=o.o==='s'?1:.55; c.beginPath(); c.arc(s[0],s[1],3.2*s[2],0,7); c.fill(); c.globalAlpha=1; }}); }); }
      L.sort(function(a,b){ return b.z-a.z; }); L.forEach(function(o){ o.d(); });
      if(photon){ var k=photon.k, x0=CX+300; c.save(); c.globalAlpha=Math.max(0,1-k/2); c.strokeStyle='#f59f00'; c.lineWidth=5; c.beginPath(); for(var u=0;u<=60;u++){ var xx=x0+k*220+u*3; c[u?'lineTo':'moveTo'](xx,CY-160+Math.sin(u*.5)*14); } c.stroke(); anTxt(c,'¡Luz!',x0+k*220+90,CY-200,30,'#e67700',900,'center'); c.restore(); }
      var I=INFO[MODEL]; anTxt(c,I[0],24,36,32,'#13233a',800,'left',"'Domine',Georgia,serif"); anTxt(c,I[1],24,78,26,'#1b2733',700);
      anTxt(c,'↻ Arrastra para girar',24,118,24,'#1c7ed6',800); } });
  var cv=H.root.querySelector('canvas'); H.root.style.touchAction='none'; H.root.style.cursor='grab';
  H.root.addEventListener('pointerdown',function(e){ if(e.target.tagName==='BUTTON') return; drag={x:e.clientX,y:e.clientY}; try{ H.root.setPointerCapture(e.pointerId); }catch(_){} });
  H.root.addEventListener('pointermove',function(e){ if(!drag) return; yaw+=(e.clientX-drag.x)*.01; pitch=Math.max(-1.4,Math.min(1.4,pitch+(e.clientY-drag.y)*.01)); drag={x:e.clientX,y:e.clientY}; idle=0; });
  function up(){ drag=null; idle=0; } H.root.addEventListener('pointerup',up); H.root.addEventListener('pointercancel',up);
  if(MODEL==='dalton') H.tog('Ver átomos de distintos elementos',function(v){ opt.a=v; });
  if(MODEL==='bohr') H.btn('Dar energía al electrón',function(){ if(jump<=0&&!photon) jump=2; });
  if(MODEL==='cuant'){ H.tog('Orbitales p',function(v){ opt.b=v; }); H.tog('Ocultar orbital s',function(v){ opt.a=v; }); }
  H.tog('Detener giro',function(v){ auto=!v; });
  return H.stop; };
