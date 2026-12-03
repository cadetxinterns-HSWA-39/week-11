const m=shell("warehouse_efficiency.html","Warehouse efficiency","Throughput, cost and space by branch. Cost per unit uses the branch's recorded monthly operating cost x 12. Floor area, staff and cost are the current recorded figures applied to every year.");
const F={year:"2024"},box=h("div");
m.append(h("div",{class:"filters"},[select("Year",[{v:"All",t:"All years"},...YEARS.map(y=>({v:y,t:y}))],v=>{F.year=v;draw()},F.year)]),box);
function draw(){box.innerHTML="";const yrs=F.year==="All"?YEARS.length:1;
 const rows=Dt.branches.map(b=>{const r=sumBy(salesRows({year:F.year,branch:b.branch_id,cat:"All"}),()=>"t").get("t")||[0,0,0,0,0];const u=r[2]/yrs;
  return{id:b.branch_id,name:b.branch_name,units:u,rev:r[0]/100/yrs,per1k:u/b.warehouse_capacity_sqft*1000,cpu:b.monthly_operational_cost*12/(u||1),rpe:r[0]/b.total_employees/yrs/1,o2d:r[3]?r[4]/r[3]:0,emp:b.total_employees,sq:b.warehouse_capacity_sqft}});
 const T=rows.reduce((a,r)=>({u:a.u+r.units,e:a.e+r.emp,s:a.s+r.sq,rev:a.rev+r.rev}),{u:0,e:0,s:0,rev:0});const cost=Dt.branches.reduce((a,b)=>a+b.monthly_operational_cost*12,0);
 box.append(h("div",{class:"tiles"},[tile("Units shipped a year",fmt.n0(T.u)),tile("Units per 1,000 sq ft",fmt.n0(T.u/T.s*1000)),tile("Operating cost per unit",`Rs ${fmt.n0(cost/T.u)}`),tile("Revenue per employee",`Rs ${fmt.n1(T.rev*100/T.e)} lakh`),tile("Warehouse staff / floor area",`${fmt.n0(T.e)} / ${fmt.n0(T.s)} sq ft`)]));
 const g=h("div",{class:"grid"});box.append(g);
 const bar=(t,s_,k,f,col)=>g.append(card(t,s_,b=>bars(b,rows.slice().sort((a,b)=>b[k]-a[k]).map(r=>({label:r.name,value:r[k],color:col})),{fmt:f}),{cols:[{k:"name",label:"Branch"},{k,label:t,num:1,f}],rows}));
 bar("Units shipped per 1,000 sq ft","Higher = floor space used harder.","per1k",fmt.n0,"var(--c1)");bar("Operating cost per unit shipped (Rs)","Lower = cheaper to ship.","cpu",fmt.n0,"var(--c2)");
 bar("Revenue per employee (Rs lakh)","","rpe",v=>fmt.n1(v/1),"var(--c3)");bar("Average days from order to delivery","Delivered lines.","o2d",fmt.n1,"var(--c4)");
 const sh=(k)=>{const t=rows.reduce((a,r)=>a+r[k],0);return r=>r[k]/t*100};
 g.append(card("Share of floor area, staff and demand by branch (%)","A branch whose share of demand is above its share of floor area is working harder than the others.",b=>{b.append(legend([["Floor area","var(--c1)"],["Staff","var(--c2)"],["Units shipped","var(--c3)"]]));
  rows.forEach(r=>{b.append(h("div",{style:"font-size:12px;color:var(--ink2);margin-top:6px"},r.name));bars(b,[{label:"Floor area",value:sh("sq")(r),color:"var(--c1)"},{label:"Staff",value:sh("emp")(r),color:"var(--c2)"},{label:"Units shipped",value:sh("units")(r),color:"var(--c3)"}],{fmt:fmt.pct,max:40})})},
  {cols:[{k:"name",label:"Branch"},{k:"a",label:"Area %",num:1,f:fmt.n1},{k:"e",label:"Staff %",num:1,f:fmt.n1},{k:"u",label:"Units %",num:1,f:fmt.n1}],rows:rows.map(r=>({name:r.name,a:sh("sq")(r),e:sh("emp")(r),u:sh("units")(r)}))}));
 const ms=[...new Set(Dt.sales.map(r=>r[0]))].sort(),yy=ms.filter(x=>F.year==="All"||x.slice(0,4)===F.year);
 g.append(card("Monthly units shipped by branch","",b=>lines(b,yy,Dt.branches.map((br,i)=>{const mm=sumBy(Dt.sales.filter(r=>r[1]===br.branch_id),r=>r[0],[5]);return{name:br.branch_name,values:yy.map(k=>(mm.get(k)||[0])[0]),color:COL(i)}}),{fmt:fmt.compact,zero:true}),null,"wide"));
 const sc=Dt.whscore.slice().sort((a,b)=>a.rank-b.rank);
 g.append(card("Week 6 branch score","Composite of throughput, cost, space and stock cover (published Week 6 result; not year-filtered).",b=>bars(b,sc.map(x=>({label:`${x.rank}. ${x.branch_name}`,value:x.score,color:"var(--c1)"})),{fmt:fmt.n2}),{cols:[{k:"rank",label:"Rank"},{k:"branch_name",label:"Branch"},{k:"score",label:"Score",num:1,f:fmt.n2}],rows:sc}))}
draw();
