'use strict';
/* Animaciones: barreras defensivas del cuerpo (7° básico, Unidad 3, OA 4) */
function anBac(c,x,y,r,ang,t,col,alpha){
  var C=col==='p'?['#b197fc','#6741d9']:['#69db7c','#2b8a3e'];
  c.save(); c.globalAlpha=alpha==null?1:alpha; c.translate(x,y); c.rotate(ang);
  c.beginPath(); for(var i=0;i<=12;i++){ var u=i/12; c[i?'lineTo':'moveTo'](-r*1.15-u*r*1.3,Math.sin(u*9-t*10)*r*.25); } c.strokeStyle=C[1]; c.lineWidth=Math.max(1.5,r*.18); c.stroke();
  anRR(c,-r*1.2,-r*.65,r*2.4,r*1.3,r*.65); c.fillStyle=C[0]; c.fill(); c.strokeStyle=C[1]; c.lineWidth=Math.max(1.5,r*.2); c.stroke();
  c.fillStyle=C[1]; c.globalAlpha*=.55; c.beginPath(); c.arc(-r*.35,0,r*.22,0,7); c.arc(r*.4,-r*.1,r*.16,0,7); c.fill();
  c.restore(); }

/* silueta humana (misma figura del simulador de barrera primaria) */
var SIL=(function(){
  var S=[316,140], RH=[
    [[318,158],[320,170],[322,180]],[[334,192],[362,194],[390,202]],[[414,209],[426,228],[428,256]],[[431,300],[437,345],[441,385]],
    [[446,430],[452,468],[455,500]],[[458,522],[468,540],[462,562]],[[457,578],[444,582],[438,568]],[[434,556],[436,540],[432,522]],
    [[430,512],[430,506],[430,500]],[[426,465],[420,430],[414,392]],[[410,350],[404,305],[396,272]],[[392,262],[388,262],[384,268]],
    [[382,305],[374,345],[370,382]],[[367,410],[380,440],[384,470]],[[390,520],[384,600],[374,662]],[[369,705],[376,765],[366,820]],
    [[366,842],[390,852],[384,868]],[[380,878],[334,878],[328,868]],[[324,856],[332,836],[330,822]],[[326,762],[327,705],[322,662]],
    [[316,600],[312,540],[306,502]],[[304,494],[302,492],[300,492]]];
  var d='M'+S[0]+' '+S[1], i, pts=[S];
  RH.forEach(function(s){ d+=' C'+s[0]+' '+s[1]+' '+s[2]; pts.push(s[2]); });
  var mx=function(p){ return (600-p[0])+','+p[1]; };
  for(i=RH.length-1;i>=0;i--){ var s=RH[i], st=pts[i]; d+=' C'+mx(s[1])+' '+mx(s[0])+' '+mx(st); }
  d+=' Z';
  var head='M254 92 A46 58 0 1 0 346 92 A46 58 0 1 0 254 92 Z', ears='M247 94 A7 14 0 1 0 261 94 A7 14 0 1 0 247 94 Z M339 94 A7 14 0 1 0 353 94 A7 14 0 1 0 339 94 Z';
  var o={}; try{ o.body=new Path2D(d); o.head=new Path2D(head); o.ears=new Path2D(ears); o.neck=new Path2D('M286 136 L314 136 L318 170 L282 170 Z'); }catch(e){}
  o.tc=document.createElement('canvas').getContext('2d'); return o; })();

function anBody(ox,oy,s){
  var b={ox:ox,oy:oy,s:s};
  b.L=function(X,Y){ return [(X-ox)/s+300,(Y-oy)/s+30]; };
  b.S=function(x,y){ return [ox+(x-300)*s,oy+(y-30)*s]; };
  b.inside=function(X,Y){ var p=b.L(X,Y), c=SIL.tc; return c.isPointInPath(SIL.body,p[0],p[1])||c.isPointInPath(SIL.head,p[0],p[1])||c.isPointInPath(SIL.ears,p[0],p[1])||c.isPointInPath(SIL.neck,p[0],p[1]); };
  b.normal=function(X,Y){ var nx=0,ny=0; for(var i=0;i<12;i++){ var a=i*Math.PI/6, cx=Math.cos(a), cy=Math.sin(a); if(!b.inside(X+cx*12,Y+cy*12)){ nx+=cx; ny+=cy; } } var l=Math.hypot(nx,ny); if(l<1e-6){ var a2=Math.random()*6.28; return [Math.cos(a2),Math.sin(a2)]; } return [nx/l,ny/l]; };
  b.draw=function(c,fill,stroke){ c.save(); c.translate(ox,oy); c.scale(s,s); c.translate(-300,-30);
    c.lineJoin='round'; c.strokeStyle=stroke; c.lineWidth=7/s; [SIL.ears,SIL.head,SIL.neck,SIL.body].forEach(function(p){ c.stroke(p); });
    c.fillStyle=fill; [SIL.ears,SIL.head,SIL.neck,SIL.body].forEach(function(p){ c.fill(p); }); c.restore(); };
  b.randIn=function(){ for(var n=0;n<200;n++){ var x=170+Math.random()*260, y=40+Math.random()*830, q=b.S(x,y); if(b.inside(q[0],q[1])) return q; } return b.S(300,400); };
  return b; }

function anMix(a,b,u){ var A=parseInt(a.slice(1),16), B=parseInt(b.slice(1),16); function ch(sh){ return Math.round(((A>>sh)&255)*(1-u)+((B>>sh)&255)*u); } return 'rgb('+ch(16)+','+ch(8)+','+ch(0)+')'; }

function anRing(c,x,y,u,col){ c.save(); c.globalAlpha=Math.max(0,1-u); c.strokeStyle=col; c.lineWidth=4; c.beginPath(); c.arc(x,y,8+22*u,0,7); c.stroke(); c.restore(); }

/* microorganismos que rodean un cuerpo: llegan, rebotan en la piel o entran por una herida */
function anOutsideStep(m,b,dt,wounds,onBounce,onEnter,muc){
  var sp=Math.hypot(m.vx,m.vy)||1, dx=m.tx-m.x, dy=m.ty-m.y, dl=Math.hypot(dx,dy)||1, V=m.sp;
  m.vx+=((dx/dl)*V-m.vx)*Math.min(1,dt*1.3)+(Math.random()-.5)*60*dt; m.vy+=((dy/dl)*V-m.vy)*Math.min(1,dt*1.3)+(Math.random()-.5)*60*dt;
  var nx=m.x+m.vx*dt, ny=m.y+m.vy*dt; m.ang=Math.atan2(m.vy,m.vx);
  if(muc&&m.muc){ var hd=b.L(nx,ny); if(Math.hypot((hd[0]-300)/50,(hd[1]-92)/62)<1.05){ m.x=nx; m.y=ny; if(Math.hypot(hd[0]-m.muc.x,hd[1]-m.muc.y)<7) onEnter(m,'muc'); return; } }
  if(!b.inside(m.x,m.y)&&b.inside(nx,ny)){
    var L=b.L(nx,ny);
    for(var i=0;i<wounds.length;i++){ if(Math.hypot(L[0]-wounds[i][0],L[1]-wounds[i][1])<30){ m.x=nx; m.y=ny; onEnter(m,'w'); return; } }
    var n=b.normal(m.x,m.y), d=m.vx*n[0]+m.vy*n[1]; if(d<0){ m.vx-=2*d*n[0]; m.vy-=2*d*n[1]; }
    m.vx*=.9; m.vy*=.9; m.tx=m.x+n[0]*900+(Math.random()-.5)*300; m.ty=m.y+n[1]*900+(Math.random()-.5)*300; m.out=true; onBounce(m); return; }
  m.x=nx; m.y=ny; }

