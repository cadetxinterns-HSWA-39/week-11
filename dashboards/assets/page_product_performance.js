const m=shell("product_performance.html","Product performance","Delivered orders only, revenue and gross profit ex-GST. Gross profit = line total minus quantity x unit cost.");
const F={year:"2024",branch:"All",cat:"All"};const box=h("div");
m.append(h("div",{class:"filters"},[select("Year",[{v:"All",t:"All years"},...YEARS.map(y=>({v:y,t:y}))],v=>{F.year=v;draw()},F.year),
 select("Branch",[{v:"All",t:"All branches"},...Dt.branches.map(b=>({v:b.branch_id,t:b.branch_name}))],v=>{F.branch=v;draw()}),select("Category",[{v:"All",t:"All categories"},...CATS.map(c=>({v:c,t:c}))],v=>{F.cat=v;draw()})]),box);
const ABC={A:"var(--c1)",B:"var(--c2)",C:"var(--c3)"};
function draw(){box.innerHTML="";const R=salesRows(F),T=sumBy(R,()=>"t").get("t")||[0,0,0,0,0];const rev=T[0]/100,gp=T[1]/100;
 let yoy=null;if(F.year!=="All"&&YEARS.includes(String(+F.year-1))){const P=sumBy(salesRows({...F,year:String(+F.year-1)}),()=>"t").get("t");if(P)yoy=(T[0]/P[0]-1)*100}
 const tl=h("div",{class:"tiles"});tl.append(tile("Net revenue",fmt.cr(rev),yoy==null?"":(yoy>=0?"+":"")+yoy.toFixed(1)+"% vs prior year",yoy==null?null:yoy>=0),tile("Gross profit",fmt.cr(gp)),tile("Gross margin",fmt.pct(rev?gp/rev*100:0)),tile("Units delivered",fmt.n0(T[2])),tile("Order lines delivered",fmt.n0(T[3])),tile("Avg days order to delivery",T[3]?fmt.n1(T[4]/T[3]):"–"));box.append(tl);
 const g=h("div",{class:"grid"});box.append(g);
 const noY={...F,year:"All"},mon=sumBy(salesRows(noY),r=>r[0]),keys=[...mon.keys()].sort();
 g.append(card("Monthly revenue (Rs cr)","All years for the chosen branch and category; the year filter does not apply here.",b=>lines(b,keys,[{name:"Revenue",values:keys.map(k=>mon.get(k)[0]/100)}],{fmt:fmt.n1,tipfmt:v=>fmt.cr(v)}),{cols:[{k:"m",label:"Month"},{k:"v",label:"Revenue (Rs cr)",num:1}],rows:keys.map(k=>({m:k,v:fmt.n1(mon.get(k)[0]/100)}))},"wide"));
 const pr=[...sumBy(R,r=>r[2]).entries()].map(([id,a])=>({id,name:PROD[id].product_name,cat:PROD[id].category,abc:PROD[id].abc_class,rev:a[0]/100,gp:a[1]/100,units:a[2]})).sort((a,b)=>b.rev-a.rev);
 g.append(card("Top 10 products by revenue (Rs cr)","Colour = ABC class from Week 4.",b=>{b.append(legend([["A",ABC.A],["B",ABC.B],["C",ABC.C]]));bars(b,pr.slice(0,10).map(p=>({label:p.name,value:p.rev,color:ABC[p.abc],tip:`<b>${p.name}</b><br>${p.cat}, class ${p.abc}<br>${fmt.cr(p.rev)}, margin ${fmt.pct(p.gp/p.rev*100)}`})),{fmt:fmt.n1})},
  {cols:[{k:"name",label:"Product"},{k:"rev",label:"Revenue (Rs cr)",num:1,f:fmt.n1}],rows:pr.slice(0,10)}));
 let cum=0;const tot=pr.reduce((a,p)=>a+p.rev,0),pa=pr.map(p=>(cum+=p.rev)/tot*100);
 g.append(card("Concentration (Pareto)","Cumulative share of revenue, products ranked from largest.",b=>lines(b,pr.map((p,i)=>i+1),[{name:"Cumulative revenue share",values:pa}],{fmt:v=>v.toFixed(0)+"%",tipfmt:v=>v.toFixed(1)+"%",zero:true,max:100}),{cols:[{k:"i",label:"Rank"},{k:"c",label:"Cumulative %",num:1}],rows:pa.map((v,i)=>({i:i+1,c:fmt.n1(v)}))}));
 const cats=[...sumBy(R,r=>PROD[r[2]].category).entries()].map(([c,a])=>({c,rev:a[0]/100,mg:a[0]?a[1]/a[0]*100:0})).sort((a,b)=>b.rev-a.rev);
 g.append(card("Revenue by category (Rs cr)","",b=>bars(b,cats.map(c=>({label:c.c,value:c.rev,color:COL(0)})),{fmt:fmt.n1}),{cols:[{k:"c",label:"Category"},{k:"rev",label:"Revenue (Rs cr)",num:1,f:fmt.n1}],rows:cats}));
 g.append(card("Gross margin by category (%)","Shown separately from revenue so each chart has one scale.",b=>bars(b,cats.map(c=>({label:c.c,value:c.mg,color:COL(2)})),{fmt:fmt.pct,max:Math.max(...cats.map(c=>c.mg))*1.1}),{cols:[{k:"c",label:"Category"},{k:"mg",label:"Margin %",num:1,f:fmt.n1}],rows:cats}));
 const tc=h("div",{class:"card wide"},[h("h3",{},"All products")]);dataTable(tc,[{k:"id",label:"ID"},{k:"name",label:"Product"},{k:"cat",label:"Category"},{k:"abc",label:"ABC"},{k:"rev",label:"Revenue (Rs cr)",num:1,f:fmt.n1},{k:"gp",label:"Gross profit (Rs cr)",num:1,f:fmt.n1},{k:"mg",label:"Margin %",num:1,f:fmt.n1},{k:"units",label:"Units",num:1,f:fmt.n0}],pr.map(p=>({...p,mg:p.rev?p.gp/p.rev*100:0})));g.append(tc)}
draw();
