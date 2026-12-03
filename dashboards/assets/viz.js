/* Small dependency-free chart helpers (SVG + HTML). Colours come from CSS variables so dark mode works. */
const NS="http://www.w3.org/2000/svg";
const $=(s,r=document)=>r.querySelector(s);
function h(tag,attrs={},kids=[]){const e=document.createElement(tag);for(const k in attrs){if(k==="html")e.innerHTML=attrs[k];else if(k==="class")e.className=attrs[k];else if(k.startsWith("on"))e[k]=attrs[k];else e.setAttribute(k,attrs[k]);}
 (Array.isArray(kids)?kids:[kids]).forEach(c=>c!=null&&e.append(c.nodeType?c:document.createTextNode(c)));return e}
function s(tag,attrs={},kids=[]){const e=document.createElementNS(NS,tag);for(const k in attrs)e.setAttribute(k,attrs[k]);(Array.isArray(kids)?kids:[kids]).forEach(c=>c!=null&&e.append(c.nodeType?c:document.createTextNode(c)));return e}
const COL=i=>`var(--c${(i%6)+1})`;
const fmt={n0:v=>v==null?"–":Math.round(v).toLocaleString("en-IN"),n1:v=>v==null?"–":(+v).toLocaleString("en-IN",{minimumFractionDigits:1,maximumFractionDigits:1}),n2:v=>v==null?"–":(+v).toLocaleString("en-IN",{minimumFractionDigits:2,maximumFractionDigits:2}),
 pct:v=>v==null?"–":(+v).toFixed(1)+"%",cr:v=>v==null?"–":"Rs "+(+v).toLocaleString("en-IN",{maximumFractionDigits:1})+" cr",
 compact:v=>{if(v==null)return"–";const a=Math.abs(v);return a>=1e7?(v/1e7).toFixed(1)+"cr":a>=1e5?(v/1e5).toFixed(1)+"L":a>=1e3?(v/1e3).toFixed(1)+"k":(+v).toFixed(a<10?1:0)}};
let tipEl;function tip(html,ev){if(!tipEl){tipEl=h("div",{id:"tip"});document.body.append(tipEl)}if(html==null){tipEl.style.display="none";return}
 tipEl.innerHTML=html;tipEl.style.display="block";const x=Math.min(ev.clientX+14,innerWidth-tipEl.offsetWidth-8);tipEl.style.left=x+"px";tipEl.style.top=(ev.clientY+14)+"px"}
/* card with chart/table toggle. draw(body) draws the chart; table = {cols:[{k,label,num,f}],rows:[...]} */
function card(title,sub,draw,table,cls=""){const body=h("div"),box=h("div",{class:"card "+cls});let mode="chart";
 const tog=h("button",{class:"tog"},"Table view");tog.onclick=()=>{mode=mode==="chart"?"table":"chart";tog.textContent=mode==="chart"?"Table view":"Chart view";paint()};
 box.append(h("div",{class:"hd"},[h("div",{},[h("h3",{},title),sub?h("p",{class:"s"},sub):null]),table?tog:null]),body);
 function paint(){body.innerHTML="";if(mode==="chart")draw(body);else dataTable(body,table.cols,table.rows,{max:300})}
 box.redraw=paint;requestAnimationFrame(paint);let t;addEventListener("resize",()=>{clearTimeout(t);t=setTimeout(()=>mode==="chart"&&paint(),150)});return box}
function legend(items){return h("div",{class:"legend"},items.map(([n,c])=>h("span",{},[h("i",{style:`background:${c}`}),n])))}
/* horizontal bars: items [{label,value,color,tip}] */
function bars(el,items,o={}){const f=o.fmt||fmt.n0,mx=o.max||Math.max(...items.map(i=>i.value),1e-9);const w=h("div",{class:"bars"});
 items.forEach(i=>{const r=h("div",{class:"r"},[h("div",{class:"n",title:i.label},i.label),h("div",{class:"t"},h("span",{style:`width:${Math.max(0,i.value)/mx*100}%;background:${i.color||COL(0)}`})),h("div",{class:"v"},f(i.value))]);
  r.onmousemove=e=>tip(i.tip||`<b>${i.label}</b><br>${f(i.value)}`,e);r.onmouseleave=()=>tip(null);w.append(r)});el.append(w)}