/* ---------- 1) Dos personas: piel sana y piel con heridas ---------- */
ANIMS.dosCuerpos=function(el){
  var LW=1600,LH=760, P, fx, T=0, spT=0, CAP=16;
  var WOUNDS=[[449,452,.15],[231,690,-.1],[167,330,-.1]];
  function reset(){ P=[{b:anBody(400,40,.79),w:[],m:[],inN:0,inf:0},{b:anBody(1200,40,.79),w:WOUNDS,m:[],inN:0,inf:0}]; fx=[]; T=0; }
  function spawn(pi){ var p=P[pi], x0=pi*800, side=Math.random(), x, y;
    if(side<.38){ x=x0+20; y=60+Math.random()*640; } else if(side<.76){ x=x0+780; y=60+Math.random()*640; } else { x=x0+60+Math.random()*680; y=10; }
    var t; if(pi===1&&Math.random()<.5){ var w=WOUNDS[(Math.random()*3)|0]; t=p.b.S(w[0],w[1]); } else t=p.b.randIn();
    p.m.push({x:x,y:y,vx:0,vy:0,tx:t[0],ty:t[1],sp:80+Math.random()*40,ang:0,st:'o',col:Math.random()<.5?'g':'p',div:1+Math.random()*2}); }
  reset();
  var H=animHost(el,LW,LH,{
    step:function(dt){ T+=dt; spT+=dt;
      if(spT>.9){ spT=0; [0,1].forEach(function(pi){ var n=P[pi].m.filter(function(m){return m.st==='o';}).length; if(n<4) spawn(pi); }); }
      P.forEach(function(p,pi){ var b=p.b, x0=pi*800;
        p.m.forEach(function(m){
          if(m.st==='o'){ anOutsideStep(m,b,dt,p.w,function(mm){ fx.push({x:mm.x,y:mm.y,u:0}); },function(mm){ if(p.inN>=CAP){ mm.dead=1; return; } mm.st='i'; mm.vx*=.3; mm.vy*=.3; p.inN++; fx.push({x:mm.x,y:mm.y,u:0,red:1}); });
            if(m.x<x0-30||m.x>x0+830||m.y<-40||m.y>LH+40) m.dead=1; }
          else { m.ang+=(Math.random()-.5)*4*dt; var v=48, nx=m.x+Math.cos(m.ang)*v*dt, ny=m.y+Math.sin(m.ang)*v*dt; if(b.inside(nx,ny)){ m.x=nx; m.y=ny; } else m.ang+=Math.PI*(.6+Math.random()*.8);
            m.div-=dt; if(m.div<=0){ m.div=2.5+Math.random()*2; if(p.inN<CAP){ p.m.push({x:m.x+4,y:m.y+4,vx:0,vy:0,ang:Math.random()*6.28,st:'i',col:m.col,div:1.6+Math.random()*1.6}); p.inN++; } } } });
        p.m=p.m.filter(function(m){return !m.dead;}); p.inf+=((Math.min(1,p.inN/12))-p.inf)*Math.min(1,dt*1.5); });
      fx.forEach(function(f){ f.u+=dt*2.2; }); fx=fx.filter(function(f){return f.u<1;}); },
    draw:function(c){
      c.save(); c.setLineDash([10,12]); c.strokeStyle='#ced4da'; c.lineWidth=3; c.beginPath(); c.moveTo(800,20); c.lineTo(800,LH-20); c.stroke(); c.restore();
      P.forEach(function(p,pi){ var b=p.b, x0=pi*800;
        if(p.inf>.35){ var cg=b.S(300,420), g=c.createRadialGradient(cg[0],cg[1],50,cg[0],cg[1],420); g.addColorStop(0,'rgba(250,82,82,'+(.22*p.inf)+')'); g.addColorStop(1,'rgba(250,82,82,0)'); c.fillStyle=g; c.fillRect(x0,0,800,LH); }
        b.draw(c,anMix('#f8dcc8','#f59c9c',p.inf*.85),anMix('#c98f6b','#c92a2a',p.inf));
        p.w.forEach(function(w){ var q=b.S(w[0],w[1]); c.save(); c.translate(q[0],q[1]); c.rotate(w[2]); c.fillStyle='#e03131'; c.beginPath(); c.ellipse(0,0,9,24,0,0,7); c.fill(); c.fillStyle='#ffa8a8'; c.beginPath(); c.ellipse(0,0,4,15,0,0,7); c.fill(); c.restore(); });
        p.m.forEach(function(m){ if(m.st==='i') anBac(c,m.x,m.y,8,m.ang,T,m.col,.95); });
        p.m.forEach(function(m){ if(m.st==='o') anBac(c,m.x,m.y,11,m.ang,T,m.col); });
        anTxt(c,'Persona '+(pi+1),x0+40,48,40,'#13233a',800,'left',"'Domine',Georgia,serif");
        var lab, bg; if(p.inN===0){ lab='Sana'; bg='#2b8a3e'; } else if(p.inf<.6){ lab='Infectándose…'; bg='#e8590c'; } else { lab='Enferma'; bg='#c92a2a'; }
        anPill(c,lab,x0+40,104,30,bg,'#fff');
        if(p.inf>.6){ var hq=b.S(372,40); c.save(); c.globalAlpha=.6+.4*Math.sin(T*5); c.strokeStyle='#e03131'; c.lineWidth=5; for(var j=0;j<3;j++){ c.beginPath(); for(var s2=0;s2<=10;s2++){ var yy=hq[1]-s2*5; c[s2?'lineTo':'moveTo'](hq[0]+j*18+Math.sin(s2*.9+T*6)*4,yy); } c.stroke(); } c.restore(); } });
      fx.forEach(function(f){ anRing(c,f.x,f.y,f.u,f.red?'#e03131':'#339af0'); }); } });
  H.btn('Reiniciar',reset);
  return H.stop; };

/* ---------- 2) Primera barrera: piel, mucosas y microbiota ---------- */
function anTag(c,x,y,col,tit,cnt,tx,ty){ c.save(); c.strokeStyle=col; c.lineWidth=4; c.setLineDash([2,8]); c.lineCap='round'; c.beginPath(); c.moveTo(x,y); c.lineTo(tx,ty); c.stroke(); c.restore(); c.fillStyle=col; c.beginPath(); c.arc(tx,ty,8,0,7); c.fill(); anPill(c,tit,x,y-22,32,col,'#fff','center'); if(cnt) anTxt(c,cnt,x,y+24,25,col,800,'center'); }

