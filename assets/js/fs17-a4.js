/* Local-only assessment. No submit, storage, analytics, fetch, or financial inputs. */
(() => {
 'use strict';
 const root=document.querySelector('.fs17-page');if(!root)return;
 const cfg=JSON.parse(document.getElementById('fs17-config').textContent);
 const urgent=document.getElementById('urgent');const result=document.getElementById('diagnostic-result');const list=document.getElementById('priority-list');
 const controls=[...document.querySelectorAll('[data-control]')]; const values=['review','ready','blocked','na'];
 document.querySelectorAll('.interactive-only').forEach(el=>el.hidden=false);
 function update(){
  const state=controls.map((el,i)=>{const input=document.getElementById(`status-${i+1}`),reason=document.getElementById(`reason-${i+1}`); const na=input.value==='na';reason.closest('.na-reason').hidden=!na; if(!na) reason.value=''; const value=na&&!reason.value?'review':input.value;el.dataset.state=value;const badge=document.querySelector(`[data-circuit-state="${i+1}"]`);if(badge){badge.querySelector('.status-symbol').className=`status-symbol ${value}`;badge.querySelector('.state-text').textContent=cfg.statuses[values.indexOf(value)];}return {i,value};});
  const blocked=state.filter(x=>x.value==='blocked');const review=state.filter(x=>x.value==='review');const ready=state.filter(x=>x.value==='ready');
  const priority=urgent.value!=='no'?0:blocked.length?1:review.length?2:ready.length?3:4;
  result.textContent=priority===4?cfg.allna:cfg.results[priority];result.dataset.outcome=String(priority);list.replaceChildren();
  [...blocked,...review].forEach(x=>{const li=document.createElement('li');const a=document.createElement('a');a.href=`#control-${x.i+1}`;a.textContent=`${String(x.i+1).padStart(2,'0')} · ${cfg.controls[x.i]} — ${cfg.statuses[values.indexOf(x.value)]}`;li.append(a);list.append(li);});
 }
 document.querySelectorAll('.gate-frame select').forEach(el=>el.addEventListener('change',update));
 document.getElementById('reset').addEventListener('click',()=>{urgent.value='unknown';controls.forEach((el,i)=>{document.getElementById(`status-${i+1}`).value='review';document.getElementById(`reason-${i+1}`).value='';});update();});
 document.getElementById('print').addEventListener('click',()=>window.print());update();
})();
