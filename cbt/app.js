
/* ── 과목 코드: s1 재해예방·교육 / s2 인간공학·위험성평가 / s3 기계·기구·설비 / s4 전기·화학설비 / s5 건설공사 ── */
const EXAMS = {
  gisa: {
    name:"산업안전기사", q:100, min:150, cnt:5,
    groups:[
      {k:"g1",name:"산업재해 예방 및 안전보건교육",subs:["s1"]},
      {k:"g2",name:"인간공학 및 위험성 평가·관리",subs:["s2"]},
      {k:"g3",name:"기계·기구 및 설비 안전관리",subs:["s3"]},
      {k:"g4",name:"전기 및 화학설비 안전관리",subs:["s4"]},
      {k:"g5",name:"건설공사 안전관리",subs:["s5"]}
    ],
    notice:"2027년 1회 필기부터 6과목 120문항 180분 → 5과목 100문항 150분. '전기설비'와 '화학설비'가 '전기 및 화학설비 안전관리' 한 과목으로 합쳐졌어요. 적용 기간 2027.1.1~2029.12.31."
  },
  sanup: {
    name:"산업안전산업기사", q:80, min:120, cnt:4,
    groups:[
      {k:"g1",name:"산업재해 예방 및 안전보건교육",subs:["s1"]},
      {k:"g2",name:"인간공학 및 위험성 평가·관리",subs:["s2"]},
      {k:"g3",name:"기계·기구 및 건설공사 안전관리",subs:["s3","s5"]},
      {k:"g4",name:"전기 및 화학설비 안전관리",subs:["s4"]}
    ],
    notice:"2027년부터 5과목 100문항 150분 → 4과목 80문항 120분. '기계·기구 및 설비'와 '건설공사' 과목이 합쳐져요. 합쳐진 과목의 정식 명칭은 공식 자료로 아직 확인하지 못했어요."
  }
};
const PER = 20;

const Q = window.__DATA.Q;

/* ── 기출 회차: 2025년 1회 CBT 복원 (교재: 산업안전기사 필기 기출문제편). 구 6과목 번호 → 새 과목 코드 ── */
const ROUNDS = [
  {k:"2025-1", name:"2025년 1회 CBT 복원", total:120, min:180, missing:""},
  {k:"2025-2", name:"2025년 2회 CBT 복원", total:120, min:180, missing:""},
  {k:"2025-3", name:"2025년 3회 CBT 복원", total:120, min:180, missing:""},
  {k:"2024-1", name:"2024년 1회 CBT 복원", total:120, min:180, missing:""},
  {k:"2024-2", name:"2024년 2회 CBT 복원", total:120, min:180, missing:"111번 제외(법 개정으로 정답 없음)"},
  {k:"2024-3", name:"2024년 3회 CBT 복원", total:120, min:180, missing:"030~037번"}
];
const P_RAW = window.__DATA.P_RAW;
const FIG = window.__DATA.FIG || {};
const FIXED = new Set(["p2024-1-119"]);
function figHTML(q){ const f = FIG[q.id]; return f ? `<img class="qfig" src="${f}" alt="문제 그림">` : ""; }
function oldSub(n){ return n<=20?"s1":n<=40?"s2":n<=60?"s3":n<=100?"s4":"s5"; }
const P = [];
Object.entries(P_RAW).forEach(([r,rows])=>rows.forEach(([n,q,o,a,ex])=>P.push({id:`p${r}-${String(n).padStart(3,"0")}`, r, n, s:oldSub(n), q, o, a:a-1, ex})));

Q.push(...P);
const roundOf = k => ROUNDS.find(r=>r.k===k);
const numLabel = (q,i) => q.n ? String(q.n).padStart(3,"0") : String(i+1);

const MARK = ["①","②","③","④"];
// ⚠ 저장 키는 절대 바꾸지 말 것: 바꾸면 오답 기록이 끊긴다
const LS = "safety-cbt-v1";
const LS_MIRROR = "safety-cbt-wrong-mirror";
let store = {exam:"gisa", group:"all", mode:"mock", wrong:{}, solved:0, correct:0, mock:null, modeV:2, round:"2025-1", wc:{}, last:{}, lastSel:{}, lt:{}, done:{}, noteTab:"all", noteMore:0};
try{
  const s = JSON.parse(localStorage.getItem(LS)||"null");
  if(s){ store = Object.assign(store, s); if(s.modeV!==2){ store.mode="mock"; store.modeV=2; } }
}catch(e){}
Object.keys(store.wrong||{}).forEach(id=>{ if(!store.wc[id]) store.wc[id]=1; }); store.wrong={};
const HOT = 2;
function inNote(id){ return (store.wc[id]||0)>0 && !store.done[id]; }
function isToday(id){ const t=store.lt&&store.lt[id]; if(!t) return false; const a=new Date(t), b=new Date(); return a.getFullYear()===b.getFullYear()&&a.getMonth()===b.getMonth()&&a.getDate()===b.getDate(); }
function isHot(id){ return inNote(id) && store.wc[id]>=HOT; }
store.lastPos = store.lastPos || {};
function seen(id){ return !!(store.last[id] || store.wc[id]); }
function variant(q, perm){
  if(!perm) return q;
  return Object.assign({}, q, {o: perm.map(i=>q.o[i]), a: perm.indexOf(q.a), perm});
}
function makePerm(q){
  const prev = store.lastPos[q.id] ?? q.a;
  let p, tries = 0;
  do { p = shuffle([0,1,2,3]); tries++; } while(p.indexOf(q.a)===prev && tries<20);
  return p;
}
function prep(q, always){ if(FIXED.has(q.id)) return q; return (always || seen(q.id)) ? variant(q, makePerm(q)) : q; }
function origIdx(q, i){ return (i===null||i===undefined) ? null : (q.perm ? q.perm[i] : i); }
function permMsg(q){ return q.perm ? `<span class="permnote">보기 순서를 섞었어요 · 교재 원래 번호로는 ${MARK[byId[q.id].a]}번이 정답 (해설의 번호도 원래 순서 기준이에요)</span>` : ""; }
function record(q, sel, ok){
  store.lastPos[q.id] = q.a;
  if(ok){ store.last[q.id]="o"; return; }
  store.wc[q.id]=(store.wc[q.id]||0)+1; store.last[q.id]="x"; store.lastSel[q.id]=origIdx(q, sel); store.lt[q.id]=Date.now(); delete store.done[q.id];
}
function wrongPart(){ const o={app:"safety-cbt", v:1, at:Date.now()}; ["wc","last","lastSel","lt","done","lastPos"].forEach(k=>o[k]=store[k]||{}); return o; }
function idb(){ return new Promise((res,rej)=>{ try{ const r=indexedDB.open("safety-cbt",1); r.onupgradeneeded=()=>r.result.createObjectStore("kv"); r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error); }catch(e){ rej(e); } }); }
function idbPut(v){ idb().then(db=>{ try{ db.transaction("kv","readwrite").objectStore("kv").put(v,"wrong"); }catch(e){} }).catch(()=>{}); }
function idbGet(){ return idb().then(db=>new Promise(res=>{ try{ const r=db.transaction("kv").objectStore("kv").get("wrong"); r.onsuccess=()=>res(r.result||null); r.onerror=()=>res(null); }catch(e){ res(null); } })).catch(()=>null); }
function save(){
  try{ localStorage.setItem(LS, JSON.stringify(store)); }catch(e){}
  const w = wrongPart();
  if(Object.keys(w.wc).length){ try{ localStorage.setItem(LS_MIRROR, JSON.stringify(w)); }catch(e){} idbPut(w); }
}