function anCard(c,x,y,w,h,col,tit,l1,cnt,tx,ty,warn){
  if(tx!=null){ c.save(); c.strokeStyle=col; c.lineWidth=4; c.setLineDash([2,8]); c.lineCap='round'; c.beginPath(); c.moveTo(x,y+h/2); c.lineTo(tx,ty); c.stroke(); c.restore(); c.fillStyle=col; c.beginPath(); c.arc(tx,ty,8,0,7); c.fill(); }
  c.save(); c.shadowColor='rgba(19,35,58,.15)'; c.shadowBlur=18; anRR(c,x,y,w,h,22); c.fillStyle=warn?'#fff5f5':'#fff'; c.fill(); c.restore();
  anRR(c,x,y,14,h,7); c.fillStyle=col; c.fill();
  anTxt(c,tit,x+36,y+38,36,col,800,'left',"'Domine',Georgia,serif"); anTxt(c,l1,x+36,y+82,25,warn?'#c92a2a':'#334155',700);
  if(cnt) anPill(c,cnt,x+w-20,y+38,24,col,'#fff','right'); }

ANIMS.primeraBarrera=function(el){
  var NAR=el.hasAttribute('data-narrow'), SIM=el.hasAttribute('data-sim');
  var LW=NAR?900:1600, LH=NAR?960:860, XR=NAR?900:1040, CAP=14;
  var b=NAR?anBody(450,90,.92):anBody(520,50,.86);
  var opt={w:false,muc:true,mb:true};
  var WOUNDS=[[449,452,.15],[231,690,-.1],[167,330,-.1]];
  var MUC=[{x:300,y:113,n:1},{x:300,y:131,n:0}];
  var PM=[[300,131],[300,175],[299,250],[302,310],[322,345],[318,385],[300,420]], PN=[[300,113],[300,150]].concat(PM.slice(1)), PL=[[300,113],[300,160],[300,205],[272,250]];
  var GUT={x:300,y:450,rx:58,ry:44};
  var M, fx, T, spT, nB, nT, nE, nI, inN, inf, MB;
  function reset(){ M=[]; fx=[]; T=0; spT=0; nB=0; nT=0; nE=0; nI=0; inN=0; inf=0; MB=[];
    for(var i=0;i<22;i++) MB.push({a:Math.random()*6.28,r:.25+Math.random()*.7,ph:Math.random()*6,an:Math.random()*6,col:['#fcc419','#74c0fc','#ffa8a8','#8ce99a'][i%4]}); }
  function spawn(){ var side=Math.random(), x, y; if(side<.4){ x=20; y=60+Math.random()*(LH-160); } else if(side<.75){ x=XR-10; y=60+Math.random()*(LH-160); } else { x=60+Math.random()*(XR-100); y=10; }
    var m={x:x,y:y,vx:0,vy:0,sp:80+Math.random()*40,ang:0,st:'o',col:Math.random()<.5?'g':'p'}, r=Math.random(), t;
    if(r<.42){ var mu=MUC[Math.random()<.55?0:1]; m.muc=mu; t=b.S(mu.x,mu.y); }
    else if(opt.w&&r<.75){ var w=WOUNDS[(Math.random()*3)|0]; t=b.S(w[0],w[1]); } else t=b.randIn();
    m.tx=t[0]; m.ty=t[1]; M.push(m); }
  function goIn(m){ if(inN>=CAP){ m.dead=1; return; } m.st='i'; m.div=3+Math.random()*2; m.ang=Math.random()*6.28; inN++; nI++; fx.push({x:m.x,y:m.y,u:0,red:1}); }
  function enterMuc(m){ var q=b.S(m.muc.x,m.muc.y); m.x=q[0]; m.y=q[1];
    if(m.muc.n){ if(!opt.muc){ m.st='p'; m.path=PL; m.pi=1; m.end='lung'; return; } if(Math.random()<.55){ trap(m); return; } m.st='p'; m.path=PN; m.pi=1; m.end='gut'; }
    else { if(Math.random()<.3){ trap(m); return; } m.st='p'; m.path=PM; m.pi=1; m.end='gut'; } }
  function trap(m){ m.st='t'; m.k=0; nT++; m.x+=(Math.random()-.5)*12; m.y+=(Math.random()-.5)*8; }
  reset();
  var H=animHost(el,LW,LH,{
    step:function(dt){ T+=dt; spT+=dt; if(spT>(NAR?.55:.4)){ spT=0; if(M.filter(function(m){return m.st==='o';}).length<(NAR?6:9)) spawn(); }
      M.forEach(function(m){
        if(m.st==='o'){ anOutsideStep(m,b,dt,opt.w?WOUNDS:[],function(mm){ nB++; fx.push({x:mm.x,y:mm.y,u:0}); },function(mm,kind){ if(kind==='w') goIn(mm); else enterMuc(mm); },MUC[0]);
          if(m.x<-40||m.x>XR+60||m.y<-40||m.y>LH+40) m.dead=1; }
        else if(m.st==='t'){ m.k+=dt; if(m.k>2.6) m.dead=1; }
        else if(m.st==='p'){ var q=m.path[m.pi], s=b.S(q[0],q[1]), dx=s[0]-m.x, dy=s[1]-m.y, d=Math.hypot(dx,dy), v=75*b.s; m.ang=Math.atan2(dy,dx);
          if(d<v*dt+1){ m.x=s[0]; m.y=s[1]; m.pi++; if(m.pi>=m.path.length){ if(m.end==='gut'&&opt.mb){ m.st='mb'; m.k=0; } else goIn(m); } } else { m.x+=dx/d*v*dt; m.y+=dy/d*v*dt; } }
        else if(m.st==='mb'){ m.k+=dt; if(m.k>1.6){ m.dead=1; nE++; } }
        else if(m.st==='i'){ m.ang+=(Math.random()-.5)*4*dt; var vv=40, nx=m.x+Math.cos(m.ang)*vv*dt, ny=m.y+Math.sin(m.ang)*vv*dt; if(b.inside(nx,ny)){ m.x=nx; m.y=ny; } else m.ang+=Math.PI*(.6+Math.random()*.8);
          m.div-=dt; if(m.div<=0){ m.div=3+Math.random()*2; if(inN<CAP){ M.push({x:m.x+3,y:m.y+3,st:'i',ang:Math.random()*6.28,col:m.col,div:3+Math.random()*2}); inN++; } } } });
      M=M.filter(function(m){return !m.dead;}); inf+=((Math.min(1,inN/10))-inf)*Math.min(1,dt*1.5);
      fx.forEach(function(f){ f.u+=dt*2.2; }); fx=fx.filter(function(f){return f.u<1;}); },
    draw:function(c){
      if(inf>.35){ var cg=b.S(300,420), g=c.createRadialGradient(cg[0],cg[1],50,cg[0],cg[1],420); g.addColorStop(0,'rgba(250,82,82,'+(.2*inf)+')'); g.addColorStop(1,'rgba(250,82,82,0)'); c.fillStyle=g; c.fillRect(0,0,XR,LH); }
      b.draw(c,anMix('#f8dcc8','#f59c9c',inf*.85),anMix('#c98f6b','#c92a2a',inf));
      /* vía respiratoria, tubo digestivo e intestino (dentro de la silueta) */
      c.save(); c.translate(b.ox,b.oy); c.scale(b.s,b.s); c.translate(-300,-30); c.lineCap='round'; c.lineJoin='round';
      c.fillStyle='rgba(255,201,201,.55)'; [[272,255],[328,255]].forEach(function(l){ c.beginPath(); c.ellipse(l[0],l[1],22,42,0,0,7); c.fill(); });
      c.strokeStyle='rgba(232,140,120,.55)'; c.lineWidth=11; c.beginPath(); PN.forEach(function(p,i){ c[i?'lineTo':'moveTo'](p[0],p[1]); }); c.stroke(); c.beginPath(); c.moveTo(300,131); c.lineTo(300,175); c.stroke();
      c.fillStyle=opt.mb?'#fff0f0':'#f1f3f5'; c.strokeStyle=opt.mb?'#f08c8c':'#adb5bd'; c.lineWidth=4; c.beginPath(); c.ellipse(GUT.x,GUT.y,GUT.rx,GUT.ry,0,0,7); c.fill(); c.stroke();
      c.strokeStyle=opt.mb?'rgba(240,140,140,.6)':'rgba(173,181,189,.6)'; c.lineWidth=3; for(var k=0;k<3;k++){ c.beginPath(); c.ellipse(GUT.x,GUT.y,GUT.rx*(.75-k*.22),GUT.ry*(.7-k*.2),0,0,7); c.stroke(); }
      if(opt.muc){ c.fillStyle='rgba(216,245,162,.85)'; c.beginPath(); c.ellipse(300,114,11,7,0,0,7); c.fill(); }
      c.restore();
      /* microbiota */
      MB.forEach(function(q,i){ if(!opt.mb&&i>=4) return; var lx=GUT.x+Math.cos(q.a+T*.15)*GUT.rx*q.r*.85, ly=GUT.y+Math.sin(q.a+T*.15)*GUT.ry*q.r*.85, s=b.S(lx,ly); c.save(); c.translate(s[0],s[1]); c.rotate(q.an+Math.sin(T*2+q.ph)*.4); anRR(c,-6,-3.5,12,7,3.5); c.fillStyle=q.col; c.globalAlpha=opt.mb?1:.5; c.fill(); c.restore(); });
      if(opt.w) WOUNDS.forEach(function(w){ var q=b.S(w[0],w[1]); c.save(); c.translate(q[0],q[1]); c.rotate(w[2]); c.fillStyle='#e03131'; c.beginPath(); c.ellipse(0,0,8,22,0,0,7); c.fill(); c.fillStyle='#ffa8a8'; c.beginPath(); c.ellipse(0,0,3.5,14,0,0,7); c.fill(); c.restore(); });
      M.forEach(function(m){
        if(m.st==='t'){ var a=Math.max(0,1-Math.max(0,m.k-1.8)/.8); c.save(); c.globalAlpha=.6*a; c.fillStyle='#d8f5a2'; c.beginPath(); c.arc(m.x,m.y,14,0,7); c.fill(); c.restore(); anBac(c,m.x,m.y,7,m.ang,0,m.col,a*.85); }
        else if(m.st==='p'||m.st==='i') anBac(c,m.x,m.y,7,m.ang,T,m.col);
        else if(m.st==='mb'){ var u=Math.min(1,m.k/1.6); for(var j=0;j<5;j++){ var a2=j*1.256+T, rr=26-16*Math.min(1,m.k/.6); c.save(); c.translate(m.x+Math.cos(a2)*rr,m.y+Math.sin(a2)*rr); c.rotate(a2); anRR(c,-6,-3.5,12,7,3.5); c.fillStyle=['#fcc419','#74c0fc','#ffa8a8','#8ce99a','#fcc419'][j]; c.fill(); c.restore(); } anBac(c,m.x,m.y,7*(1-u*.6),m.ang,T,m.col,1-u); } });
      M.forEach(function(m){ if(m.st==='o') anBac(c,m.x,m.y,11,m.ang,T,m.col); });
      fx.forEach(function(f){ anRing(c,f.x,f.y,f.u,f.red?'#e03131':'#339af0'); });
      var nq=b.S(300,113), aq=b.S(446,440), gq=b.S(GUT.x-GUT.rx,GUT.y);
      if(NAR){ anTag(c,140,170,'#e8590c','Mucosas','Atrapados: '+nT,nq[0]-8,nq[1]); anTag(c,770,600,'#1c7ed6','Piel','Rebotan: '+nB,aq[0]+4,aq[1]); anTag(c,130,520,'#2b8a3e','Microbiota','Eliminados: '+nE,gq[0],gq[1]); }
      else { var X0=1100, CW=470;
        anCard(c,X0,360,CW,120,'#1c7ed6','Piel',opt.w?'Con heridas: entran por ellas.':'Sana: impide que entren.','Rebotan: '+nB,aq[0]+4,aq[1],opt.w);
        anCard(c,X0,40,CW,120,'#e8590c','Mucosas',opt.muc?'El mucus atrapa a muchos.':'Sin mucosa: pasan a los pulmones.','Atrapados: '+nT,nq[0]+10,nq[1],!opt.muc);
        anCard(c,X0,200,CW,120,'#2b8a3e','Microbiota',opt.mb?'Las bacterias buenas los eliminan.':'Mala alimentación: microbiota débil.','Eliminados: '+nE,gq[0]+2*GUT.rx*b.s,gq[1],!opt.mb);
        var lab, bg; if(nI===0){ lab='Sano'; bg='#2b8a3e'; } else if(inf<.6){ lab='Infectándose…'; bg='#e8590c'; } else { lab='Enfermo'; bg='#c92a2a'; }
        anPill(c,lab,X0,540,32,bg,'#fff'); anTxt(c,'Ingresaron al cuerpo: '+nI,X0,600,27,'#334155',800); } } });
  if(SIM){ H.tog('Heridas en la piel',function(v){ opt.w=v; }); H.tog('Sin mucosa nasal',function(v){ opt.muc=!v; }); H.tog('Mala alimentación',function(v){ opt.mb=!v; }); }
  H.btn('Reiniciar',reset);
  return H.stop; };

