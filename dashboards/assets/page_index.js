const m=shell("index.html","Overview","Headline indicators, calendar 2024 against 2023 where a year comparison makes sense. Sales are Delivered orders only, in Indian rupees, ex-GST (1 crore = 10 million).");
m.append(h("div",{class:"note"},"Stock figures are shown as recorded. Recorded stock is about 333 times the recorded maximum, so it needs a physical count before it is used for decisions."));
m.append(h("div",{class:"tiles"},["P01","P04","P07","S01","S02","C01","I06","I07","Q03"].map(i=>kpiTile(i))));
const lim=Dt.monitor_limits;
m.append(card("Monitoring: are the main indicators in their normal range?","Normal range = 2019-2021 average plus or minus 3 standard deviations (Week 10). Status is for the latest three months.",b=>{
 dataTable(b,[{k:"indicator",label:"Indicator"},{k:"lo",label:"Normal range"},{k:"last",label:"Last 3 months",num:1},{k:"st",label:"Status",f:v=>`<span class="pill ${v==="ALERT"?"al":"ok"}">${v==="ALERT"?"Alert":"In range"}</span>`.replace(/^/,"")},{k:"al",label:"Alerts in 36 monitored months",num:1}],
 lim.map(l=>({indicator:l.indicator,lo:`${fmt.n1(l.lower_limit)} to ${fmt.n1(l.upper_limit)}`,last:fmt.n1(l.last_3_months_mean),st:l.status_last_3_months,al:l.alerts_monitored_months})))
 b.querySelectorAll("td").forEach(td=>{if(td.textContent.startsWith("<span"))td.innerHTML=td.textContent})},null,"wide"));
m.append(h("h3",{style:"margin:18px 0 8px"},"Dashboards"));
m.append(h("div",{class:"grid"},PAGES.slice(1).map(([u,n])=>h("a",{class:"card cardlink",href:u},[h("h3",{},n),h("p",{class:"s"},{
 "product_performance.html":"Revenue, margin, units and product mix by year, branch and category.","inventory_health.html":"Recorded stock, reorder levels, stockout risk and 2025 scenarios.",
 "warehouse_efficiency.html":"Throughput, cost and space per branch, order-to-delivery time.","supplier_performance.html":"Spend, on-time receipts, lead time and dependency.","customer_analytics.html":"Segments, retention, concentration, at-risk and high-value customers."}[u])]))));
m.append(h("p",{class:"sub"},`Integrity: ${Dt.integrity.passing} of ${Dt.integrity.total} data rules pass (Week 10). Open any dashboard offline; filters recompute every figure in the page.`));
