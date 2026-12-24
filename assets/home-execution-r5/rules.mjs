// Local demonstration only. No network, storage, message sending or real approval.
export const examples = Object.freeze({
  en: "Move the façade handoff from Friday to Thursday? Structural review date is not agreed.",
  ru: "Перенесём сдачу фасадного проекта с пятницы на четверг? Дата проверки конструкций не согласована."
});
const dayForms = [
  ['Monday','понедельник','понедельника','понедельник'],['Tuesday','вторник','вторника','вторник'],
  ['Wednesday','среда','среды','среду'],['Thursday','четверг','четверга','четверг'],
  ['Friday','пятница','пятницы','пятницу'],['Saturday','суббота','субботы','субботу'],
  ['Sunday','воскресенье','воскресенья','воскресенье']
];
const records = {
  en:{asset:'Façade package',review:'Structural review',open:'Date not agreed',empty:'Not specified',day:i=>dayForms[i][0],draft:(to,open)=> open?'Before we confirm '+to+' for the façade handoff, when can we schedule the structural review?':'We’ve noted the proposed '+to+' handoff. Can we confirm the timing with the reviewer?', missing:'Could you confirm which handoff and dates should change?'},
  ru:{asset:'Фасадный проект',review:'Проверка конструкций',open:'Дата не согласована',empty:'Не указан',day:i=>dayForms[i][1],draft:(to,open)=>open?'Прежде чем подтвердить сдачу фасадного проекта '+to+', уточним: когда можно провести проверку конструкций?':'Вы предлагаете сдать фасадный проект '+to+'. Можно подтвердить срок с проверяющим?',missing:'Уточните, пожалуйста, какой проект и какие сроки нужно изменить.'}
};
const enNames=dayForms.map(d=>d[0]).join('|');
const fromRu=dayForms.map(d=>d[2]).join('|'), toRu=dayForms.map(d=>d[3]).join('|');
const enDates=new RegExp('from ('+enNames+') to ('+enNames+')','i');
const ruDates=new RegExp('с(?:о)? ('+fromRu+') на ('+toRu+')','iu');
const idx = day=>dayForms.findIndex(v=>v.some(x=>x.toLowerCase()===day?.toLowerCase()));
export function extract(input, lang='en'){
 if(!Object.hasOwn(records,lang)||typeof input!=='string'||input.length>800)throw new TypeError('Invalid example input');
 const text=input.trim().replace(/\s+/g,' '), m=(lang==='ru'?ruDates:enDates).exec(text);
 return {lang,asset:/fa[çc]ade|фасадн/iu.test(text)?'facade':null,from:m?idx(m[1]):-1,to:m?idx(m[2]):-1,
 review:/structural review|проверк[аиу] конструкц/iu.test(text),open:/haven[’']t agreed|not agreed|still open|не согласова/iu.test(text)};
}
export function check(brief){
 return {supported:brief.asset==='facade'&&brief.from>=0&&brief.to>=0&&brief.from!==brief.to,
 reviewDateMissing:brief.review&&brief.open};
}
export function draftReply(brief,gaps){
 const t=records[brief.lang];if(!gaps.supported)return t.missing;
 const to=brief.lang==='ru'?((brief.to===1?'во ':'в ')+dayForms[brief.to][3]):t.day(brief.to);
 return t.draft(to,gaps.reviewDateMissing);
}
export function forReview(brief,draft){return {brief,draft,state:'review_required',sent:false};}
export function prepare(inquiry,lang){
  const brief = extract(inquiry,lang);
  const gaps = check(brief);
  const draft = draftReply(brief,gaps);
  return forReview(brief,draft);
}