/* ---------- 3) Segunda barrera: fagocitosis ---------- */
ANIMS.fagocitosis=function(el){
  var NAR=el.hasAttribute('data-narrow'), SIM=el.hasAttribute('data-sim');
  var LW=NAR?900:1600, LH=NAR?960:(SIM?860:760), SKY=NAR?170:(SIM?190:120), SK2=SKY+80, VY=NAR?790:(SIM?755:665), HW=55;
  var nW=1, low=0, M, PH, R, fx, T, spT, dead, burst;
  var LOWTXT=[null,['Pocos fagocitos: quimioterapia','Afecta la médula ósea, donde se forman los glóbulos blancos.'],['Pocos fagocitos: desnutrición','Sin nutrientes, el cuerpo fabrica menos glóbulos blancos.']];
  function gaps(){ return nW===1?[LW/2]:(nW===2?[LW*.3,LW*.7]:[LW*.17,LW*.5,LW*.83]); }
  function inGap(x){ var g=gaps(); for(var i=0;i<g.length;i++) if(Math.abs(x-g[i])<HW-8) return g[i]; return null; }
  function nPh(){ return low?1:(NAR?3:4); }
  function newPh(i){ return {x:LW*(.12+.25*i)%LW,y:VY,vx:40,vy:0,st:'v',ang:0,ph:Math.random()*6}; }
  function setPh(){ var n=nPh(); if(PH.length>n) PH=PH.slice(0,n); while(PH.length<n) PH.push(newPh(PH.length)); }
  function reset(){ M=[]; fx=[]; T=0; spT=0; dead=0; burst=NAR?5:8; R=[]; for(var i=0;i<22;i++) R.push({x:Math.random()*LW,y:VY+(Math.random()-.5)*50,a:Math.random()*3}); PH=[]; setPh(); }
  function spawnOut(near){ var g=gaps(), gc=g[(Math.random()*g.length)|0], x=near?gc-120+Math.random()*240:80+Math.random()*(LW-160); M.push({x:x,y:10+Math.random()*60,vx:(Math.random()-.5)*40,vy:40,st:'o',ang:1.57,col:Math.random()<.5?'g':'p',tg:near?gc:(Math.random()<.45?gc:null),div:3+Math.random()*3}); }
  reset();
  var H=animHost(el,LW,LH,{
    step:function(dt){ T+=dt; spT+=dt;
      if(burst>0&&spT>.25){ spT=0; burst--; spawnOut(true); } else if(spT>(SIM?.9:1.2)){ spT=0; if(M.filter(function(m){return m.st==='o';}).length<(SIM?4+2*nW:6)) spawnOut(SIM&&Math.random()<.6); }
      var inM=M.filter(function(m){return m.st==='i';}), CAPI=low?(NAR?20:30):(NAR?8:14), sp=low?50:95;
      M.forEach(function(m){
        if(m.st==='o'){ if(m.tg!=null){ m.vx+=((m.tg-m.x)*.8-m.vx)*dt; } m.vx+=(Math.random()-.5)*50*dt; m.vy+=((m.up?-70:55)-m.vy)*dt*2; var ny=m.y+m.vy*dt; m.x+=m.vx*dt; m.ang=Math.atan2(m.vy,m.vx);
          if(ny+10>SKY&&m.y+10<=SKY){ var gx=inGap(m.x); if(gx!=null){ m.st='g'; m.gx=gx; m.ang=1.57; fx.push({x:m.x,y:SKY+30,u:0,red:1}); } else { m.vy=-Math.abs(m.vy)*.8; m.up=true; m.tg=null; fx.push({x:m.x,y:SKY,u:0}); m.k=0; } }
          else m.y=ny; if(m.vy<0){ m.k=(m.k||0)+dt; if(m.k>2.5) m.dead=1; } if(m.x<-30||m.x>LW+30) m.dead=1; }
        else if(m.st==='g'){ m.y+=70*dt; m.x+=(m.gx-m.x)*dt; if(m.y>SK2+30){ m.st='i'; m.ang=1.57+(Math.random()-.5)*2; } }
        else if(m.st==='i'){ m.ang+=(Math.random()-.5)*3*dt; var v=26, nx=m.x+Math.cos(m.ang)*v*dt, ny2=m.y+Math.sin(m.ang)*v*dt;
          if(nx<30||nx>LW-30||ny2<SK2+18||ny2>VY-62){ m.ang=Math.atan2((SK2+VY)/2-m.y,LW/2-m.x)+(Math.random()-.5); m.x+=Math.cos(m.ang)*2; m.y+=Math.sin(m.ang)*2; } else { m.x=nx; m.y=ny2; }
          m.div-=dt; if(m.div<=0){ m.div=(low?2.2:3)+Math.random()*3; if(inM.length<CAPI) M.push({x:m.x+6,y:m.y+4,st:'i',ang:Math.random()*6.28,col:m.col,div:3+Math.random()*3}); } }
        else if(m.st==='e'){ m.k+=dt; var h=m.host; m.x+=(h.x+m.ox-m.x)*Math.min(1,dt*8); m.y+=(h.y+m.oy-m.y)*Math.min(1,dt*8); if(m.k>2.4){ m.dead=1; dead++; } } });
      M=M.filter(function(m){return !m.dead;});
      inM=M.filter(function(m){return m.st==='i';});
      var hunting=PH.filter(function(p){return p.st!=='v';}).length;
      PH.forEach(function(p){ p.ph+=dt;
        if(p.st==='v'){ p.x+=40*dt; if(p.x>LW+50) p.x=-50; p.y=VY+Math.sin(p.ph)*6; if(inM.length>hunting*3&&p.x>100&&p.x<LW-100&&Math.random()<dt*.8){ p.st='x'; hunting++; } }
        else if(p.st==='x'){ p.y-=60*dt; p.ang=-1.57; if(p.y<VY-95) p.st='h'; }
        else { var best=null,bd=1e9; inM.forEach(function(m){ if(m.claim&&m.claim!==p) return; var d=Math.hypot(m.x-p.x,m.y-p.y); if(d<bd){ bd=d; best=m; } });
          var tx, ty, s2; if(best){ best.claim=p; tx=best.x; ty=best.y; s2=sp; } else { tx=p.x+Math.cos(p.ph*.3)*40; ty=p.y+Math.sin(p.ph*.4)*30; s2=20; }
          var dx=tx-p.x, dy=ty-p.y, dl=Math.hypot(dx,dy)||1; p.vx+=(dx/dl*s2-p.vx)*Math.min(1,dt*2); p.vy+=(dy/dl*s2-p.vy)*Math.min(1,dt*2);
          p.x+=p.vx*dt; p.y=Math.max(SK2+45,Math.min(VY-90,p.y+p.vy*dt)); if(Math.hypot(p.vx,p.vy)>8) p.ang=Math.atan2(p.vy,p.vx);
          if(best&&bd<42){ best.st='e'; best.k=0; best.host=p; var a=Math.random()*6.28; best.ox=Math.cos(a)*10; best.oy=Math.sin(a)*10; } } });
      R.forEach(function(r){ r.x+=70*dt; if(r.x>LW+20) r.x=-20; });
      fx.forEach(function(f){ f.u+=dt*2.2; }); fx=fx.filter(function(f){return f.u<1;}); },
    draw:function(c){
      var inN=M.filter(function(m){return m.st==='i';}).length, G=gaps();
      c.fillStyle='#eef6ff'; c.fillRect(-2000,-2000,LW+4000,SKY+2000);
      c.fillStyle='#fff0ec'; c.fillRect(-2000,SKY,LW+4000,LH-SKY+2000);
      if(inN) G.forEach(function(gc){ var g=c.createRadialGradient(gc,SK2,20,gc,SK2,380); g.addColorStop(0,'rgba(250,82,82,'+Math.min(.3,inN*.025)+')'); g.addColorStop(1,'rgba(250,82,82,0)'); c.fillStyle=g; c.fillRect(0,SKY,LW,VY-SKY); });
      c.strokeStyle='rgba(201,143,107,.25)'; c.lineWidth=2; for(var gx=0;gx<14;gx++) for(var gy=0;gy<4;gy++){ var ey=SK2+90+gy*120; if(ey>VY-80) continue; c.beginPath(); c.ellipse(60+gx*115+(gy%2)*55,ey,40,26,0,0,7); c.stroke(); }
      /* piel con heridas */
      var segs=[], x0=-2000; G.forEach(function(gc){ segs.push([x0,gc-HW]); x0=gc+HW; }); segs.push([x0,LW+2000]);
      segs.forEach(function(s){ c.fillStyle='#f3c8a8'; c.fillRect(s[0],SKY,s[1]-s[0],SK2-SKY); c.fillStyle='#e7b08b'; c.fillRect(s[0],SKY,s[1]-s[0],14);
        c.strokeStyle='rgba(166,107,71,.35)'; c.lineWidth=2; for(var x=Math.max(s[0],-60)+30;x<Math.min(s[1],LW+60)-10;x+=52){ c.beginPath(); c.moveTo(x,SKY+14); c.lineTo(x,SK2); c.stroke(); } });
      c.fillStyle='#e03131'; G.forEach(function(gc){ [[gc-HW,1],[gc+HW,-1]].forEach(function(e){ c.beginPath(); c.moveTo(e[0],SKY); for(var j=0;j<=6;j++) c.lineTo(e[0]+e[1]*(j%2?10:2),SKY+j*(SK2-SKY)/6); c.lineTo(e[0],SK2); c.closePath(); c.fill(); }); });
      G.forEach(function(gc){ anPill(c,'Herida',gc,SKY-24,24,'#c92a2a','#fff','center'); });
      /* vaso sanguíneo */
      c.fillStyle='#ffe3e3'; c.fillRect(-2000,VY-48,LW+4000,96); c.strokeStyle='#c92a2a'; c.lineWidth=6; c.beginPath(); c.moveTo(-2000,VY-48); c.lineTo(LW+2000,VY-48); c.moveTo(-2000,VY+48); c.lineTo(LW+2000,VY+48); c.stroke();
      R.forEach(function(r){ c.fillStyle='#fa5252'; c.beginPath(); c.ellipse(r.x,r.y,15,10,r.a,0,7); c.fill(); c.fillStyle='#e03131'; c.beginPath(); c.ellipse(r.x,r.y,6,4,r.a,0,7); c.fill(); });
      anTxt(c,'Vaso sanguíneo',24,(NAR||SIM)?VY-70:VY+76,26,'#c92a2a',800);
      /* fagocitos */
      PH.forEach(function(p){ var r0=36, mv=p.st==='h'&&Math.hypot(p.vx,p.vy)>15?1:0; c.beginPath();
        for(var i=0;i<=48;i++){ var a=i/48*6.2832, d=a-p.ang; var rr=r0*(1+.07*Math.sin(3*a+p.ph*2)+.05*Math.sin(5*a-p.ph*3))+mv*r0*.45*Math.pow(Math.max(0,Math.cos(d)),6); c[i?'lineTo':'moveTo'](p.x+Math.cos(a)*rr,p.y+Math.sin(a)*rr); }
        c.closePath(); c.fillStyle='rgba(208,235,255,.95)'; c.fill(); c.strokeStyle='#1c7ed6'; c.lineWidth=4; c.stroke();
        c.fillStyle='rgba(112,72,232,.55)'; [[-10,-6,11],[6,-10,9],[8,8,10]].forEach(function(n){ c.beginPath(); c.arc(p.x+n[0]-Math.cos(p.ang)*8,p.y+n[1]-Math.sin(p.ang)*8,n[2],0,7); c.fill(); }); });
      M.forEach(function(m){ if(m.st==='e'){ var dg=Math.max(0,(m.k-.8)/1.6), a=1-dg; c.save(); c.globalAlpha=.7*a+.1; c.strokeStyle='#1c7ed6'; c.lineWidth=2; c.beginPath(); c.arc(m.x,m.y,13,0,7); c.stroke(); c.restore(); anBac(c,m.x,m.y,7*(1-dg*.7),m.ang,T,m.col,a); } });
      M.forEach(function(m){ if(m.st==='i'||m.st==='g') anBac(c,m.x,m.y,9,m.ang,T,m.col); else if(m.st==='o') anBac(c,m.x,m.y,11,m.ang,T,m.col); });
      var lp=PH.filter(function(p){return p.st!=='v';})[0]||PH[0]; if(lp) anPill(c,'Fagocito',lp.x,lp.y-62,25,'#1c7ed6','#fff','center');
      anPill(c,'Destruidos: '+dead,LW-30,(NAR||!SIM)?SKY/2-10:40,28,'#2b8a3e','#fff','right');
      if(SIM){ var ok=inN<=6; anPill(c,ok?'Infección controlada':'Infección en aumento',30,40,28,ok?'#2b8a3e':'#c92a2a','#fff');
        anTxt(c,'Fagocitos: '+PH.length,30,82,27,'#1c7ed6',800);
        if(low){ anTxt(c,LOWTXT[low][0],250,82,27,'#c92a2a',800); anTxt(c,LOWTXT[low][1],30,116,24,'#334155',700); } }
      fx.forEach(function(f){ anRing(c,f.x,f.y,f.u,f.red?'#e03131':'#339af0'); }); } });
  if(SIM){ var bw=H.btn('Heridas: 1',function(){ nW=nW%3+1; bw.textContent='Heridas: '+nW; });
    var LB=['Fagocitos: normales','Fagocitos: pocos (quimioterapia)','Fagocitos: pocos (desnutrición)'];
    var bf=H.btn(LB[0],function(){ low=(low+1)%3; bf.textContent=LB[low]; bf.classList.toggle('on',low>0); setPh(); }); }
  H.btn('Agregar microorganismos',function(){ burst+=NAR?5:8; });
  H.btn('Reiniciar',reset);
  return H.stop; };

