(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  Object.assign(canvas.style, { position:'fixed', inset:'0', width:'100%', height:'100%', pointerEvents:'none', zIndex:'9999' });
  document.body.append(canvas);
  const ctx=canvas.getContext('2d'); if(!ctx) return;
  let w=0,h=0,flakes=[],raf=0;
  const resize=()=>{const d=Math.min(devicePixelRatio||1,1.5);w=innerWidth;h=innerHeight;canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0);flakes=Array.from({length:Math.min(90,Math.round(w/16))},()=>({x:Math.random()*w,y:Math.random()*h,r:1+Math.random()*2.2,s:.5+Math.random()*1.1,a:.25+Math.random()*.55,dr:(Math.random()-.5)*.6}))};
  const tick=()=>{ctx.clearRect(0,0,w,h);for(const f of flakes){ctx.beginPath();ctx.fillStyle=`rgba(255,255,255,${f.a})`;ctx.arc(f.x,f.y,f.r,0,Math.PI*2);ctx.fill();f.y+=f.s;f.x+=f.dr;if(f.y>h+4){f.y=-4;f.x=Math.random()*w}}raf=requestAnimationFrame(tick)};
  const pause=()=>{cancelAnimationFrame(raf);raf=0},resume=()=>{if(!raf)tick()};resize();resume();addEventListener('resize',resize,{passive:true});document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());
})();
