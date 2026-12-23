(() => {
"use strict";
const cfg=window.SITE_CONFIG||{}, articles=window.ARTICLES||[];
const fields=["商科","互联网与人工智能","其他"];
const routes={study:{name:"升学",items:[["recommend","保研","推免、夏令营与预推免"],["exam","考研","院校选择与备考经验"],["phd","国内硕转博","硕士阶段与博士衔接"],["abroad","出国","海外及境外升学申请"]]},career:{name:"就业与实习",items:[["intern","实习","实习申请与职场体验"],["job","就业上岸","求职、校招与就业选择"]]}};
const esc=(v="")=>String(v).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
const main=document.querySelector("main");
const routeFor=id=>Object.entries(routes).find(([,g])=>g.items.some(x=>x[0]===id));
const titleOf=a=>[a.category,a.type,a.institution,a.title].join(" || ");
const validUrl=s=>{try{const u=new URL(s);return u.protocol==="https:"?u.href:""}catch{return ""}};
const link=(url,label,cls="btn secondary")=>validUrl(url)?`<a class="${cls}" href="${esc(validUrl(url))}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a>`:`<span class="btn disabled" aria-disabled="true">${esc(label)}（待开放）</span>`;
const crumb=(items)=>`<div class="breadcrumb"><a href="#home">首页</a>${items.map(x=>`<span aria-hidden="true">/</span>${x.href?`<a href="${x.href}">${esc(x.label)}</a>`:`<span>${esc(x.label)}</span>`}`).join("")}</div>`;
function routeCards(group){return `<div class="route-grid ${group.items.length===2?"two":""}">${group.items.map(([id,name,desc])=>`<a class="route-card" href="#${id}"><div class="route-top"><h3>${name}</h3><span class="arrow" aria-hidden="true">↗</span></div><p>${desc}</p></a>`).join("")}</div>`}
function handbookCard(){const h=cfg.handbook||{};return `<section class="download-card"><div><h2>路径手册</h2><p>${h.published?`PDF · ${esc(h.version)} · 更新于 ${esc(h.updated)}`:"正式手册尚未发布"}</p></div><div class="actions">${h.published?`<a class="btn" href="${esc(h.path)}" download="西财个人经验分享_路径手册.pdf">↓ 下载最新 PDF</a>`:`<span class="btn disabled">PDF 待发布</span>`}<a class="text-link" href="#handbook">版本说明 →</a></div></section>`}
function home(){return `<section class="hero"><div><div class="eyebrow">西南财经大学 · 学生共建</div><h1>每一段经历，<br>都可以照亮<em>下一程。</em></h1><p>汇集西财学生真实的升学、就业与实习经历，为正在探索方向的同学提供参考。</p></div><aside class="hero-aside"><strong>让经验公开，让选择更多。</strong><p>欢迎实名、化名或匿名分享。你走过的路，也许正是别人想了解的路。</p><a class="text-link" href="#about">阅读前言与网站宗旨 →</a></aside></section>${Object.entries(routes).map(([id,g])=>`<section class="section" id="home-${id}"><div class="section-heading"><h2>${g.name}</h2><a class="text-link" href="#${id}">查看全部 →</a></div>${routeCards(g)}</section>`).join("")}${handbookCard()}`}
function listing(id){
 const group=routes[id]?id:routeFor(id)?.[0];
 if(!group)return notFound();
 const g=routes[group], item=g.items.find(x=>x[0]===id), name=item?item[1]:g.name;
 main.innerHTML=crumb(item?[{label:g.name,href:"#"+group},{label:name}]:[{label:name}])+`<h1 class="page-title">${name}</h1><p class="lead">${item?item[2]:"选择一个方向，查阅已收录的真实经验。"}</p><nav class="subnav" aria-label="子板块"><a class="${!item?"active":""}" href="#${group}">全部</a>${g.items.map(x=>`<a class="${id===x[0]?"active":""}" href="#${x[0]}">${x[1]}</a>`).join("")}</nav><div class="filters"><fieldset class="filter-group"><legend>按领域筛选</legend>${fields.map(x=>`<label><input type="checkbox" value="${x}" checked> ${x}</label>`).join("")}</fieldset><input class="search" type="search" placeholder="搜索学校、机构或文章标题" aria-label="搜索经验"></div><p class="results-meta" aria-live="polite" id="result-count"></p><div id="results"></div>`;
 const inputs=[...main.querySelectorAll("input[type=checkbox]")], search=main.querySelector(".search");
 const pool=articles.filter(a=>item?a.type===item[1]:g.items.some(x=>x[1]===a.type));
 function update(){const selected=inputs.filter(x=>x.checked).map(x=>x.value);const q=search.value.trim().toLowerCase();const list=pool.filter(a=>selected.includes(a.category)&&(!q||[titleOf(a),a.author?.major,a.author?.college,a.summary].join(" ").toLowerCase().includes(q))).sort((a,b)=>String(b.date||"").localeCompare(String(a.date||"")));
 document.getElementById("result-count").textContent=`共 ${list.length} 篇经验`;
 document.getElementById("results").innerHTML=list.length?list.map(a=>`<a class="article-card" href="#article/${encodeURIComponent(a.slug)}"><span class="pill">${esc(a.category)}</span><h3>${esc(titleOf(a))}</h3><div class="meta">${esc(a.author?.name||"匿名")} · ${esc(a.author?.grade||"")} · ${esc(a.date||"")}</div>${a.summary?`<p>${esc(a.summary)}</p>`:""}</a>`).join(""):`<div class="empty"><h3>${pool.length?"没有符合条件的经验":"这个板块正在等待第一篇分享"}</h3><p>${pool.length?"请尝试调整领域筛选或搜索词。":"欢迎把你的真实经历留给下一届同学。"}</p>${pool.length?`<button class="btn secondary" id="reset">清除筛选</button>`:`<a class="btn secondary" href="#submit">了解投稿方式</a>`}</div>`;
 document.getElementById("reset")?.addEventListener("click",()=>{inputs.forEach(i=>i.checked=true);search.value="";update()})}
 inputs.forEach(i=>i.addEventListener("change",update));search.addEventListener("input",update);update();
}
const template=`【领域】商科 / 互联网与人工智能 / 其他（三选一）
【路径】保研 / 考研 / 国内硕转博 / 出国 / 实习 / 就业上岸
【学校或机构】
【自拟标题】

作者简介
名字：实名 / 化名 / 匿名
年级：
学院：
专业方向：
联系方式：自愿填写，不公开请写“无”

正文
一、个人背景与选择原因
二、准备过程及时间安排
三、关键经验、困难与反思
四、给后来者的建议

发布授权：我同意经审核后的上述内容公开在网页、飞书正式版和 PDF 手册中；联系方式按我明确选择公开的范围发布。`;
function submit(){const email=cfg.submissionEmail||"", mail=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)?`<a class="btn secondary" href="mailto:${esc(email)}?subject=${encodeURIComponent("西财经验分享投稿")}">邮件投稿 ↗</a>`:`<span class="btn disabled">投稿邮箱待开放</span>`;return `<div class="prose">${crumb([{label:"我要分享"}])}<h1 class="page-title">投稿与写作规范</h1><p class="lead">每一篇真实、坦诚的经验分享都值得被记录。欢迎匿名投稿。</p><div class="channel-grid"><div class="channel"><h3>飞书协作</h3><p>在可编辑的收稿文档中提交经验。</p>${link(cfg.feishuEditableUrl,"打开收稿文档")}</div><div class="channel"><h3>邮件投稿</h3><p>按下方模板撰写并发给编辑组。</p>${mail}</div></div><h2>写作要求</h2><ul><li>尊重事实；经验应来自本人，区分个人感受与可验证事实。</li><li>允许实名、化名、匿名，但须注明年级、学院及专业方向。</li><li>标题统一为“领域 || 路径 || 学校/机构 || 自拟标题”。领域三选一，路径六选一。</li><li>避免尖锐、偏激言论、人身攻击、歧视或泄露他人隐私；可以理性、具体地讨论困难与不足。</li><li>联系方式完全自愿，包括微信、邮箱、小红书等；不愿公开请写“无”。</li><li>请注明经历所对应的时间，避免使用未获授权的他人材料，并确认公开范围。</li></ul><h2>投稿模板</h2><div class="actions"><button class="btn secondary" id="copy-template">复制模板</button><a class="text-link" href="editorial/投稿模板.md" download>下载模板</a><span class="status" id="copy-status" role="status"></span></div><pre class="template" id="template">${esc(template)}</pre><div class="note">投稿并非即时公开。编辑组审核、核对作者授权后，再同步至网页与正式版手册。</div></div>`}
function about(){return `<div class="prose">${crumb([{label:"前言"}])}<h1 class="page-title">前言</h1><p class="lead">让经验在不同届的西财学生之间流动。</p><h2>为什么做这个网站？</h2><p>升学、实习和就业的道路各不相同。经验的价值并不在于提供一个标准答案，而在于让后来的人看到更多可能性，了解不同选择背后的背景、过程和代价。</p><p>我们希望以开放、友善、真实的方式记录西财学生走过的路径，让信息更容易被检索、保存与分享。</p><h2>开放共建</h2><p>网站收录来自同学的经验，按升学与就业实习两条主线整理。我们欢迎不同专业、不同背景的真实分享，也欢迎匿名分享。</p><h2>如何阅读这些经验？</h2><p>个人经历仅供参考，并不代表学校或任何机构立场。政策、流程和要求可能变化，请以相关机构的最新官方信息为准。</p><div class="actions"><a class="btn" href="#submit">参与分享 →</a><a class="btn secondary" href="#home">返回首页</a></div></div>`}
function handbook(){return `<div class="prose">${crumb([{label:"路径手册"}])}<h1 class="page-title">路径手册</h1><p class="lead">在离线阅读与长期保存时，可以使用定期发布的 PDF 版本。</p>${handbookCard()}<h2>飞书正式版</h2><p>正式版与可编辑收稿文档分开管理。定期发布的只读版本对应已审核内容。</p>${link(cfg.feishuPublishedUrl,"查看飞书正式版")}<h2>当前版本</h2><p>${esc(cfg.handbook?.version||"待发布")}：${cfg.handbook?.published?esc(cfg.handbook.description||"已发布正式手册。"):"尚未发布。"}</p></div>`}
function article(slug){const a=articles.find(x=>x.slug===slug);if(!a)return notFound();const pair=Object.entries(routes).find(([,g])=>g.items.some(x=>x[1]===a.type));const item=pair?.[1].items.find(x=>x[1]===a.type);const au=a.author||{};return `<article class="prose">${crumb([{label:pair?.[1].name||"经验",href:"#"+(pair?.[0]||"home")},{label:a.type,href:"#"+(item?.[0]||"home")},{label:"正文"}])}<span class="pill" style="margin-top:24px">${esc(a.category)}</span><h1 class="page-title article-title">${esc(titleOf(a))}</h1><p class="meta">${esc(a.date||"")}</p><section class="intro"><h2>作者简介</h2><dl>${[["名字",au.name||"匿名"],["年级",au.grade],["学院",au.college],["专业方向",au.major],["联系方式",au.contact||"无"]].map(([k,v])=>`<dt>${k}</dt><dd>${esc(v||"未填写")}</dd>`).join("")}</dl></section>${(a.body||[]).map(section=>`<section><h2>${esc(section.heading)}</h2>${(section.paragraphs||[]).map(p=>`<p>${esc(p)}</p>`).join("")}</section>`).join("")}<div class="note">本文为作者个人经历，仅供参考。</div></article>`}
function notFound(){return `<div class="prose"><h1 class="page-title">未找到内容</h1><p>此页面可能尚未发布。</p><a class="btn" href="#home">回到首页</a></div>`}
function render(){let raw=location.hash.slice(1)||"home", id=raw.split("/")[0], page="";if(id==="main")id="home";if(id==="home")page=home();else if(id==="about")page=about();else if(id==="submit")page=submit();else if(id==="handbook")page=handbook();else if(id==="article"){let slug;try{slug=decodeURIComponent(raw.slice(8))}catch{slug=""}page=article(slug)}else if(routes[id]||routeFor(id)){listing(id)}else page=notFound();if(page)main.innerHTML=page;const active=routes[id]?id:routeFor(id)?.[0]||id;document.querySelectorAll("[data-nav]").forEach(a=>{a.classList.toggle("active",a.dataset.nav===active);if(a.dataset.nav===active)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});document.title=(main.querySelector("h1")?.textContent||"首页")+" | 西财个人经验分享";document.getElementById("copy-template")?.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(template);document.getElementById("copy-status").textContent="已复制"}catch{document.getElementById("copy-status").textContent="复制失败，请手动选中模板。"}});window.scrollTo(0,0)}
window.addEventListener("hashchange",render);render();
})();