/* line chart: x labels, series [{name,values,color,dash}], opts {fmt,h,zero,band:{lo,hi,label},refs:[{y,label}]} */
function lines(el,x,series,o={}){const W=Math.max(300,el.clientWidth||600),H=o.h||240,m={l:52,r:12,t:10,b:26},f=o.fmt||fmt.compact;
 const all=series.flatMap(q=>q.values).filter(v=>v!=null);if(o.band){all.push(o.band.lo,o.band.hi)}(o.refs||[]).forEach(r=>all.push(r.y));
 let lo=o.zero?0:Math.min(...all),hi=Math.max(...all);if(lo===hi){hi=lo+1}const pad=(hi-lo)*.06;if(!o.zero)lo-=pad;hi=o.max!=null?o.max:hi+pad;
 const X=i=>m.l+(W-m.l-m.r)*(x.length<2?.5:i/(x.length-1)),Y=v=>m.t+(H-m.t-m.b)*(1-(v-lo)/(hi-lo));
 if(series.length>1)el.append(legend(series.map((q,i)=>[q.name,q.color||COL(i)])));
 const svg=s("svg",{viewBox:`0 0 ${W} ${H}`,width:"100%",height:H,role:"img"});
 for(let k=0;k<=4;k++){const v=lo+(hi-lo)*k/4,y=Y(v);svg.append(s("line",{x1:m.l,x2:W-m.r,y1:y,y2:y,class:"grid"}),s("text",{x:m.l-6,y:y+4,"text-anchor":"end"},f(v)))}
 const step=Math.ceil(x.length/Math.max(2,Math.floor((W-m.l)/70)));x.forEach((l,i)=>{if(i%step===0)svg.append(s("text",{x:X(i),y:H-8,"text-anchor":i>x.length-1-step/2&&x.length>step?"end":"middle"},l))});
 if(o.band)svg.append(s("rect",{x:m.l,width:W-m.l-m.r,y:Y(o.band.hi),height:Math.max(1,Y(o.band.lo)-Y(o.band.hi)),style:"fill:var(--c1);opacity:.10"}),s("text",{x:W-m.r-2,y:Y(o.band.hi)-3,"text-anchor":"end"},o.band.label||"normal range"));
 (o.refs||[]).forEach(r=>svg.append(s("line",{x1:m.l,x2:W-m.r,y1:Y(r.y),y2:Y(r.y),style:"stroke:var(--muted);stroke-dasharray:4 3"}),s("text",{x:W-m.r-2,y:Y(r.y)-3,"text-anchor":"end"},r.label)));
 series.forEach((q,si)=>{let d="";q.values.forEach((v,i)=>{if(v==null)return;d+=(d&&q.values[i-1]!=null?"L":"M")+X(i).toFixed(1)+" "+Y(v).toFixed(1)});
  svg.append(s("path",{d,fill:"none",style:`stroke:${q.color||COL(si)};stroke-width:2;${q.dash?"stroke-dasharray:5 3":""}`,"stroke-linejoin":"round"}))});
 if(o.marks)series.forEach(q=>q.values.forEach((v,i)=>{if(v!=null&&o.marks(q,i,v))svg.append(s("circle",{cx:X(i),cy:Y(v),r:4,style:`fill:var(--bad);stroke:var(--surface);stroke-width:2`}))}));
 const cross=s("line",{y1:m.t,y2:H-m.b,style:"stroke:var(--muted);opacity:0"});svg.append(cross);
 svg.onmousemove=e=>{const b=svg.getBoundingClientRect(),px=(e.clientX-b.left)*W/b.width;let i=Math.round((px-m.l)/((W-m.l-m.r)/Math.max(1,x.length-1)));i=Math.max(0,Math.min(x.length-1,i));
  cross.setAttribute("x1",X(i));cross.setAttribute("x2",X(i));cross.style.opacity=1;
  tip(`<b>${x[i]}</b><br>`+series.map(q=>`<span style="color:inherit">${q.name}: ${(o.tipfmt||f)(q.values[i])}</span>`).join("<br>"),e)};
 svg.onmouseleave=()=>{cross.style.opacity=0;tip(null)};el.append(svg)}
