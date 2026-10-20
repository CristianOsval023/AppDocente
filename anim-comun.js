'use strict';
/* Base de las animaciones (registro ANIMS y ayudas de dibujo compartidas) */
var ANIMS={};

function animHost(el,LW,LH,o){
  if(getComputedStyle(el).position==='static') el.style.position='relative';
  var root=document.createElement('div'); root.className='an-root'; el.appendChild(root);
  var cv=document.createElement('canvas'); root.appendChild(cv);
  var bar=document.createElement('div'); bar.className='an-bar'+(o.barTop?' top':''); root.appendChild(bar);
  var ctx=cv.getContext('2d'), k=1, ox=0, oy=0, dpr=1, alive=true, raf=0, last=0, ro=null;
  function size(){ var w=root.clientWidth||LW, h=root.clientHeight||LH; dpr=Math.min(2,window.devicePixelRatio||1);
    cv.width=Math.round(w*dpr); cv.height=Math.round(h*dpr); k=Math.min(w/LW,h/LH); ox=(w-LW*k)/2; oy=(h-LH*k)/2;
    var fs=+el.getAttribute('data-fs'); root.style.fontSize=(fs||Math.max(12,Math.min(30,w/68)))+'px'; }
  function frame(ts){ if(!alive) return; var dt=last?Math.min(.05,(ts-last)/1000):0; last=ts;
    if(!o.paused) o.step(dt);
    ctx.setTransform(1,0,0,1,0,0); ctx.fillStyle=o.bg||'#fbfcfe'; ctx.fillRect(0,0,cv.width,cv.height);
    ctx.setTransform(dpr*k,0,0,dpr*k,dpr*ox,dpr*oy); o.draw(ctx); raf=requestAnimationFrame(frame); }
  size(); if(typeof ResizeObserver!=='undefined'){ ro=new ResizeObserver(size); ro.observe(root); } else window.addEventListener('resize',size);
  raf=requestAnimationFrame(frame);
  function btn(label,fn,cls){ var b=document.createElement('button'); b.textContent=label; if(cls) b.className=cls; b.onclick=fn; bar.appendChild(b); return b; }
  function tog(label,fn){ var b=btn(label,function(){ var v=!b.classList.contains('on'); b.classList.toggle('on',v); fn(v); }); return b; }
  return {root:root,bar:bar,btn:btn,tog:tog,stop:function(){ alive=false; cancelAnimationFrame(raf); if(ro) ro.disconnect(); else window.removeEventListener('resize',size); }};
}

/* utilidades de dibujo */
function anRR(c,x,y,w,h,r){ c.beginPath(); c.moveTo(x+r,y); c.lineTo(x+w-r,y); c.quadraticCurveTo(x+w,y,x+w,y+r); c.lineTo(x+w,y+h-r); c.quadraticCurveTo(x+w,y+h,x+w-r,y+h); c.lineTo(x+r,y+h); c.quadraticCurveTo(x,y+h,x,y+h-r); c.lineTo(x,y+r); c.quadraticCurveTo(x,y,x+r,y); c.closePath(); }

function anTxt(c,s,x,y,sz,col,wt,al,font){ c.font=(wt||600)+' '+sz+'px '+(font||"'Nunito Sans',Arial,sans-serif"); c.fillStyle=col; c.textAlign=al||'left'; c.textBaseline='middle'; c.fillText(s,x,y); }

function anPill(c,s,x,y,sz,bg,fg,al){ c.font='800 '+sz+'px '+"'Nunito Sans',Arial,sans-serif"; var w=c.measureText(s).width+sz*1.2, h=sz*1.6, x0=al==='right'?x-w:(al==='center'?x-w/2:x); anRR(c,x0,y-h/2,w,h,h/2); c.fillStyle=bg; c.fill(); anTxt(c,s,x0+w/2,y+1,sz,fg,800,'center'); }
