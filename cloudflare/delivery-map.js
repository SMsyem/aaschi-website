/* Offline, north-up map. Only draws the part of each layer in the viewport. */
window.createDeliveryMap=function(canvas,data,choose,words){
  const ctx=canvas.getContext('2d'),pt=data.points;
  const layers=Array.from({length:9},()=>[]);
  for(const [kind,one,ids] of data.ways){
    let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;
    const path=new Path2D();
    for(const id of ids){
      let [x,y]=pt[id];
      x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1);
      path.lineTo(x,y);
    }
    layers[kind].push({path,x0,x1,y0,y1});
  }
  let cx=100,cy=-300,scale=.26,w=0,h=0,ratio=1,a=null,b=null,quote=null,queued=false;
  let active='home';
  const screen=p=>[w/2+(p[0]-cx)*scale,h/2+(p[1]-cy)*scale];
  const world=([x,y])=>[cx+(x-w/2)/scale,cy+(y-h/2)/scale];
  const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
  const visible=([x,y],m=0)=>x>=m&&y>=m&&x<w-m&&y<h-m;
  function pin(p,shop){
    if(!p)return;
    const [x,y]=screen(p);
    if(!visible([x,y],-36))return;
    ctx.save();ctx.translate(x,y);
    ctx.fillStyle='#30142422';ctx.beginPath();ctx.ellipse(0,1,9,3,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=shop?'#321820':'#c31630';ctx.strokeStyle='white';ctx.lineWidth=2;
    let pin=new Path2D('M0 0 C-2 -3 -16 -16 -16 -25 A16 16 0 1 1 16 -25 Q16 -16 0 0 Z');
    ctx.fill(pin);ctx.stroke(pin);
    ctx.lineWidth=1.7;
    ctx.stroke(new Path2D(shop?'M-7 -27 L-5 -32 H5 L7 -27 V-25 H-7 Z M-6 -25 V-18 H6 V-25 M-1 -18 V-22 H2 V-18':'M-8 -26 L0 -33 L8 -26 M-6 -27 V-18 H6 V-27 M-1 -18 V-23 H2 V-18'));
    ctx.restore()
  }
  function paint(){
    queued=false;if(!w||!h)return;
    cx=clamp(cx,-10800,8700);cy=clamp(cy,-9900,10400);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    ctx.fillStyle='#f1efe8';ctx.fillRect(0,0,w,h);
    ctx.lineJoin=ctx.lineCap='round';
    let [x0,y0]=world([-15,-15]), [x1,y1]=world([w+15,h+15]);
    const layer=(i,color,size=0)=>{
      ctx.strokeStyle=ctx.fillStyle=color;ctx.lineWidth=size/scale;
      for(const f of layers[i]){
        if(f.x1<x0||f.x0>x1||f.y1<y0||f.y0>y1)continue;
        if(size)ctx.stroke(f.path);else ctx.fill(f.path)
      }
    };
    ctx.save();
    ctx.translate(w/2-cx*scale,h/2-cy*scale);ctx.scale(scale,scale);
    layer(8,'#cce6ca');layer(5,'#a5d5e9');layer(4,'#a4d4ea',clamp(scale*26,2.7,13));
    if(scale>.125)layer(7,'#e0dcd4');
    layer(6,'#a7a4a0',2.6);ctx.setLineDash([6/scale,5/scale]);layer(6,'#fff',1.3);ctx.setLineDash([]);
    const sz=clamp(Math.sqrt(scale)*7,1.2,13);
    if(scale>.24)layer(3,'#c9c4b8',1);
    for(let i=2;i>=0;i--){
      let width=sz*[2.45,1.5,1][i];
      if(scale>.09||i<2)layer(i,i===0?'#e2b664':'#d4cfc5',width+1.8);
      layer(i,i===0?'#ffd17e':'white',width)
    }
    ctx.restore();
    let used=[a,b].filter(Boolean).map(p=>{let [x,y]=screen(p);return[x-26,y-43,x+26,y+8]});
    if(quote?.points?.length){
      const list=quote.points.map(screen);
      const line=new Path2D();
      for(const [x,y]of list.slice(1,-1))line.lineTo(x,y);
      ctx.lineWidth=8;ctx.strokeStyle='white';ctx.stroke(line);
      ctx.lineWidth=4.8;ctx.strokeStyle='#c41633';ctx.stroke(line);
      ctx.setLineDash([3,4]);ctx.lineWidth=2.7;
      for(const [i,k]of [[0,1],[list.length-1,list.length-2]]){
        ctx.beginPath();ctx.moveTo(...list[i]);ctx.lineTo(...list[k]);ctx.stroke();
      }
      ctx.setLineDash([]);
    }
    ctx.font='600 12px "Nirmala UI",system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
    for(const l of data.labels){
      const [x,y]=screen(l.slice(2,4));if(!visible([x,y],15)||(!l[4]&&scale<.32))continue;
      const name=words(l[0],l[1]);const half=ctx.measureText(name).width/2;
      const box=[x-half-8,y-12,x+half+8,y+16];
      if(half>95||box[0]<2||box[2]>w-3||used.some(k=>k[0]<box[2]&&k[2]>box[0]&&k[1]<box[3]&&k[3]>box[1]))continue;
      used.push(box);ctx.fillStyle=l[4]?'#62585d':'#80746a';ctx.strokeStyle='#fffcf5';ctx.lineWidth=3.8;
      ctx.strokeText(name,x,y);ctx.fillText(name,x,y);
    }
    if(active==='home'){pin(a,true);pin(b,false)}else{pin(b,false);pin(a,true)}
    let meters=[10,20,50,100,200,500,1000,2000].find(m=>m*scale>=40)||2000;
    ctx.fillStyle='#382e32';ctx.strokeStyle='#fff';ctx.lineWidth=3;
    ctx.font='bold 10px system-ui';ctx.textAlign='left';
    let caption=meters>=1000?meters/1000+' km':meters+' m';
    ctx.strokeText(caption,12,h-21);ctx.fillText(caption,12,h-21);
    ctx.fillRect(12,h-13,Math.min(95,meters*scale),2);
    if(document.activeElement===canvas&&canvas.matches(':focus-visible')){
      ctx.strokeStyle='#90122a';ctx.lineWidth=2;ctx.stroke(new Path2D('M'+(w/2-8)+' '+h/2+'h16 M'+w/2+' '+(h/2-8)+'v16'));
    }
  }
  function draw(){if(!queued){queued=true;requestAnimationFrame(paint)}}
  function measure(){
    w=canvas.clientWidth;h=canvas.clientHeight;ratio=Math.min(devicePixelRatio||1,2);
    if(!w||!h)return;
    canvas.width=w*ratio;canvas.height=h*ratio;
    draw();
  }
  function fit(){
    measure();
    const points=quote?.points||[a,b].filter(Boolean);
    if(!b&&active==='home')points.push([-420,-850],[470,520]);
    // Leave the town centre in view while the user is locating an unlisted pickup.
    if(!a&&active==='shop')points.push([-420,-850],[470,520]);
    if(!points.length)return;
    const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
    const l=Math.min(...xs),r=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys);
    scale=clamp(Math.min((w-114)/Math.max(1,r-l),(h-105)/Math.max(1,bottom-top)),.014,.95);
    cx=(l+r)/2+9/scale;cy=(top+bottom)/2-15/scale;draw()
  }
  function zoom(factor,at=[w/2,h/2]){
    const before=world(at);scale=clamp(scale*factor,.014,3.4);
    const after=world(at);cx+=before[0]-after[0];cy+=before[1]-after[1];draw();
  }
  function pixel(e){let r=canvas.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]}
  const touches=new Map();let moved=false,prev=null;
  const metric=()=>{
    const [p,q]=Array.from(touches.values());
    return q?[(p[0]+q[0])/2,(p[1]+q[1])/2,Math.max(3,window.AaschiRoads.dist(p,q))]:[...p,0]
  };
  canvas.onpointerdown=e=>{
    if(e.button!==0)return;
    canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,pixel(e));
    moved=touches.size>1;prev=metric();
  };
  canvas.onpointermove=e=>{
    if(!touches.has(e.pointerId))return;
    touches.set(e.pointerId,pixel(e));const now=metric();
    if(!moved&&window.AaschiRoads.dist(prev,now)<5)return;
    moved=true;
    cx-=(now[0]-prev[0])/scale;cy-=(now[1]-prev[1])/scale;
    if(now[2]&&prev[2])zoom(now[2]/prev[2],now);
    prev=now;draw()
  };
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
    if(!touches.delete(e.pointerId))return;
    if(!moved&&e.type==='pointerup')choose(world(pixel(e)));
    if(touches.size)prev=metric();
  };
  canvas.onwheel=e=>{e.preventDefault();zoom(e.deltaY<0?1.28:.77,pixel(e))};
  canvas.onfocus=canvas.onblur=draw;
  canvas.onkeydown=e=>{
    const delta=30/scale;
    if(e.key==='ArrowLeft')cx-=delta;
    else if(e.key==='ArrowRight')cx+=delta;
    else if(e.key==='ArrowUp')cy-=delta;
    else if(e.key==='ArrowDown')cy+=delta;
    else if(e.key==='Enter'||e.key===' ')choose([cx,cy]);
    else if(e.key==='+'||e.key==='=')zoom(1.6);
    else if(e.key==='-')zoom(1/1.6);
    else return;
    e.preventDefault();draw()
  };
  new ResizeObserver(measure).observe(canvas);
  document.getElementById('dl-in').onclick=()=>zoom(1.65);
  document.getElementById('dl-out').onclick=()=>zoom(1/1.65);
  document.getElementById('dl-fit').onclick=fit;
  return (pickup,drop,route,editing,refit)=>{
    a=pickup;b=drop;quote=route;active=editing;
    if(refit)fit();else draw()
  };
};
