// ถ่ายภาพนิ่งหลังเปิดซองจบ คมสามเท่า ใช้เป็นภาพแรกของหน้าแรก
const {chromium}=require('playwright'),fs=require('fs');const [,,id]=process.argv,D=`${require("os").tmpdir()}/film`;
(async()=>{fs.mkdirSync(D,{recursive:true});const b=await chromium.launch(),c=await b.newContext({viewport:{width:390,height:800},deviceScaleFactor:3,isMobile:true,hasTouch:true});const p=await c.newPage();
await p.goto(`http://localhost:3000/demo/${id}?open`,{waitUntil:'load'});await p.waitForFunction(()=>document.querySelector('.opening'),null,{timeout:60000});
await p.addStyleTag({content:'#lang,#sound{transition:none!important}#lang,#sound,.hero-text,#toasts,#envelope :is(h1,h2,p,span,small,.script){opacity:0!important}'});
// ธีมงานพิมพ์วางข้อความไว้ในจอแรกหลายชิ้น ซ่อนให้หมด เหลือที่ให้ชื่อที่ลูกค้าพิมพ์ในหน้าขาย เว้นหัวใจบนตราและชื่อเพลง
await p.evaluate(()=>{const hide=()=>{for(const e of document.querySelectorAll('.hero *'))if(e.matches('h1')||(!e.closest('svg')&&!e.matches('.m1,.sg')&&[...e.childNodes].some(n=>n.nodeType===3&&n.data.trim())))e.style.setProperty('visibility','hidden','important')};hide();new MutationObserver(hide).observe(document.querySelector('.hero')??document.body,{childList:true,subtree:true})});
await p.waitForTimeout(12000);await p.screenshot({path:`${D}/${id}-end.png`});await b.close()})().catch(e=>{console.error(id,e.message);process.exit(1)})
