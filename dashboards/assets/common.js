const PAGES=[["index.html","Overview"],["product_performance.html","Product performance"],["inventory_health.html","Inventory health"],["warehouse_efficiency.html","Warehouse efficiency"],["supplier_performance.html","Supplier performance"],["customer_analytics.html","Customer analytics"]];
const Dt=window.DATA,PROD=Object.fromEntries(Dt.products.map(p=>[p.product_id,p])),BR=Object.fromEntries(Dt.branches.map(b=>[b.branch_id,b])),SUP=Object.fromEntries(Dt.suppliers.map(b=>[b.supplier_id,b]));
const KPI=Object.fromEntries(Dt.kpi.map(k=>[k.kpi_id,k]));
const YEARS=[...new Set(Dt.sales.map(r=>r[0].slice(0,4)))].sort(),CATS=[...new Set(Dt.products.map(p=>p.category))].sort();
function shell(active,title,sub){const th=()=>{try{return localStorage.getItem("cx-theme")}catch(e){return null}};const t=th();if(t)document.documentElement.dataset.theme=t;
 const hd=h("header",{class:"top"},[h("h1",{},"CadetX Heavy Supplier Analytics"),h("nav",{},PAGES.map(([u,n])=>h("a",{href:u,class:u===active?"on":""},n)))]);
 const b=h("button",{class:"theme"},"Light / dark");b.onclick=()=>{const d=document.documentElement,dark=(d.dataset.theme||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"))==="dark";d.dataset.theme=dark?"light":"dark";try{localStorage.setItem("cx-theme",d.dataset.theme)}catch(e){}location.reload()};hd.append(b);
 document.body.prepend(hd);const m=h("main");document.body.append(m);m.append(h("h2",{style:"margin:0 0 2px;font-size:20px"},title),h("p",{class:"sub"},sub));return m}
function kpiTile(id,o={}){const k=KPI[id],f=o.f||(v=>v==null?"–":(+v).toLocaleString("en-IN",{minimumFractionDigits:k.decimals,maximumFractionDigits:k.decimals}));
 let d=null,good=null;if(Number.isFinite(k.prior_value_2023)){const ch=k.value-k.prior_value_2023,p=k.prior_value_2023?ch/Math.abs(k.prior_value_2023)*100:0;d=(ch>=0?"+":"")+p.toFixed(1)+"% vs 2023";good=k.direction==="neutral"?null:(k.direction==="higher"?ch>=0:ch<=0)}else d=k.period==="published result"?"published result":"as recorded";
 return tile(k.kpi+(k.unit?` (${k.unit})`:""),f(k.value),d,good)}
function yrFilter(r,y){return y==="All"||r[0].slice(0,4)===y}
/* sales cube aggregate with filters {year,branch,cat} -> rows */
function salesRows(f){return Dt.sales.filter(r=>(f.year==="All"||r[0].slice(0,4)===f.year)&&(f.branch==="All"||r[1]===f.branch)&&(f.cat==="All"||PROD[r[2]].category===f.cat))}
function sumBy(rows,keyFn,cols=[3,4,5,6,7]){const m=new Map();rows.forEach(r=>{const k=keyFn(r);let a=m.get(k);if(!a){a=cols.map(()=>0);m.set(k,a)}cols.forEach((c,i)=>a[i]+=r[c])});return m}