/* column chart: items [{label,value,color}] */
function columns(el,items,o={}){const W=Math.max(300,el.clientWidth||600),H=o.h||220,m={l:52,r:8,t:10,b:o.bottom||34},f=o.fmt||fmt.compact;const mx=Math.max(...items.map(i=>i.value),1e-9)*1.06;
 const svg=s("svg",{viewBox:`0 0 ${W} ${H}`,width:"100%",height:H,role:"img"}),bw=(W-m.l-m.r)/items.length,Y=v=>m.t+(H-m.t-m.b)*(1-v/mx);
 for(let k=0;k<=4;k++){const v=mx*k/4,y=Y(v);svg.append(s("line",{x1:m.l,x2:W-m.r,y1:y,y2:y,class:"grid"}),s("text",{x:m.l-6,y:y+4,"text-anchor":"end"},f(v)))}
 items.forEach((i,k)=>{const x=m.l+k*bw+Math.min(3,bw*.1),w=Math.max(2,bw-2*Math.min(3,bw*.1)),y=Y(Math.max(0,i.value));
  const r=s("rect",{x,y,width:w,height:Math.max(0,Y(0)-y),rx:2,style:`fill:${i.color||COL(0)}`});r.onmousemove=e=>tip(i.tip||`<b>${i.label}</b><br>${f(i.value)}`,e);r.onmouseleave=()=>tip(null);svg.append(r);
  if(items.length<=14||k%Math.ceil(items.length/12)===0)svg.append(s("text",{x:x+w/2,y:H-m.b+14,"text-anchor":"middle"},i.label))});
 svg.append(s("line",{x1:m.l,x2:W-m.r,y1:Y(0),y2:Y(0),class:"ax"}));el.append(svg)}
/* scatter: pts [{x,y,label,color,r}] */
function scatter(el,pts,o={}){const W=Math.max(300,el.clientWidth||600),H=o.h||260,m={l:52,r:14,t:20,b:34};const xs=pts.map(p=>p.x),ys=pts.map(p=>p.y);
 let x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);const px=(x1-x0||1)*.06,py=(y1-y0||1)*.08;x0-=px;x1+=px;y0-=py;y1+=py;
 const X=v=>m.l+(W-m.l-m.r)*(v-x0)/(x1-x0),Y=v=>m.t+(H-m.t-m.b)*(1-(v-y0)/(y1-y0)),svg=s("svg",{viewBox:`0 0 ${W} ${H}`,width:"100%",height:H,role:"img"});
 for(let k=0;k<=4;k++){const v=y0+(y1-y0)*k/4,y=Y(v);svg.append(s("line",{x1:m.l,x2:W-m.r,y1:y,y2:y,class:"grid"}),s("text",{x:m.l-6,y:y+4,"text-anchor":"end"},(o.fy||fmt.compact)(v)));
  const vx=x0+(x1-x0)*k/4;svg.append(s("text",{x:X(vx),y:H-16,"text-anchor":"middle"},(o.fx||fmt.compact)(vx)))}
 svg.append(s("text",{x:(W+m.l)/2,y:H-2,"text-anchor":"middle"},o.xl||""),s("text",{x:m.l,y:10},o.yl||""));
 pts.forEach(p=>{const c=s("circle",{cx:X(p.x),cy:Y(p.y),r:p.r||5,style:`fill:${p.color||COL(0)};stroke:var(--surface);stroke-width:2`});c.onmousemove=e=>tip(p.tip||`<b>${p.label}</b><br>${(o.fx||fmt.compact)(p.x)} / ${(o.fy||fmt.compact)(p.y)}`,e);c.onmouseleave=()=>tip(null);svg.append(c);if(p.text)svg.append(s("text",{x:X(p.x)+9,y:Y(p.y)+4},p.text))});el.append(svg)}
/* sortable table. cols [{k,label,num,f}] */
function dataTable(el,cols,rows,o={}){let sk=null,asc=true;const wrap=h("div",{class:"tw"}),t=h("table");wrap.append(t);el.append(wrap);
 function paint(){t.innerHTML="";const hr=h("tr");cols.forEach(c=>{const th=h("th",{class:c.num?"num":""},c.label+(sk===c.k?(asc?" ▲":" ▼"):""));th.onclick=()=>{asc=sk===c.k?!asc:true;sk=c.k;paint()};hr.append(th)});t.append(h("thead",{},hr));
  let r=rows.slice();if(sk){const c=cols.find(c=>c.k===sk);r.sort((a,b)=>{const x=a[sk],y=b[sk];return (x==null)-(y==null)||(typeof x==="number"?x-y:String(x).localeCompare(y))});if(!asc)r.reverse()}
  const tb=h("tbody");r.slice(0,o.max||200).forEach(row=>{tb.append(h("tr",{},cols.map(c=>h("td",{class:c.num?"num":""},c.f?c.f(row[c.k],row):row[c.k]??"–"))))});t.append(tb)}paint()}
function tile(label,value,delta,good){const d=delta==null?"":`<span class="${good===true?"up":good===false?"down":""}"><b>${delta}</b></span>`;return h("div",{class:"tile",html:`<div class="l">${label}</div><div class="v">${value}</div><div class="d">${d}</div>`})}
function select(label,opts,onchange,val){const sel=h("select",{},opts.map(o=>h("option",{value:o.v},o.t)));if(val!=null)sel.value=val;sel.onchange=()=>onchange(sel.value);return h("label",{},[label,sel])}