/* ---------- 4) Tercera barrera: linfocitos, anticuerpos y memoria ---------- */
ANIMS.memoria=function(el){
  var NAR=el.hasAttribute('data-narrow'), MULTI=el.hasAttribute('data-sim');
  var LW=NAR?900:1600, LH=NAR?960:(MULTI?860:760), SCH=NAR?560:(MULTI?580:500);
  var G=NAR?{x0:90,x1:860,y0:650,y1:812}:(MULTI?{x0:110,x1:640,y0:640,y1:810}:{x0:110,x1:1020,y0:560,y1:720});
  var HX=NAR?120:200, HY=NAR?280:(MULTI?250:250), MX=NAR?[330,870]:[480,1540];
  var M, AB, L, MEMS, T, act, pT, A, hist, marks, rate, sT, cnt, BT={};
  var KC={a:['#ff922b','#d9480f','#7048e8'],b:['#69db7c','#2b8a3e','#1864ab']};
  function reset(){ M=[]; AB=[]; T=0; act=null; pT=0; A=0; hist=[]; marks=[]; rate=0; sT=0; MEMS={}; cnt={a:0,b:0};
    L={x:HX,y:HY,hx:HX,hy:HY,st:'idle',k:0}; upd(); }
  function upd(){ if(!BT.r) return; if(MULTI){ BT.a.disabled=!!act; BT.b.disabled=!!act; } else { BT.c1.disabled=!!act||cnt.a>0; BT.c2.disabled=!!act||!MEMS.a; } }
  function spawnM(k){ for(var i=0;i<5;i++) M.push({k:k,x:LW-40+Math.random()*40,y:90+Math.random()*(SCH-160),ex:(NAR?450:850)+Math.random()*(NAR?380:550),ang:Math.PI,ab:0,div:1.4+Math.random(),k2:0}); }
  function start(k){ var via=!!MEMS[k]; act={k:k,via:via,msg:via?'¡La célula de memoria lo reconoce!':((MEMS.a||MEMS.b)?'Microorganismo nuevo: no hay memoria':'Primer contacto')}; pT=0; spawnM(k); cnt[k]++;
    marks.push({t:T,label:MULTI?(k.toUpperCase()+' · '+cnt[k]+'.º contacto'):(cnt[k]===1?'1.er contacto':'2.º contacto')}); if(via) MEMS[k].st='wait'; else L.st='wait'; upd(); }
  function finish(){ act=null; rate=0; upd(); }
  function nearest(c){ var best=null,bd=1e9; M.forEach(function(m){ if(m.die) return; var d=Math.hypot(m.x-c.x,m.y-c.y); if(d<bd){ bd=d; best=m; } }); return [best,bd]; }
  function drawY(c,x,y,a,s,col){ c.save(); c.translate(x,y); c.rotate(a); c.strokeStyle=col; c.lineWidth=Math.max(2,s*.38); c.lineCap='round'; c.beginPath(); c.moveTo(0,s); c.lineTo(0,0); c.lineTo(-s*.8,-s); c.moveTo(0,0); c.lineTo(s*.8,-s); c.stroke(); c.restore(); }
  function drawAg(c,x,y,r,alpha,gray,k){ var C=KC[k||'a']; c.save(); c.globalAlpha=alpha==null?1:alpha; c.fillStyle=gray?'#adb5bd':C[2];
    for(var i=0;i<6;i++){ var a=i*1.047+T*.6; if(k==='b'){ c.beginPath(); c.arc(x+Math.cos(a)*r*1.2,y+Math.sin(a)*r*1.2,r*.32,0,7); c.fill(); } else { c.beginPath(); c.moveTo(x+Math.cos(a-.25)*r*.9,y+Math.sin(a-.25)*r*.9); c.lineTo(x+Math.cos(a)*r*1.55,y+Math.sin(a)*r*1.55); c.lineTo(x+Math.cos(a+.25)*r*.9,y+Math.sin(a+.25)*r*.9); c.fill(); } }
    c.fillStyle=gray?'#ced4da':C[0]; c.beginPath(); c.arc(x,y,r,0,7); c.fill(); c.strokeStyle=gray?'#868e96':C[1]; c.lineWidth=Math.max(2,r*.2); c.stroke(); c.restore(); }
  function drawLy(c,x,y,memK,pulse){ var r=34;
    if(pulse){ c.save(); c.globalAlpha=.35+.25*Math.sin(T*8); c.fillStyle=memK?'#ffd43b':'#63e6be'; c.beginPath(); c.arc(x,y,r+16,0,7); c.fill(); c.restore(); }
    c.fillStyle='#e6fcf5'; c.beginPath(); c.arc(x,y,r,0,7); c.fill(); c.strokeStyle=memK?'#f59f00':'#0ca678'; c.lineWidth=memK?7:4; c.stroke();
    c.fillStyle='rgba(8,127,91,.45)'; c.beginPath(); c.arc(x+3,y+2,22,0,7); c.fill();
    for(var i=0;i<6;i++){ var a=i*1.047+.3; drawY(c,x+Math.cos(a)*(r+7),y+Math.sin(a)*(r+7),a+1.5708,7,'#0ca678'); }
    if(memK) drawAg(c,x+3,y+2,9,1,false,memK); }
  reset();
  var H=animHost(el,LW,LH,{
    step:function(dt){ T+=dt; pT+=dt;
      var alive=M.filter(function(m){return !m.die;}), prod=act?(act.via?MEMS[act.k]:L):null;
      var grow=!(act&&prod&&prod.st==='prod'&&prod.k>(act.via?1.5:2));
      M.forEach(function(m){ if(m.die){ m.k2+=dt; return; } if(m.ex&&m.x>m.ex){ m.x-=110*dt; } else { m.ang+=(Math.random()-.5)*3*dt; var nx=m.x+Math.cos(m.ang)*30*dt, ny=m.y+Math.sin(m.ang)*30*dt; if(nx<MX[0]||nx>MX[1]||ny<60||ny>SCH-40){ m.ang=Math.atan2(SCH/2-m.y,(MX[0]+MX[1])/2-m.x)+(Math.random()-.5); m.x+=Math.cos(m.ang)*2; m.y+=Math.sin(m.ang)*2; } else { m.x=nx; m.y=ny; } }
        m.div-=dt; if(m.div<=0){ m.div=1.5+Math.random(); if(grow&&alive.length<(NAR?12:18)&&!(m.ex&&m.x>m.ex)) M.push({k:m.k,x:m.x-6,y:m.y+6,ang:Math.random()*6.28,ab:0,div:1.5+Math.random(),k2:0}); } });
      M=M.filter(function(m){return !(m.die&&m.k2>1);});
      if(act&&!act.via){ if(L.st==='wait'&&pT>1.5) L.st='go';
        if(L.st==='go'){ var nb=nearest(L); if(nb[0]){ var dx=nb[0].x-L.x, dy=nb[0].y-L.y, dl=Math.hypot(dx,dy)||1; L.x+=dx/dl*280*dt; L.y+=dy/dl*280*dt; if(dl<48){ L.st='rec'; L.k=0; } } }
        else if(L.st==='rec'){ L.k+=dt; if(L.k>1.6) L.st='back'; }
        else if(L.st==='back'){ var dx2=L.hx-L.x, dy2=L.hy-L.y, d2=Math.hypot(dx2,dy2); if(d2<10){ L.x=L.hx; L.y=L.hy; L.st='prod'; L.k=0; } else { L.x+=dx2/d2*280*dt; L.y+=dy2/d2*280*dt; } }
        else if(L.st==='prod'){ L.k+=dt; rate=Math.min(6,1.2*L.k); }
        if(L.st==='prod'&&!alive.length){ L.st='idle'; var kk=act.k; MEMS[kk]={k:kk,x:L.x,y:L.y,tx:HX+(MULTI&&kk==='b'?150:0),ty:HY+(NAR?150:160),st:'idle',k:0}; finish(); } }
      else if(act&&act.via){ var Mm=MEMS[act.k]; if(Mm.st==='wait'&&pT>.5){ Mm.st='prod'; Mm.k=0; } if(Mm.st==='prod'){ Mm.k+=dt; rate=Math.min(16,7+10*Mm.k); } if(Mm.st==='prod'&&!alive.length&&Mm.k>4.5){ Mm.st='idle'; finish(); } }
      for(var q in MEMS){ var mm=MEMS[q]; mm.x+=(mm.tx-mm.x)*Math.min(1,dt*2); mm.y+=(mm.ty-mm.y)*Math.min(1,dt*2); }
      prod=act?(act.via?MEMS[act.k]:L):null; sT+=dt*rate;
      while(sT>=1&&prod){ sT-=1; AB.push({x:prod.x+30,y:prod.y+(Math.random()-.5)*30,a:Math.random()*6.28,st:'f',k:0}); }
      AB.forEach(function(a){ a.k+=dt; if(a.st==='f'){ if(!a.t||a.t.die||a.t.ab>=2){ var best=null,bd=1e9; alive.forEach(function(m){ if(m.ab+(m.claim||0)>=2) return; var d=Math.hypot(m.x-a.x,m.y-a.y); if(d<bd){ bd=d; best=m; } }); if(a.t&&a.t.claim) a.t.claim--; a.t=best; if(best) best.claim=(best.claim||0)+1; }
          if(a.t){ var dx=a.t.x-a.x, dy=a.t.y-a.y, d=Math.hypot(dx,dy)||1; a.x+=dx/d*520*dt; a.y+=dy/d*520*dt; a.a+=dt*6; if(d<20){ a.st='s'; a.t.claim--; a.t.ab++; a.rel=Math.atan2(-dy,-dx); a.m=a.t; if(a.t.ab>=2){ a.t.die=1; a.t.k2=0; } } }
          else { a.x+=40*dt; a.a+=dt*2; if(a.k>3) a.gone=1; } }
        else if(a.m.die&&a.m.k2>1) a.gone=1; });
      AB=AB.filter(function(a){return !a.gone;});
      if(!act) rate=0;
      A+=rate*dt*(act&&act.via?.06:.035); A-=A*dt/9; if(!hist.length||T-hist[hist.length-1].t>.1) hist.push({t:T,a:A,m:alive.length}); },
    draw:function(c){
      c.fillStyle='#fff6f3'; c.fillRect(-2000,-2000,LW+4000,SCH+2000);
      var lh=MULTI?190:150; anRR(c,24,20,MULTI?360:330,lh,18); c.fillStyle='#fff'; c.fill(); c.strokeStyle='#e9ecef'; c.lineWidth=2; c.stroke();
      var ly0=56; drawAg(c,58,ly0,11,1,false,'a'); anTxt(c,MULTI?'Microorganismo A':'Microorganismo',84,ly0+1,24,'#334155',700);
      if(MULTI){ ly0+=40; drawAg(c,58,ly0,11,1,false,'b'); anTxt(c,'Microorganismo B',84,ly0+1,24,'#334155',700); }
      drawY(c,58,ly0+40,0,11,'#1c7ed6'); anTxt(c,'Anticuerpo',84,ly0+41,24,'#334155',700);
      c.fillStyle='#e6fcf5'; c.strokeStyle='#f59f00'; c.lineWidth=4; c.beginPath(); c.arc(58,ly0+80,13,0,7); c.fill(); c.stroke(); anTxt(c,'Célula de memoria',84,ly0+81,24,'#334155',700);
      if(act) anPill(c,act.msg,(MX[0]+MX[1])/2,40,26,act.via?'#e67700':'#087f5b','#fff','center');
      var pr=act&&!act.via&&L.st==='prod';
      drawLy(c,L.x,L.y,null,L.st==='rec'||pr); anTxt(c,L.st==='rec'?'¡Lo reconoce!':'Linfocito',L.x,L.y+62,26,'#087f5b',800,'center');
      for(var q in MEMS){ var mm=MEMS[q]; drawLy(c,mm.x,mm.y,q,act&&act.via&&act.k===q&&mm.st==='prod'); anTxt(c,MULTI?'Memoria '+q.toUpperCase():'Célula de memoria',mm.x,mm.y+64,MULTI?24:26,'#e67700',800,'center'); }
      M.forEach(function(m){ var a=m.die?Math.max(0,1-m.k2):1; drawAg(c,m.x,m.y,13,a,m.die,m.k); });
      AB.forEach(function(a){ if(a.st==='s'){ var al=a.m.die?Math.max(0,1-a.m.k2):1; c.save(); c.globalAlpha=al; drawY(c,a.m.x+Math.cos(a.rel)*24,a.m.y+Math.sin(a.rel)*24,a.rel+1.5708,10,'#1c7ed6'); c.restore(); } else drawY(c,a.x,a.y,a.a,10,'#1c7ed6'); });
      c.fillStyle='#fff'; c.fillRect(-2000,SCH,LW+4000,LH-SCH+2000); c.strokeStyle='#dee2e6'; c.lineWidth=2; c.beginPath(); c.moveTo(-2000,SCH); c.lineTo(LW+2000,SCH); c.stroke();
      c.strokeStyle='#495057'; c.lineWidth=3; c.beginPath(); c.moveTo(G.x0,G.y0-10); c.lineTo(G.x0,G.y1); c.lineTo(G.x1,G.y1); c.stroke();
      anTxt(c,'Tiempo',G.x1,G.y1+22,22,'#495057',700,'right');
      c.save(); c.translate(G.x0-28,(G.y0+G.y1)/2); c.rotate(-1.5708); anTxt(c,'Cantidad',0,0,22,'#495057',700,'center'); c.restore();
      var span=Math.max(45,T), X=function(t){ return G.x0+(t/span)*(G.x1-G.x0); }, Ya=function(v){ return G.y1-Math.min(1,v/4.5)*(G.y1-G.y0); }, Ym=function(v){ return G.y1-Math.min(1,v/(NAR?14:20))*(G.y1-G.y0); };
      marks.forEach(function(mk,i){ var x=X(mk.t); c.save(); c.setLineDash([6,6]); c.strokeStyle='#adb5bd'; c.lineWidth=2; c.beginPath(); c.moveTo(x,G.y0-6); c.lineTo(x,G.y1); c.stroke(); c.restore(); anTxt(c,mk.label,x+6,G.y0-6-(MULTI?(i%2)*22:0),20,'#495057',800); });
      if(hist.length>1){ c.save(); c.setLineDash([8,6]); c.strokeStyle='#fd7e14'; c.lineWidth=3; c.beginPath(); hist.forEach(function(h,i){ c[i?'lineTo':'moveTo'](X(h.t),Ym(h.m)); }); c.stroke(); c.restore();
        c.strokeStyle='#1c7ed6'; c.lineWidth=5; c.beginPath(); hist.forEach(function(h,i){ c[i?'lineTo':'moveTo'](X(h.t),Ya(h.a)); }); c.stroke(); }
      var lx=NAR?G.x0:1060, ly=NAR?SCH+30:(MULTI?SCH+40:585); c.strokeStyle='#1c7ed6'; c.lineWidth=5; c.beginPath(); c.moveTo(lx,ly); c.lineTo(lx+40,ly); c.stroke(); anTxt(c,'Anticuerpos',lx+50,ly+1,22,'#1c7ed6',800);
      c.save(); c.setLineDash([8,6]); c.strokeStyle='#fd7e14'; c.lineWidth=3; c.beginPath(); c.moveTo(lx+230,ly); c.lineTo(lx+270,ly); c.stroke(); c.restore(); anTxt(c,'Microorganismos',lx+280,ly+1,22,'#e8590c',800); } });
  if(MULTI){ BT.a=H.btn('Ingresa microorganismo A',function(){ start('a'); },'pri'); BT.b=H.btn('Ingresa microorganismo B',function(){ start('b'); },'pri'); }
  else { BT.c1=H.btn('1.er contacto',function(){ start('a'); },'pri'); BT.c2=H.btn('2.º contacto',function(){ start('a'); },'pri'); }
  BT.r=H.btn('Reiniciar',reset); upd();
  return H.stop; };

function simBarrera1(box){ var d=document.createElement('div'); d.setAttribute('data-sim','1'); d.style.cssText='flex:1;min-height:0;position:relative'; box.appendChild(d); return ANIMS.primeraBarrera(d); }

function simBarrera2(box){ var d=document.createElement('div'); d.setAttribute('data-sim','1'); d.style.cssText='flex:1;min-height:0;position:relative'; box.appendChild(d); return ANIMS.fagocitosis(d); }

function simBarrera3(box){ var d=document.createElement('div'); d.setAttribute('data-sim','1'); d.style.cssText='flex:1;min-height:0;position:relative'; box.appendChild(d); return ANIMS.memoria(d); }

function simPielHeridas(box){ return ANIMS.dosCuerpos(box); }

function simFagocitosis(box){ return ANIMS.fagocitosis(box); }

function simMemoria(box){ return ANIMS.memoria(box); }
