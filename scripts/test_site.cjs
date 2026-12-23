// Dependency-free logic smoke test; DOM interactions are mocked, not a visual browser test.
const assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm'), path=require('node:path');
const root=path.join(__dirname,'..');
const fixture=JSON.parse(fs.readFileSync(path.join(root,'editorial/文章数据示例.json'),'utf8'));
const sample={...fixture,slug:'test2',category:'商科',title:'第二篇测试文章'};
let trigger, inputs, search, count, result, reset;
function el(){return {innerHTML:'',textContent:'',value:'',checked:true,addEventListener(t,fn){this[t]=fn},classList:{toggle(){}},setAttribute(){},removeAttribute(){}}}
const main=el();main.querySelectorAll=()=>inputs;main.querySelector=s=>s==='.search'?search:{textContent:'标题'};
const context={window:{addEventListener:(_,fn)=>trigger=fn,scrollTo(){}}, document:{querySelector:()=>main,querySelectorAll:()=>[],getElementById:id=>({'results':result,'result-count':count,'reset':reset}[id]||null)},location:{hash:'#home'},URL,encodeURIComponent,decodeURIComponent};
function prep(){inputs=['商科','互联网与人工智能','其他'].map(v=>({...el(),value:v}));search=el();count=el();result=el();reset=el();}
prep();
vm.createContext(context);
for(const f of ['config.js','articles.js','app.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),context);
assert.equal((main.innerHTML.match(/class="route-card"/g)||[]).length,6);
assert(main.innerHTML.includes('download="西财个人经验分享_路径手册.pdf"'));
assert(fs.readFileSync(path.join(root,'public/latest-handbook.pdf')).subarray(0,4).toString()==='%PDF');
function go(hash){prep();context.location.hash=hash;trigger()}
go('#recommend');assert(result.innerHTML.includes('正在等待第一篇分享'));
context.window.ARTICLES.push(fixture,sample);
go('#abroad');assert.equal(count.textContent,'共 2 篇经验');
inputs[1].checked=false;inputs[2].checked=false;inputs[1].change();assert.equal(count.textContent,'共 1 篇经验');
assert(result.innerHTML.includes('第二篇测试文章'));assert(!result.innerHTML.includes(fixture.title));
search.value='没有这个词';search.input();assert.equal(count.textContent,'共 0 篇经验');reset.click();assert.equal(count.textContent,'共 2 篇经验');
go('#article/test2');assert(main.innerHTML.includes('作者简介'));assert(main.innerHTML.includes('商科 || 出国 ||'));
go('#submit');assert(main.innerHTML.includes('投稿邮箱待开放'));assert(main.innerHTML.includes('学院'));
go('#handbook');assert(main.innerHTML.includes('2026-12-23'));
go('#about');assert(main.innerHTML.includes('开放共建'));
console.log('PASS: navigation, 6 routes, PDF link and bytes, empty state, filters, keyword search/reset, article rendering, submission and handbook metadata (mock DOM)');
