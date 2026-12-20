/* Coordinates are metres east/south of Chakaria's map origin.
   The graph is built once when the dialog opens. Do not route over footpaths. */
(function(root){
  'use strict';
  const project=(lat,lon)=>[(lon-92.075)*103440,(21.76-lat)*110740];
  const gps=([x,y])=>[21.76-y/110740,92.075+x/103440];
  const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  function build({points,ways}){
    const connections=points.map(()=>[]), cells=new Map();
    const cell=n=>Math.floor(n/200);
    for(const [kind,one,ids] of ways){
      if(kind>2)continue;
      for(let j=1;j<ids.length;j++){
        const i=ids[j-1],k=ids[j],a=points[i],b=points[k],len=dist(a,b);
        if(len>12000)continue;
        connections[i].push([k,len]);
        if(!one)connections[k].push([i,len]);
        if(!len)continue;
        const edge={i,k,a,b,len,one};
        for(let x=cell(Math.min(a[0],b[0]));x<=cell(Math.max(a[0],b[0]));x++)
          for(let y=cell(Math.min(a[1],b[1]));y<=cell(Math.max(a[1],b[1]));y++){
            const key=x+','+y;
            if(!cells.has(key))cells.set(key,[]);
            cells.get(key).push(edge);
          }
      }
    }
    function snap([x,y]){
      let result=null,limit=150;
      for(let i=cell(x)-1;i<=cell(x)+1;i++)for(let k=cell(y)-1;k<=cell(y)+1;k++){
        for(const edge of cells.get(i+','+k)||[]){
          const {a,b,len}=edge,dx=b[0]-a[0],dy=b[1]-a[1];
          const t=Math.min(1,Math.max(0,((x-a[0])*dx+(y-a[1])*dy)/(len*len)));
          const p=[a[0]+dx*t,a[1]+dy*t],gap=dist(p,[x,y]);
          if(gap<limit){result={edge,p,gap,t};limit=gap}
        }
      }
      return result;
    }
    // Dijkstra with virtual endpoints projected onto the selected road segments.
    function route(from,to){
      if([from,to].some(p=>p&&(!p.every(Number.isFinite)||p[0]<-10850||p[0]>8750||p[1]<-9950||p[1]>10490)))return {reason:'outside'};
      if(!to||!from)return {reason:'missing'};
      const a=snap(from),b=snap(to);
      if(!a||!b)return {reason:'unsnapped'};
      if(dist(from,to)<1)return {meters:0,points:[from,to],gap:0};
      const heap=[],cost=new Float64Array(points.length).fill(Infinity),prev=new Int32Array(points.length).fill(-1);
      function relax(id,value,parent){
        if(value>=cost[id])return;
        cost[id]=value;prev[id]=parent;
        let j=heap.length;
        while(j>0){
          const p=(j-1)>>1;
          if(heap[p][0]<=value)break;
          heap[j]=heap[p];j=p;
        }
        heap[j]=[value,id];
      }
      function pop(){
        const first=heap[0],last=heap.pop();
        if(heap.length){
          let i=0;
          while(i*2+1<heap.length){
            let k=i*2+1;
            if(k+1<heap.length&&heap[k+1][0]<heap[k][0])k++;
            if(heap[k][0]>=last[0])break;
            heap[i]=heap[k];i=k;
          }
          heap[i]=last;
        }
        return first;
      }
      let best=Infinity,end=-1;
      if(a.edge===b.edge&&(!a.edge.one||a.t<=b.t))best=dist(a.p,b.p);
      if(!a.edge.one||a.t===0)relax(a.edge.i,a.t*a.edge.len,-1);
      relax(a.edge.k,(1-a.t)*a.edge.len,-1);
      while(heap.length){
        const [d,id]=pop();
        if(d>=best)break;
        if(d>cost[id])continue;
        let tail=Infinity;
        if(id===b.edge.i)tail=b.t*b.edge.len;
        if(id===b.edge.k&&(!b.edge.one||b.t===1))tail=(1-b.t)*b.edge.len;
        if(d+tail<best){best=d+tail;end=id}
        for(const [next,w] of connections[id])if(d+w<best)relax(next,d+w,id);
      }
      if(!Number.isFinite(best))return {reason:'noRoute'};
      const path=[];
      for(let i=end;i>=0;i=prev[i])path.push(points[i]);
      const gap=a.gap+b.gap;
      return {meters:Math.round(best+gap),gap:Math.round(gap),points:[from,a.p,...path.reverse(),b.p,to]};
    }
    return {route,snap};
  }
  function fee(result,tiers){
    return Number.isFinite(result.meters)?tiers.find(([limit])=>result.meters<=limit)?.[1]??null:null;
  }
  // Service polygons use [latitude, longitude], like our shop coordinates.
  function contains(ring,[y,x]){
    let match=false;
    for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const [a,b]=ring[i],[c,d]=ring[j];
      if((a>y)!==(c>y)&&x<(d-b)*(y-a)/(c-a)+b)match=!match;
    }
    return match;
  }
  function quote(roads,from,to,cfg){
    const r=roads.route(from,to);
    const {include,exclude,maxMeters}=cfg.area;
    if(to&&((include.length&&!include.some(poly=>contains(poly,gps(to))))||
       exclude.some(poly=>contains(poly,gps(to)))))return {reason:'zone'};
    if(r.reason)return r;
    if(maxMeters!=null&&r.meters>maxMeters)return {...r,reason:'limit'};
    const {prepareMinutes:[early,late],kmPerHour:[slow,fast]}=cfg.timing;
    const mins=v=>Math.ceil(r.meters*0.06/v);
    return {...r,fee:fee(r,cfg.tiers),eta:[early+mins(fast),late+mins(slow)]};
  }
  root.AaschiRoads={build,project,gps,dist,fee,quote};
})(typeof window==='undefined'?module.exports:window);