let quiz = {type:"practice", list:[], idx:0, sel:null, shown:false, log:[]};
const byId = Object.fromEntries(Q.map(x=>[x.id,x]));
const $ = id => document.getElementById(id);

function exam(){ return EXAMS[store.exam]; }
function groupOf(qq){ return exam().groups.find(g => g.subs.includes(qq.s)); }
function shuffle(a){ a=a.slice(); for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; }
function pool(){
  const ex = exam();
  const subs = store.group==="all" ? ex.groups.flatMap(g=>g.subs) : (ex.groups.find(g=>g.k===store.group)||{subs:[]}).subs;
  let p = Q.filter(x => subs.includes(x.s));
  if(store.mode==="wrong") p = p.filter(x => inNote(x.id));
  if(store.mode==="hot") p = p.filter(x => isHot(x.id));
  if(store.mode==="today") p = p.filter(x => isToday(x.id) && store.wc[x.id]>0);
  return p;
}
function fmt(ms){ const s=Math.max(0,Math.ceil(ms/1000)); return String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0"); }

function renderExam(){
  const ex = exam();
  document.querySelectorAll("[data-exam]").forEach(b => b.setAttribute("aria-pressed", b.dataset.exam===store.exam));
  $("facts").innerHTML = `<div class="fact"><b>${ex.cnt}</b><span>과목</span></div><div class="fact"><b>${ex.q}</b><span>문항 (과목당 ${PER})</span></div><div class="fact"><b>${ex.min}분</b><span>시험 시간</span></div>`;
  $("subjects").innerHTML = ex.groups.map((g,i)=>`<li><span class="n">${i+1}</span><span>${g.name}</span></li>`).join("");
  $("notice").textContent = ex.notice + " 합격 기준: 과목당 40점 이상, 전 과목 평균 60점 이상.";
  if(store.group!=="all" && !ex.groups.find(g=>g.k===store.group)) store.group="all";
  const chips = [{k:"all",name:"전 과목"}].concat(ex.groups);
  $("groupChips").innerHTML = chips.map((g,i)=>`<button class="chip" type="button" id="chip-${g.k}" data-group="${g.k}" aria-pressed="${store.group===g.k}">${g.k==="all"?g.name:i+". "+g.name}</button>`).join("");
  document.querySelectorAll("[data-mode]").forEach(b => b.setAttribute("aria-pressed", b.dataset.mode===store.mode));
  $("groupRow").hidden = store.mode==="mock" || store.mode==="past";
  $("roundRow").hidden = store.mode!=="past";
  if(!roundOf(store.round)) store.round = ROUNDS[0].k;
  $("roundChips").innerHTML = ROUNDS.map(r=>`<button class="chip" type="button" id="round-${r.k}" data-round="${r.k}" aria-pressed="${store.round===r.k}">${r.name} · ${P.filter(p=>p.r===r.k).length}문제</button>`).join("");
  if(store.mode==="past"){
    const r = roundOf(store.round), n = P.filter(p=>p.r===r.k).length;
    $("poolInfo").textContent = `${r.name} · ${n}/${r.total}문항 · ${pastMin(r)}분${r.missing?` · ${r.missing}${/제외/.test(r.missing)?"":" 아직 없음"}`:""}`;
    $("startBtn").textContent = "이 회차 처음부터";
  } else if(store.mode==="mock"){
    $("poolInfo").textContent = `${ex.name} ${ex.cnt}과목 × ${PER}문제 = ${ex.q}문항 · ${ex.min}분`;
    $("startBtn").textContent = "새 모의고사 시작";
  } else {
    const p = pool();
    $("poolInfo").textContent = store.mode==="wrong" ? `오답 노트 ${p.length}문제` : store.mode==="hot" ? `자주 틀린 문제 ${p.length}개` : store.mode==="today" ? `오늘 틀린 문제 ${p.length}개` : `출제 가능 ${p.length}문제`;
    $("startBtn").textContent = "새로 출제";
  }
}

/* ── 연습 모드 ── */
function startPractice(){
  const p = shuffle(pool());
  const always = store.mode==="wrong" || store.mode==="hot" || store.mode==="today";
  quiz = {type:"practice", list: (store.mode==="five" ? p.slice(0,5) : p).map(q=>prep(q, always)), idx:0, sel:null, shown:false, log:[]};
  renderStage();
}

/* ── 실전 모의고사 ── */
function buildMock(){
  const ex = exam(); const ids = [];
  ex.groups.forEach(g=>{
    const p = shuffle(Q.filter(x=>g.subs.includes(x.s)));
    p.slice(0,PER).forEach(x=>ids.push(x.id));
  });
  return ids;
}
function pastMin(r){ return Math.round(r.min * P.filter(p=>p.r===r.k).length / r.total); }
function resumable(kind){
  const m = store.mock;
  return m && (m.kind||"mock")===kind && m.exam===store.exam && (kind!=="past" || m.round===store.round) && m.end > Date.now() && m.ids.every(id=>byId[id]);
}
function startPast(force){
  const r = roundOf(store.round); const m = store.mock;
  if(!force && resumable("past")){
    quiz = {type:"mock", kind:"past", round:r.k, list:m.ids.map((id,i)=>variant(byId[id], m.perms&&m.perms[i])), ans:m.ans, peek:m.peek||m.ids.map(()=>false), idx:m.idx||0, end:m.end, confirm:false, done:false};
  } else {
    const list = P.filter(p=>p.r===r.k).sort((a,b)=>a.n-b.n).map(q=>prep(q));
    quiz = {type:"mock", kind:"past", round:r.k, list, ans:list.map(()=>null), peek:list.map(()=>false), idx:0, end:Date.now()+pastMin(r)*60000, confirm:false, done:false};
    saveMock();
  }
  renderStage();
}
function startMock(force){
  const ex = exam(); const m = store.mock;
  if(!force && resumable("mock")){
    quiz = {type:"mock", kind:"mock", list:m.ids.map((id,i)=>variant(byId[id], m.perms&&m.perms[i])), ans:m.ans, peek:m.peek||m.ids.map(()=>false), idx:m.idx||0, end:m.end, confirm:false, done:false};
  } else {
    const ids = buildMock();
    quiz = {type:"mock", kind:"mock", list:ids.map(id=>prep(byId[id])), ans:ids.map(()=>null), peek:ids.map(()=>false), idx:0, end:Date.now()+ex.min*60000, confirm:false, done:false};
    saveMock();
  }
  renderStage();
}
function saveMock(){ store.mock = {kind:quiz.kind||"mock", round:quiz.round||null, exam:store.exam, ids:quiz.list.map(x=>x.id), perms:quiz.list.map(x=>x.perm||null), ans:quiz.ans, peek:quiz.peek, idx:quiz.idx, end:quiz.end}; save(); }

function start(force){ store.mode==="mock" ? startMock(force) : store.mode==="past" ? startPast(force) : startPractice(); }

function renderStage(){
  if(quiz.type==="mock") return quiz.done ? renderMockResult() : renderMock();
  const st = $("stage");
  if(!quiz.list.length){
    st.innerHTML = `<h2>${store.mode==="today"?"오늘 틀린 문제가 없어요":store.mode==="hot"?"자주 틀린 문제가 아직 없어요":store.mode==="wrong"?"오답 노트가 비어 있어요":"이 과목에는 아직 문제가 없어요"}</h2><p class="sub">${store.mode==="today"?"오늘 문제를 풀다 틀리면 여기에 모여요.":store.mode==="hot"?"같은 문제를 2번 이상 틀리면 여기에 모여요.":store.mode==="wrong"?"문제를 풀다 틀리면 여기에 모여요. 모의고사나 랜덤 5문제로 먼저 풀어 보세요.":"다른 과목을 고르거나, 채팅으로 문제를 보내주시면 추가해 드릴게요."}</p>`;
    return;
  }
  if(quiz.idx >= quiz.list.length) return renderResult();
  const q = quiz.list[quiz.idx], g = groupOf(q), n = quiz.list.length;
  const ok = quiz.sel===q.a;
  st.innerHTML = `
    <div class="qhead"><span class="row"><span class="tag">${g?g.name:""}</span>${q.r?`<span class="tag">${roundOf(q.r).name} ${numLabel(q)}번</span>`:""}</span><span class="stat">${quiz.idx+1} / ${n}</span></div>
    <div class="prog" aria-hidden="true"><i style="width:${(quiz.idx/n)*100}%"></i></div>
    <p class="qtext"><span class="no">${quiz.idx+1}.</span>${q.q}</p>${figHTML(q)}
    ${optsHTML(q, quiz.sel, quiz.shown)}
    ${quiz.shown?(quiz.sel===null
      ? `<div class="verdict info"><strong>정답은 ${MARK[q.a]} ${q.o[q.a]}</strong>${q.ex}${hotMsg(q)}${permMsg(q)}</div>`
      : `<div class="verdict ${ok?"ok":"bad"}"><strong>${ok?"정답이에요":"오답 · 정답은 "+MARK[q.a]}</strong>${q.ex}${hotMsg(q)}${permMsg(q)}</div>`):""}
    <div class="actions">
      <span class="hint">키보드: 1~4 선택 · Enter 확인 · A 정답·풀이</span>
      ${quiz.shown
        ? `<button class="btn primary" id="nextBtn" type="button">${quiz.idx+1<n?"다음 문제":"결과 보기"}</button>`
        : `<span class="row"><button class="btn" id="peekBtn" type="button">정답·풀이 보기</button><button class="btn primary" id="checkBtn" type="button" ${quiz.sel===null?"disabled":""}>정답 확인</button></span>`}
    </div>`;
}
function optsHTML(q, sel, shown, lock){
  if(lock===undefined) lock = shown;
  return `<div class="opts" role="radiogroup" aria-label="보기">${q.o.map((t,i)=>{
    let cls=""; if(shown){ if(i===q.a) cls="ok"; else if(i===sel) cls="bad"; }
    return `<button class="opt ${cls}" type="button" role="radio" id="opt-${i}" data-i="${i}" aria-checked="${sel===i}" ${lock?"disabled":""}><span class="m">${MARK[i]}</span><span>${t}</span></button>`;
  }).join("")}</div>`;
}

function renderMock(){
  const q = quiz.list[quiz.idx], g = groupOf(q), n = quiz.list.length;
  const answered = quiz.ans.filter(x=>x!==null).length;
  const ex = exam();
  let cellNo = 0;
  const omr = ex.groups.map(gr=>{
    const items = quiz.list.map((x,i)=>({x,i})).filter(o=>gr.subs.includes(o.x.s));
    return `<div><h3>${ex.groups.indexOf(gr)+1}과목 · ${gr.name}</h3><div class="cells">${items.map(o=>`<button type="button" class="cell ${quiz.ans[o.i]!==null?"done":""} ${o.i===quiz.idx?"cur":""} ${quiz.peek[o.i]?"peek":""}" data-jump="${o.i}" id="cell-${o.i}" aria-label="${numLabel(o.x,o.i)}번${quiz.ans[o.i]!==null?" (답함)":""}">${o.x.n||o.i+1}</button>`).join("")}</div></div>`;
  }).join("");
  const rem = quiz.end - Date.now();
  $("stage").innerHTML = `
    <div class="qhead"><span class="row"><span class="tag">${ex.groups.indexOf(g)+1}과목 · ${g.name}</span>${quiz.kind==="past"?`<span class="tag">${roundOf(quiz.round).name}</span>`:""}</span><span class="row"><span class="stat">${quiz.idx+1} / ${n} · 답 ${answered}</span><span class="timer ${rem<600000?"low":""}" id="timer" aria-label="남은 시간">${fmt(rem)}</span></span></div>
    <div class="prog" aria-hidden="true"><i style="width:${answered/n*100}%"></i></div>
    <p class="qtext"><span class="no">${numLabel(q,quiz.idx)}.</span>${q.q}</p>${figHTML(q)}
    ${optsHTML(q, quiz.ans[quiz.idx], quiz.peek[quiz.idx], false)}
    ${quiz.peek[quiz.idx]?`<div class="verdict info"><strong>정답은 ${MARK[q.a]} ${q.o[q.a]}${quiz.ans[quiz.idx]===null?"":quiz.ans[quiz.idx]===q.a?" · 내 답이 맞아요":" · 내 답 "+MARK[quiz.ans[quiz.idx]]}</strong>${q.ex}${permMsg(q)}</div>`:""}
    ${quiz.confirm?`<div class="confirm"><span>${n-answered?`안 푼 문제가 <b>${n-answered}</b>개 있어요. `:""}답안을 제출할까요? 제출하면 고칠 수 없어요.</span><span class="row"><button class="btn" type="button" id="cancelSubmit">계속 풀기</button><button class="btn primary" type="button" id="doSubmit">제출</button></span></div>`:""}
    <div class="actions">
      <span class="row"><button class="btn" type="button" id="prevBtn" ${quiz.idx===0?"disabled":""}>이전</button><button class="btn" type="button" id="mNextBtn" ${quiz.idx+1>=n?"disabled":""}>다음</button></span>
      <span class="row"><button class="btn" type="button" id="mPeekBtn">${quiz.peek[quiz.idx]?"풀이 닫기":"정답·풀이 보기"}</button><button class="btn warn" type="button" id="submitBtn">답안 제출</button></span>
    </div>
    <p class="hint" style="margin:10px 0 0">키보드: 1~4 선택 · ← → 이동 · A 정답·풀이 · 답을 고르면 다음 문제로 넘어가요 (풀이를 연 문제는 그대로 머물러요). 표기란에서 밑줄 친 번호는 풀이를 본 문제예요.</p>
    <div class="omr" aria-label="답안 표기란">${omr}</div>`;
}

function submitMock(){
  const ex = exam(); const n = quiz.list.length;
  const res = ex.groups.map(g=>({g, c:0, n:0}));
  quiz.list.forEach((q,i)=>{
    const r = res.find(r=>r.g.subs.includes(q.s)); r.n++;
    const ok = quiz.ans[i]===q.a;
    if(ok) r.c++;
    if(quiz.ans[i]!==null){ store.solved++; if(ok) store.correct++; record(q, quiz.ans[i], ok); }
  });
  quiz.done = true; quiz.res = res; store.mock = null; save();
  renderStage(); renderStats(); renderExam(); renderNotes();
  $("stage").scrollIntoView({block:"start"});
}

function renderMockResult(){
  const res = quiz.res;
  const scores = res.map(r=> r.n ? Math.round(r.c/r.n*100) : 0);
  const avg = scores.reduce((a,b)=>a+b,0)/scores.length;
  const fails = scores.filter(s=>s<40).length;
  const pass = avg>=60 && !fails;
  const wrong = quiz.list.map((q,i)=>({q, sel:quiz.ans[i]})).filter(o=>o.sel!==o.q.a);
  const correct = quiz.list.length - wrong.length;
  const peeked = (quiz.peek||[]).filter(Boolean).length;
  $("stage").innerHTML = `
    <div class="label">${quiz.kind==="past"?roundOf(quiz.round).name+" 기출 결과":exam().name+" 실전 모의고사 결과"}</div>
    <div class="score">${avg.toFixed(1)}<span style="font-size:1rem;color:var(--muted)">점 평균 · ${correct}/${quiz.list.length}</span><span class="pill ${pass?"ok":"bad"}">${pass?"합격":"불합격"}</span></div>
    <p class="sub">${pass?"모든 과목 40점 이상, 평균 60점 이상이에요.":fails?`과락 과목이 ${fails}개 있어요. 과목당 40점 이상이어야 해요.`:"평균 60점에 못 미쳤어요."}${peeked?` 풀이를 본 문제 ${peeked}개가 포함된 점수예요.`:""}</p>
    <div class="bars">${res.map((r,i)=>{const p=scores[i];return `<div class="bar"><span>${i+1}과목 · ${r.g.name}</span><span class="v">${p}점 <span class="muted">(${r.c}/${r.n})</span>${p<40?' <span class="fail">과락</span>':""}</span><div class="track"><i style="width:${p}%;background:${p>=60?"var(--ok)":p>=40?"var(--sign)":"var(--bad)"}"></i></div></div>`}).join("")}</div>
    ${wrong.length?`<details><summary>틀린 문제 ${wrong.length}개 해설 보기</summary><div class="wronglist">${wrong.map(o=>`<article><p class="muted">${groupOf(o.q).name}${o.q.r?` · ${numLabel(o.q)}번`:""}</p><p><b>${o.q.q}</b></p>${figHTML(o.q)}<p class="muted">내 답 ${o.sel===null?"(안 풂)":MARK[o.sel]+" "+o.q.o[o.sel]} → 정답 ${MARK[o.q.a]} ${o.q.o[o.q.a]}</p><p>${o.q.ex}</p></article>`).join("")}</div></details>`:`<p class="sub">전부 맞혔어요!</p>`}
    <div class="actions"><button class="btn" type="button" id="retryWrong" ${wrong.length?"":"disabled"}>오답만 다시</button><button class="btn primary" type="button" id="againBtn">새 모의고사</button></div>`;
}

function renderResult(){
  const n = quiz.log.length, c = quiz.log.filter(x=>x.ok).length;
  const by = {};
  quiz.log.forEach(x=>{ const k=groupOf(x.q).name; by[k]=by[k]||{c:0,n:0}; by[k].n++; if(x.ok) by[k].c++; });
  const wrong = quiz.log.filter(x=>!x.ok);
  $("stage").innerHTML = `
    <div class="label">이번 회차 결과</div>
    <div class="score">${Math.round(c/n*100)}<span style="font-size:1rem;color:var(--muted)">점 · ${c}/${n}</span></div>
    <div class="bars">${Object.entries(by).map(([k,v])=>{const p=Math.round(v.c/v.n*100);return `<div class="bar"><span>${k}</span><span class="v">${v.c}/${v.n}</span><div class="track"><i style="width:${p}%;background:${p>=60?"var(--ok)":p>=40?"var(--sign)":"var(--bad)"}"></i></div></div>`}).join("")}</div>
    ${wrong.length?`<h3 style="font-size:.95rem">틀린 문제</h3><div class="wronglist">${wrong.map(x=>`<article><p><b>${x.q.q}</b></p>${figHTML(x.q)}<p class="muted">내 답 ${x.sel===null?"(풀이 봄)":MARK[x.sel]+" "+x.q.o[x.sel]} → 정답 ${MARK[x.q.a]} ${x.q.o[x.q.a]}</p><p>${x.q.ex}</p></article>`).join("")}</div>`:`<p class="sub">전부 맞혔어요. 다음 과목으로 넘어가 보세요.</p>`}
    <div class="actions"><button class="btn" type="button" id="retryWrong" ${wrong.length?"":"disabled"}>오답만 다시</button><button class="btn primary" type="button" id="againBtn">새로 출제</button></div>`;
}

function check(){
  if(quiz.sel===null || quiz.shown) return;
  const q = quiz.list[quiz.idx], ok = quiz.sel===q.a;
  quiz.shown = true; quiz.log.push({q, sel:quiz.sel, ok});
  store.solved++; if(ok) store.correct++; record(q, quiz.sel, ok);
  save(); renderStage(); renderStats(); renderExam(); renderNotes();
  const nb = $("nextBtn"); if(nb) nb.focus();
}
function next(){ quiz.idx++; quiz.sel=null; quiz.shown=false; renderStage(); }
function mockGo(i){ quiz.idx = Math.max(0, Math.min(quiz.list.length-1, i)); quiz.confirm=false; saveMock(); renderStage(); }
function mockPeek(){ quiz.peek[quiz.idx]=!quiz.peek[quiz.idx]; saveMock(); renderStage(); }
function practicePeek(){
  if(quiz.shown) return;
  const q = quiz.list[quiz.idx];
  quiz.sel=null; quiz.shown=true; quiz.log.push({q, sel:null, ok:false, peek:true});
  record(q, null, false); save(); renderStage(); renderStats(); renderExam(); renderNotes();
  const nb=$("nextBtn"); if(nb) nb.focus();
}
function mockPick(i){
  quiz.ans[quiz.idx]=i; saveMock();
  if(!quiz.peek[quiz.idx] && quiz.idx+1<quiz.list.length){ quiz.idx++; saveMock(); }
  renderStage();
}

function renderStats(){
  const w = Object.keys(store.wc).filter(inNote).length, h = Object.keys(store.wc).filter(isHot).length;
  $("statLine").innerHTML = store.solved
    ? `푼 문제 <b class="stat">${store.solved}</b> · 정답률 <b class="stat">${Math.round(store.correct/store.solved*100)}%</b> · 오답 노트 <b class="stat">${w}</b>문제 · 자주 틀린 문제 <b class="stat">${h}</b>개 <span class="muted">(이 휴대폰에만 저장돼요)</span>`
    : `아직 푼 문제가 없어요. 위 모의고사부터 풀어 보세요. 기록은 이 휴대폰에만 저장돼요.`;
  $("qCount").textContent = Q.length;
}

const BK_KEYS = ["wc","last","lastSel","lt","done","lastPos"];
function b64e(str){ return btoa(unescape(encodeURIComponent(str))); }
function b64d(str){ return decodeURIComponent(escape(atob(str))); }
function makeBackup(){
  const o = {app:"safety-cbt", v:1, at:Date.now(), solved:store.solved, correct:store.correct};
  BK_KEYS.forEach(k=>o[k]=store[k]||{});
  return "CBT1:" + b64e(JSON.stringify(o));
}
function mergeBackup(code){
  code = code.trim().replace(/\s+/g,"");
  if(!code.startsWith("CBT1:")) throw new Error("form");
  const o = JSON.parse(b64d(code.slice(5)));
  if(o.app!=="safety-cbt") throw new Error("app");
  return mergeObj(o, true);
}
function mergeObj(o, withStats){
  BK_KEYS.forEach(k=>{ store[k]=store[k]||{}; o[k]=o[k]||{}; });
  let added=0;
  Object.keys(o.wc).forEach(id=>{
    const mine = store.wc[id]||0, theirs = o.wc[id]||0;
    if(!mine && theirs) added++;
    const theirsNewer = (o.lt[id]||0) > (store.lt[id]||0);
    store.wc[id] = Math.max(mine, theirs);
    if(theirsNewer || !mine){
      if(o.last[id]!==undefined) store.last[id]=o.last[id];
      if(o.lastSel[id]!==undefined) store.lastSel[id]=o.lastSel[id];
      if(o.lastPos[id]!==undefined) store.lastPos[id]=o.lastPos[id];
      if(o.lt[id]) store.lt[id]=o.lt[id];
      if(o.done[id]) store.done[id]=1; else delete store.done[id];
    }
  });
  Object.keys(o.last).forEach(id=>{ if(store.last[id]===undefined) store.last[id]=o.last[id]; });
  if(withStats){ store.solved = Math.max(store.solved||0, o.solved||0); store.correct = Math.max(store.correct||0, o.correct||0); }
  save();
  return {added, total:Object.keys(o.wc).length};
}
try{ navigator.storage && navigator.storage.persist && navigator.storage.persist(); }catch(e){}
function hotMsg(q){
  const c = store.wc[q.id]||0;
  if(store.last[q.id]!=="x" || c<2) return "";
  return `<span class="hotmsg">이 문제를 ${c}번째 틀렸어요${c===HOT?" · 자주 틀린 문제에 추가했어요":" · 자주 틀린 문제"}</span>`;
}
function srcLabel(q){ return q.r ? `${roundOf(q.r).name.replace(" CBT 복원","")} ${numLabel(q)}번` : "연습 문제"; }
function renderNotes(){
  const all = Object.keys(store.wc).filter(id=>byId[id] && inNote(id));
  const hot = all.filter(isHot);
  const done = Object.keys(store.wc).filter(id=>byId[id] && store.done[id]);
  const today = Object.keys(store.wc).filter(id=>byId[id] && store.wc[id]>0 && isToday(id));
  const tab = ["hot","done","today"].includes(store.noteTab) ? store.noteTab : "all";
  const nag=$("bkNag"), days = store.lastBk ? Math.floor((Date.now()-store.lastBk)/864e5) : null;
  if(all.length+done.length && (days===null || days>=7)){ nag.hidden=false; nag.innerHTML = `💾 ${days===null?"아직 백업한 적이 없어요":"마지막 백업이 "+days+"일 전이에요"}. 휴대폰을 바꾸거나 앱을 지워도 오답을 지키려면 아래 「기록 백업하기」로 코드를 저장해 두세요.`; } else nag.hidden=true;
  document.querySelectorAll("[data-note]").forEach(b=>{
    b.setAttribute("aria-pressed", b.dataset.note===tab);
    b.textContent = b.dataset.note==="today" ? "오늘 틀린 문제 "+today.length : b.dataset.note==="hot" ? "자주 틀린 문제 "+hot.length : b.dataset.note==="done" ? "외운 문제 "+done.length : "전체 오답 "+all.length;
  });
  const ids = (tab==="today"?today:tab==="hot"?hot:tab==="done"?done:all).sort((a,b)=>(store.wc[b]-store.wc[a])||((store.lt[b]||0)-(store.lt[a]||0)));
  $("noteStart").disabled = !ids.length || tab==="done";
  const box = $("noteList");
  if(!ids.length){
    box.innerHTML = `<p class="sub">${tab==="today"?"오늘 틀린 문제가 아직 없어요. 오늘 문제를 풀다 틀리면 여기에 모여요.":tab==="done"?"「다 외웠어요」를 누른 문제가 여기에 보관돼요. 지워지지 않고, 언제든 오답 노트로 되돌릴 수 있어요.":tab==="hot"?"같은 문제를 2번 이상 틀리면 여기에 모여요. 아직 없어요.":"아직 틀린 문제가 없어요. 모의고사나 기출 회차를 풀면 틀린 문제가 자동으로 모여요."}</p>`;
    return;
  }
  const lim = 20 + (store.noteMore||0)*20;
  box.innerHTML = ids.slice(0,lim).map(id=>{
    const q = byId[id], c = store.wc[id], sel = store.lastSel[id], g = groupOf(q);
    return `<article class="note ${c>=HOT?"hot":""}">
      <div class="meta"><span class="tag">${g?g.name:""}</span><span class="tag">${srcLabel(q)}</span><span class="badge cnt">${c}번 틀림</span>${c>=HOT?'<span class="badge hot">자주 틀림</span>':""}${store.last[id]==="o"?'<span class="badge fixed">최근엔 맞힘</span>':""}</div>
      <p class="qq">${q.q}</p>${figHTML(q)}
      <p class="mine">마지막 내 답: ${sel===null||sel===undefined?"(풀이 봄)":MARK[sel]+" "+q.o[sel]}</p>
      <p class="ans">정답: <b>${MARK[q.a]} ${q.o[q.a]}</b></p>
      <details><summary>해설 보기</summary><p style="margin-top:6px">${q.ex}</p></details>
      <div class="row">${store.done[id]?`<button class="btn" type="button" data-unmaster="${id}" id="u-${id}">오답 노트로 되돌리기</button>`:`<button class="btn" type="button" data-master="${id}" id="m-${id}">다 외웠어요 · 외운 문제로 옮기기</button>`}</div>
    </article>`;
  }).join("") + (ids.length>lim?`<button class="btn" type="button" id="noteMoreBtn">${ids.length-lim}개 더 보기</button>`:"");
}


/* ── 계산기 (eval 없이 직접 계산) ── */
const calc = {expr:"", ans:0, done:false};
function calcEval(src){
  const t=[]; let i=0; src=src.replace(/Ans/g,"A").replace(/-/g,"−").replace(/\*/g,"×").replace(/\//g,"÷").replace(/\s+/g,"");
  while(i<src.length){
    const c=src[i];
    if(/[0-9.]/.test(c)){ let j=i; while(j<src.length && /[0-9.]/.test(src[j])) j++; const v=src.slice(i,j); if((v.match(/\./g)||[]).length>1) throw 0; t.push({n:parseFloat(v)}); i=j; continue; }
    if(src.startsWith("log",i)){ t.push({f:"log"}); i+=3; continue; }
    if(src.startsWith("ln",i)){ t.push({f:"ln"}); i+=2; continue; }
    if(c==="√"){ t.push({f:"sqrt"}); i++; continue; }
    if(c==="π"){ t.push({n:Math.PI}); i++; continue; }
    if(c==="e"){ t.push({n:Math.E}); i++; continue; }
    if(c==="A"){ t.push({n:calc.ans}); i++; continue; }
    if("+−×÷^()²%".includes(c)){ t.push({o:c}); i++; continue; }
    throw 0;
  }
  let p=0; const pk=()=>t[p], nx=()=>t[p++];
  const startsVal=x=>x && (x.n!==undefined || x.f || x.o==="(");
  function expr(){ let v=term(); while(pk()&&(pk().o==="+"||pk().o==="−")){ const o=nx().o; const r=term(); v = o==="+"?v+r:v-r; } return v; }
  function term(){ let v=unary(); for(;;){ const x=pk(); if(x&&(x.o==="×"||x.o==="÷")){ nx(); const r=unary(); v = x.o==="×"?v*r:v/r; } else if(startsVal(x)){ v*=unary(); } else break; } return v; }
  function unary(){ if(pk()&&pk().o==="−"){ nx(); return -unary(); } if(pk()&&pk().o==="+"){ nx(); return unary(); } return power(); }
  function power(){ let b=postfix(); if(pk()&&pk().o==="^"){ nx(); return Math.pow(b, unary()); } return b; }
  function postfix(){ let v=primary(); while(pk()&&(pk().o==="²"||pk().o==="%")){ v = nx().o==="²"? v*v : v/100; } return v; }
  function primary(){
    const x=nx(); if(!x) throw 0;
    if(x.n!==undefined) return x.n;
    if(x.o==="("){ const v=expr(); if(pk()&&pk().o===")") nx(); return v; }
    if(x.f){ const a=primary(); return x.f==="sqrt"?Math.sqrt(a):x.f==="log"?Math.log10(a):Math.log(a); }
    throw 0;
  }
  const v=expr(); if(p<t.length) throw 0;
  if(!isFinite(v)) throw 0; return v;
}
function calcFmt(v){ if(Math.abs(v)>=1e12||(Math.abs(v)<1e-6&&v!==0)) return v.toExponential(6).replace(/\.?0+e/,"e"); return String(parseFloat(v.toPrecision(10))); }
function calcShow(res){ const typing = res===undefined; $("calcExpr").textContent = typing ? (calc.ans ? "Ans = "+calcFmt(calc.ans) : "") : (calc.expr||""); const r=$("calcRes"); r.classList.toggle("err", res==="err"); r.textContent = res==="err" ? "식이 올바르지 않아요" : typing ? (calc.expr || "0") : res; }
function calcKey(k){
  if(k==="AC"){ calc.expr=""; calc.done=false; calc.ans=0; return calcShow("0"); }
  if(k==="DEL"){ if(calc.done){ calc.expr=""; calc.done=false; } else calc.expr = calc.expr.endsWith("Ans")?calc.expr.slice(0,-3):calc.expr.endsWith("log(")?calc.expr.slice(0,-4):calc.expr.endsWith("ln(")?calc.expr.slice(0,-3):calc.expr.slice(0,-1); return calcShow(); }
  if(k==="="){ if(!calc.expr) return; try{ const v=calcEval(calc.expr); calc.ans=v; calc.done=true; return calcShow(calcFmt(v)); }catch(e){ return calcShow("err"); } }
  if(calc.done){ calc.expr = "+−×÷^²%".includes(k[0]) || k==="×10^" ? "Ans" : ""; calc.done=false; }
  calc.expr += k; calcShow();
}
function calcOpen(on){ $("calc").hidden=!on; $("calcFab").setAttribute("aria-label", on?"계산기 닫기":"계산기 열기"); if(on) calcShow(); }

setInterval(()=>{
  if(quiz.type!=="mock" || quiz.done) return;
  const rem = quiz.end - Date.now();
  if(rem<=0){ submitMock(); return; }
  const t = $("timer"); if(t){ t.textContent = fmt(rem); t.classList.toggle("low", rem<600000); }
}, 1000);

document.addEventListener("click", e=>{
  const t = e.target.closest("button"); if(!t || t.disabled) return;
  if(t.id==="calcFab"){ calcOpen($("calc").hidden); return; }
  if(t.id==="calcClose"){ calcOpen(false); return; }
  if(t.dataset.k){ calcKey(t.dataset.k); return; }
  if(t.dataset.exam){ if(store.exam!==t.dataset.exam){ store.exam=t.dataset.exam; save(); renderExam(); start(); } }
  else if(t.dataset.round){ store.round=t.dataset.round; save(); renderExam(); start(); }
  else if(t.dataset.group){ store.group=t.dataset.group; save(); renderExam(); start(); }
  else if(t.dataset.mode){ store.mode=t.dataset.mode; save(); renderExam(); start(); }
  else if(t.dataset.jump){ mockGo(+t.dataset.jump); }
  else if(t.classList.contains("opt")){
    if(quiz.type==="mock") mockPick(+t.dataset.i);
    else if(!quiz.shown){ quiz.sel=+t.dataset.i; renderStage(); }
  }
  else if(t.dataset.note){ store.noteTab=t.dataset.note; store.noteMore=0; save(); renderNotes(); }
  else if(t.dataset.unmaster){ delete store.done[t.dataset.unmaster]; save(); renderNotes(); renderStats(); renderExam(); }
  else if(t.dataset.master){ store.done[t.dataset.master]=1; save(); renderNotes(); renderStats(); renderExam(); }
  else if(t.id==="noteMoreBtn"){ store.noteMore=(store.noteMore||0)+1; renderNotes(); }
  else if(t.id==="noteStart"){ store.mode = store.noteTab==="hot"?"hot":store.noteTab==="today"?"today":"wrong"; store.group="all"; save(); renderExam(); start(); $("stage").scrollIntoView({block:"start"}); }
  else if(t.id==="bkMake"){ $("bkIn").hidden=true; $("bkOut").hidden=false; $("bkCode").value=makeBackup(); store.lastBk=Date.now(); save(); renderNotes(); $("bkMsg").textContent=""; $("bkShare").hidden=!navigator.share; }
  else if(t.id==="bkOpen"){ $("bkOut").hidden=true; $("bkIn").hidden=false; $("bkInMsg").textContent=""; $("bkPaste").focus(); }
  else if(t.id==="bkCopy"){
    const code=$("bkCode").value;
    const done=()=>{ $("bkMsg").textContent="복사했어요. 메모 앱에 붙여넣어 보관하세요."; };
    const fail=()=>{ $("bkCode").focus(); $("bkCode").select(); $("bkMsg").textContent="자동 복사가 안 돼요. 선택된 코드를 길게 눌러 복사해 주세요."; };
    try{ navigator.clipboard.writeText(code).then(done, fail); }catch(e){ fail(); }
  }
  else if(t.id==="bkShare"){ try{ navigator.share({title:"산업안전 CBT 기록 백업", text:$("bkCode").value}).catch(()=>{}); }catch(e){} }
  else if(t.id==="bkLoad"){
    try{ const r=mergeBackup($("bkPaste").value); $("bkInMsg").textContent=`불러왔어요. 틀린 문제 ${r.total}개 중 새로 ${r.added}개를 합쳤어요.`; $("bkPaste").value=""; renderNotes(); renderStats(); renderExam(); }
    catch(e){ $("bkInMsg").textContent="코드를 읽지 못했어요. CBT1:로 시작하는 백업 코드 전체를 붙여넣었는지 확인해 주세요."; }
  }
  else if(t.id==="checkBtn") check();
  else if(t.id==="peekBtn") practicePeek();
  else if(t.id==="mPeekBtn") mockPeek();
  else if(t.id==="nextBtn") next();
  else if(t.id==="prevBtn") mockGo(quiz.idx-1);
  else if(t.id==="mNextBtn") mockGo(quiz.idx+1);
  else if(t.id==="submitBtn"){ quiz.confirm=true; renderStage(); }
  else if(t.id==="cancelSubmit"){ quiz.confirm=false; renderStage(); }
  else if(t.id==="doSubmit") submitMock();
  else if(t.id==="startBtn"||t.id==="againBtn") start(true);
  else if(t.id==="retryWrong"){ store.mode="wrong"; store.group="all"; save(); renderExam(); start(); }
  else if(t.id==="resetBtn"){
    const c=$("resetConfirm");
    if(c.hidden){ c.hidden=false; c.textContent="한 번 더 누르면 푼 문제 수와 정답률만 0으로 돌아가요. 오답 노트는 절대 지워지지 않아요."; t.textContent="통계 초기화"; }
    else { store.solved=0; store.correct=0; save(); c.hidden=true; t.textContent="통계만 초기화"; renderStats(); renderExam(); }
  }
});
document.addEventListener("keydown", e=>{
  if(e.target.closest("input,textarea")) return;
  if(!$("calc").hidden){
    const m={"*":"×","/":"÷","-":"−","+":"+","^":"^","(":"(",")":")",".":".","%":"%","Enter":"=","=":"=","Backspace":"DEL","Escape":"close"};
    const k = /^[0-9]$/.test(e.key) ? e.key : m[e.key];
    if(k){ e.preventDefault(); k==="close" ? calcOpen(false) : calcKey(k); }
    return;
  }
  if(quiz.type==="mock"){
    if(quiz.done) return;
    if(["1","2","3","4"].includes(e.key)) mockPick(+e.key-1);
    else if(e.key==="ArrowRight") mockGo(quiz.idx+1);
    else if(e.key==="ArrowLeft") mockGo(quiz.idx-1);
    else if(e.key==="a"||e.key==="A") mockPeek();
    return;
  }
  if(!quiz.list.length || quiz.idx>=quiz.list.length) return;
  if(!quiz.shown && ["1","2","3","4"].includes(e.key)){ quiz.sel=+e.key-1; renderStage(); }
  else if(!quiz.shown && (e.key==="a"||e.key==="A")) practicePeek();
  else if(e.key==="Enter"){ e.preventDefault(); quiz.shown ? next() : check(); }
});

try{ const m = JSON.parse(localStorage.getItem(LS_MIRROR)||"null"); if(m && m.wc) mergeObj(m, false); }catch(e){}
renderExam(); renderStats(); renderNotes(); start(false);
idbGet().then(m=>{ if(m && m.wc){ const before=JSON.stringify(store.wc); mergeObj(m, false); if(JSON.stringify(store.wc)!==before){ renderNotes(); renderStats(); renderExam(); } } });
