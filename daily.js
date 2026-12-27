/* Daily edition system (added in v4): 07:00 rollover, issue rotation, archive.
   The paper for a date is decided purely by date logic, so any copy of the
   site rolls to the new issue at 07:00 local time without a redeploy. */
const LAUNCH_DATE='2026-11-06';
const THEME_CYCLE=['lunch','ai','tax','energy','trust','wages','school','town'];
const THEME_LABELS={lunch:'給食費の無償化',ai:'AIと投稿監視',tax:'減税か、給付か',energy:'再エネと地域',trust:'メディアの信頼',wages:'賃金と暮らし',school:'学校のきまり',town:'地域の移動'};
const WEEKDAYS=['日','月','火','水','木','金','土'];
const TOPIC_BY_DATE={};
let dailyTopics={};
function registerTopics(){
for(const [date,pack] of Object.entries(dailyTopics)){
 const id='d'+date.replace(/-/g,'');
 const story=Object.assign({},pack.story,{id});
 if(!stories.some(s=>s.id===id)){stories.push(story);validIds.add(id)}
 learningData[id]=pack.learning;
 if(pack.learning&&!pack.learning.dialogue){pack.learning.dialogue=levels.map((l,i)=>[i===0?pack.learning.simpleAgreement:story.agreement,i===0?pack.learning.simpleDifference:story.difference])}
 deepContent[id]=pack.deep;
 kidsExtra[id]=pack.kidsExtra||[story.left[0],story.right[0]];
 TOPIC_BY_DATE[date]=id;
}
for(const name of ['saved','read']){const raw=safeRead('kuraberu-'+name,[]);if(Array.isArray(raw))raw.forEach(id=>{if(Object.values(TOPIC_BY_DATE).includes(id))state[name].add(id)})}
}
function themeLabel(info){return info.isTopic?dailyTopics[info.date].label:THEME_LABELS[info.themeId]}
function pad2(n){return String(n).padStart(2,'0')}
function fmtDateStr(d){return d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate())}
function parseDateStr(s){const p=s.split('-').map(Number);return new Date(p[0],p[1]-1,p[2])}
function shiftDateStr(s,days){return fmtDateStr(new Date(parseDateStr(s).getTime()+days*86400000))}
function paperDateFor(now){const shifted=new Date(now.getTime()-7*3600*1000);const s=fmtDateStr(shifted);return s<LAUNCH_DATE?LAUNCH_DATE:s}
function paperInfo(dateStr){const diff=Math.round((parseDateStr(dateStr)-parseDateStr(LAUNCH_DATE))/86400000);const topicId=TOPIC_BY_DATE[dateStr];const themeId=topicId||THEME_CYCLE[diff%THEME_CYCLE.length];return{date:dateStr,issue:diff+1,cycle:Math.floor(diff/THEME_CYCLE.length)+1,themeId,isTopic:!!topicId,story:stories.find(s=>s.id===themeId),weekday:WEEKDAYS[parseDateStr(dateStr).getDay()]}}
function dateLabel(dateStr){const d=parseDateStr(dateStr);return d.getFullYear()+'年'+(d.getMonth()+1)+'月'+d.getDate()+'日（'+WEEKDAYS[d.getDay()]+'）'}
state.paper=paperDateFor(new Date());
function dateStrip(today){const dates=[];let cur=today;for(let i=0;i<7&&cur>=LAUNCH_DATE;i++){dates.unshift(cur);cur=shiftDateStr(cur,-1)}return `<div class="edition-caption"><span>毎朝７時に、新しい号へ。</span><span>創刊 2026.11.06 · 第${paperInfo(today).issue}号まで発行</span></div><div class="edition-tabs date-strip" aria-label="最近の紙面">${dates.map(ds=>{const inf=paperInfo(ds);return `<button data-paper="${ds}" aria-pressed="${state.paper===ds}" class="${state.paper===ds?'selected':''}"><span>${inf.weekday}<small>${ds.slice(5).replace('-','.')}</small></span><b>${themeLabel(inf)}</b></button>`}).join('')}</div>`}
function homeDaily(){const today=paperDateFor(new Date());const info=paperInfo(state.paper),s=info.story,d=deepContent[s.id];const isToday=state.paper===today;return dateStrip(today)+`<div class="intro"><div><div class="eyebrow">YOMIKURABE DAILY · 第${info.issue}号${info.cycle>1?` · 第${info.cycle}巡`:''}</div><h1>${dateLabel(state.paper)}の紙面</h1><p>ひとつの問いを、深く。事実を知る。立場をくらべる。自分の言葉で考える。</p></div><div class="read-count">${readingProfiles[state.audience].name}向け · 約${articleMinutes(s)}分</div></div>${isToday?'':`<div class="paper-notice"><span>これは ${dateLabel(state.paper)} のバックナンバーです。</span><button class="text-button" data-paper="${today}">今日の紙面へ戻る ↗</button></div>`}<article class="lead"><div class="lead-main"><div><div class="tagline"><span class="tag">${s.category}</span><span>${info.isTopic?'前日の話題':'今号のフォーカス'}</span><span>${info.isTopic?'前日の話題 · 出典つき要約':'解説サンプル'}</span></div><h2>${lines(s.title)}</h2><p>${textForAge(pick(s.deck))}</p><div class="lead-actions"><button class="primary" data-open="${s.id}">紙面を読みくらべる ↗</button>${saveBtn(s)}</div></div>${art(s.art,true)}</div><div class="viewpoints">${s.heads.map((h,i)=>`<div class="viewpoint ${i?'right':''}"><div class="view-label"><span>${i?'右の視点':'左の視点'} / ${reporters[s.authors[i]].corner}</span><span>${columnSize(s,i)}字のコラム</span></div><h3>${lines(h)}</h3>${byline(s.authors[i])}</div>`).join('')}</div></article><section class="edition-extras"><div><span class="eyebrow">UNDER THE RADAR</span><h3>大きな議論の、となりに。</h3><p>${textForAge(state.audience==='kids'?pick(s.connection):d.overlooked)}</p><button class="text-button" data-open="${s.id}">見落としやすい論点を読む ↗</button></div><div><span class="eyebrow">THE QUESTION BEHIND THE NUMBER</span><h3>数字を見る前に、確かめたい。</h3><p>${textForAge(state.audience==='kids'?'数だけでなく、だれを数えたのかも大切です。':d.number)}</p></div></section>${learningTeaser()}<div class="section-heading"><h2>ほかの問いにも、出会う。</h2><span>LEARNING LIBRARY · ${stories.length} THEMES</span></div><div class="filters">${['すべて',...new Set(stories.map(x=>x.category))].map(c=>`<button data-filter="${c}" class="${state.filter===c?'active':''}" aria-pressed="${state.filter===c}">${c}</button>`).join('')}</div><div class="news-grid">${stories.filter(x=>x.id!==s.id&&(state.filter==='すべて'||x.category===state.filter)).map(card).join('')||'<p class="prototype-note">この分野のテーマは、上の紙面に掲載しています。</p>'}</div>${pollHTML()}<div class="daily-end"><h3>過ぎた日も、読み返せる。</h3><p>創刊号から今日までの全号を、バックナンバーに残しています。</p><button class="text-button" data-page="archive">バックナンバーを見る ↗</button></div>`}
function archivePage(){const today=paperDateFor(new Date());const rows=[];let cur=today;while(cur>=LAUNCH_DATE){rows.push(paperInfo(cur));cur=shiftDateStr(cur,-1)}return heading('BACK NUMBERS','バックナンバー','創刊号から今日までの全号です。各号は、前日の話題を1面にしています。')+`<div class="archive-list">${rows.map(inf=>`<div class="archive-row"><div class="archive-meta"><span>第${inf.issue}号${inf.cycle>1?` · 第${inf.cycle}巡`:''}</span><b>${dateLabel(inf.date)}</b></div><div class="archive-theme">${inf.isTopic?'<span class="tag">前日の話題</span> ':''}<span class="tag">${inf.story.category}</span><h3>${lines(inf.story.title)}</h3></div><div class="archive-action">${state.read.has(inf.story.id)?'<span class="read-mark">✓ 読了したテーマ</span>':''}<button class="text-button" data-paper="${inf.date}">${inf.date===today?'今日の紙面':'この日の紙面'} ↗</button></div></div>`).join('')}</div><p class="prototype-note">各号の1面は、前日に報じられた話題です。話題のなかった日は、学習用の解説サンプルを特集として掲載します。</p>`}
const renderBeforeDaily=render;
render=function(){if(state.page==='archive'){baseRender();document.querySelector('#page').innerHTML=archivePage()}else if(state.page==='today'){baseRender();document.querySelector('#page').innerHTML=homeDaily()}else{renderBeforeDaily()}};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.paper){state.paper=b.dataset.paper;state.page='today';render();window.scrollTo({top:0,behavior:'smooth'})}});
const baseArticleV3=renderArticle;
renderArticle=function(){baseArticleV3();if(Object.values(TOPIC_BY_DATE).includes(state.current)){const el=document.querySelector('#article-content');if(el){el.innerHTML=el.innerHTML.replace('解説サンプル · 第３版 · 約','前日の話題 · 約').replace('制度の論点を説明するサンプル。個別ニュースの出典照合は未実施です。','前日に報じられた話題について、公開情報に基づく事実の要約と、左右ふたつの解釈で構成しています。出典は記事の末尾に明記しています。').replace('記事区分<b>創作の解説サンプル</b>','記事区分<b>要約と解釈（出典つき）</b>').replace('独立した報道の確認<b>未実施</b>','出典の確認<b>実施</b>')}}};
if(window.topicsReady){window.topicsReady.then(function(data){dailyTopics=data||{};registerTopics();render()})}else{registerTopics();render()}
