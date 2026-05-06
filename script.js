/* EduPredict — script.js */

// ── Palette for subjects ──────────────────────────────────────
const COLORS = [
  { bg:'rgba(99,102,241,0.18)',  fill:'#6366f1', text:'#a5b4fc' },
  { bg:'rgba(168,85,247,0.18)', fill:'#a855f7', text:'#d8b4fe' },
  { bg:'rgba(6,182,212,0.18)',  fill:'#06b6d4', text:'#67e8f9' },
  { bg:'rgba(16,185,129,0.18)', fill:'#10b981', text:'#6ee7b7' },
  { bg:'rgba(245,158,11,0.18)', fill:'#f59e0b', text:'#fcd34d' },
  { bg:'rgba(239,68,68,0.18)',  fill:'#ef4444', text:'#fca5a5' },
  { bg:'rgba(236,72,153,0.18)', fill:'#ec4899', text:'#f9a8d4' },
  { bg:'rgba(20,184,166,0.18)', fill:'#14b8a6', text:'#5eead4' },
  { bg:'rgba(251,191,36,0.18)', fill:'#fbbf24', text:'#fde68a' },
  { bg:'rgba(129,140,248,0.18)',fill:'#818cf8', text:'#c7d2fe' },
];

const DAYS = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];

// ── Boot ──────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  // SVG ring gradient
  const svg = document.getElementById('scoreRingSvg');
  const defs = document.createElementNS('http://www.w3.org/2000/svg','defs');
  defs.innerHTML = `<linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
    <stop offset="0%" stop-color="#6366f1"/>
    <stop offset="100%" stop-color="#a855f7"/>
  </linearGradient>`;
  svg.prepend(defs);

  buildSubjectFields(+document.getElementById('subjectCount').value);

  document.getElementById('nextBtn').addEventListener('click', goToStep2);
  document.getElementById('backBtn').addEventListener('click', goToStep1);
  document.getElementById('predictBtn').addEventListener('click', runPrediction);
  document.getElementById('resetBtn').addEventListener('click', resetAll);

  document.getElementById('countPlus').addEventListener('click', () => changeCount(1));
  document.getElementById('countMinus').addEventListener('click', () => changeCount(-1));
  document.getElementById('subjectCount').addEventListener('change', () => {
    buildSubjectFields(+document.getElementById('subjectCount').value);
  });
});

// ── Subject count control ─────────────────────────────────────
function changeCount(delta) {
  const el = document.getElementById('subjectCount');
  const next = Math.min(10, Math.max(1, +el.value + delta));
  el.value = next;
  buildSubjectFields(next);
}

function buildSubjectFields(n) {
  const grid = document.getElementById('subjectGrid');
  grid.innerHTML = '';
  const defaultNames = ['Mathematics','Physics','Chemistry','Biology','English','History','Geography','Computer Science','Economics','Accounts'];
  for (let i = 0; i < n; i++) {
    const c = COLORS[i % COLORS.length];
    const div = document.createElement('div');
    div.className = 'subject-item';
    div.innerHTML = `
      <div class="subject-header">
        <div class="subject-num-badge" style="background:linear-gradient(135deg,${c.fill},${COLORS[(i+1)%COLORS.length].fill})">${i+1}</div>
        <span class="subject-header-label">Subject ${i+1}</span>
      </div>
      <div class="subject-row">
        <div class="num-input-wrapper subject-name-input">
          <input type="text" id="subName${i}" class="num-input" placeholder="${defaultNames[i]||'Subject name'}" style="font-size:0.9rem;font-weight:500;" />
        </div>
        <div class="num-input-wrapper subject-mark-input">
          <input type="number" id="subMark${i}" class="num-input" min="0" max="100" placeholder="Mark" />
          <span class="num-unit">/ 100</span>
        </div>
      </div>`;
    grid.appendChild(div);
  }
}

// ── Step navigation ───────────────────────────────────────────
function goToStep2() {
  if (!validateStep1()) return;
  document.getElementById('step1Card').style.display = 'none';
  document.getElementById('step2Card').style.display = 'block';
  document.getElementById('resultsSection').classList.remove('visible');
  setStep(2);
}

function goToStep1() {
  document.getElementById('step1Card').style.display = 'block';
  document.getElementById('step2Card').style.display = 'none';
  document.getElementById('resultsSection').classList.remove('visible');
  setStep(1);
}

function setStep(n) {
  [1,2,3].forEach(i => {
    const dot = document.getElementById('stepDot'+i);
    dot.classList.remove('active','done');
    if (i < n)  dot.classList.add('done');
    if (i === n) dot.classList.add('active');
  });
  [1,2].forEach(i => {
    const line = document.getElementById('stepLine'+i);
    line.classList.toggle('done', i < n);
  });
}

// ── Validation ────────────────────────────────────────────────
const STEP1_FIELDS = [
  {id:'studyHours',min:0,max:12,label:'Study Hours'},
  {id:'attendance',min:0,max:100,label:'Attendance'},
  {id:'sleepHours',min:3,max:10,label:'Sleep Hours'},
  {id:'practicePapers',min:0,max:20,label:'Practice Papers'},
];

function validateStep1() {
  let ok = true;
  STEP1_FIELDS.forEach(({id,min,max,label}) => {
    const el = document.getElementById(id);
    const wrap = el.closest('.num-input-wrapper');
    const v = parseFloat(el.value);
    if (el.value===''||isNaN(v)||v<min||v>max) {
      wrap.classList.add('input-error');
      if (ok) showToast(`⚠️ ${label} must be between ${min} and ${max}`);
      ok = false;
    } else wrap.classList.remove('input-error');
  });
  return ok;
}

function validateStep2() {
  const n = +document.getElementById('subjectCount').value;
  for (let i = 0; i < n; i++) {
    const name = document.getElementById('subName'+i).value.trim();
    const markEl = document.getElementById('subMark'+i);
    const mark = parseFloat(markEl.value);
    const wrap = markEl.closest('.num-input-wrapper');
    if (!name) { showToast(`⚠️ Enter name for Subject ${i+1}`); return null; }
    if (markEl.value===''||isNaN(mark)||mark<0||mark>100) {
      wrap.classList.add('input-error');
      showToast(`⚠️ Mark for "${name||'Subject '+(i+1)}" must be 0–100`);
      return null;
    }
    wrap.classList.remove('input-error');
  }
  const subjects = [];
  for (let i = 0; i < n; i++) {
    subjects.push({
      name: document.getElementById('subName'+i).value.trim() || `Subject ${i+1}`,
      mark: parseFloat(document.getElementById('subMark'+i).value),
      color: COLORS[i % COLORS.length],
    });
  }
  return subjects;
}

// ── Prediction model ──────────────────────────────────────────
function predict(inputs, subjects) {
  const {studyHours,attendance,sleepHours,practicePapers,extracurricular} = inputs;
  const W = {study:25,attendance:20,prev:20,sleep:10,practice:12,extra:5,subjects:8};

  const nStudy   = Math.min(studyHours/10,1);
  const nAttend  = attendance/100;
  const avgMark  = subjects.reduce((s,sub)=>s+sub.mark,0)/subjects.length;
  const nPrev    = avgMark/100;
  const nSleep   = Math.max(0,1-Math.abs(sleepHours-7.5)/4);
  const nPract   = Math.min(practicePapers/15,1);
  const extraMap = {none:0.5,low:0.8,moderate:1.0,high:0.65};
  const nExtra   = extraMap[extracurricular]??0.7;
  // bonus: if avg subject mark is high
  const nSubjBonus = avgMark >= 70 ? 1 : avgMark/70;

  const raw =
    nStudy*W.study + nAttend*W.attendance + nPrev*W.prev +
    nSleep*W.sleep + nPract*W.practice + nExtra*W.extra + nSubjBonus*W.subjects;

  return {
    score: Math.max(10,Math.min(100,Math.round(raw))),
    avgMark: Math.round(avgMark),
    factors:[
      {label:'📚 Study Hours',     pct:Math.round(nStudy*100)},
      {label:'🏫 Attendance',      pct:Math.round(nAttend*100)},
      {label:'📊 Avg Subject Mark',pct:Math.round(nPrev*100)},
      {label:'😴 Sleep Quality',   pct:Math.round(nSleep*100)},
      {label:'📝 Practice Papers', pct:Math.round(nPract*100)},
      {label:'🎯 Extra-curriculars',pct:Math.round(nExtra*100)},
    ],
  };
}

// ── Timetable generator ───────────────────────────────────────
function buildTimetable(subjects, dailyStudyHours) {
  const hours = Math.max(2, dailyStudyHours);
  // Compute priority weight = inverse of mark (weaker = more time)
  const weights = subjects.map(s => Math.max(5, 100-s.mark));
  const total   = weights.reduce((a,b)=>a+b,0);
  // Allocate hours per subject per day (min 0.5h)
  const alloc = weights.map(w => Math.max(0.5, +((w/total)*hours).toFixed(1)));

  // Build weekly timetable
  return DAYS.map((day, di) => {
    // Rotate subject priority slightly each day
    const rotated = subjects.map((s,i) => ({...s, hrs:alloc[i], idx:i}))
      .sort((a,b)=>(weights[b.idx]-weights[a.idx]));
    // Pick top 3 subjects per day (or fewer if < 3)
    const slots = rotated.slice(0, Math.min(3, subjects.length));
    return { day, slots };
  });
}

// ── Grade ─────────────────────────────────────────────────────
function getGrade(score) {
  if (score>=90) return {grade:'A+',label:'Outstanding Performance 🏆',color:'#10b981'};
  if (score>=80) return {grade:'A', label:'Excellent Performance 🌟',  color:'#6366f1'};
  if (score>=70) return {grade:'B+',label:'Very Good Performance 👍',  color:'#818cf8'};
  if (score>=60) return {grade:'B', label:'Good Performance ✅',       color:'#a855f7'};
  if (score>=50) return {grade:'C', label:'Average Performance 📈',    color:'#f59e0b'};
  if (score>=35) return {grade:'D', label:'Needs Improvement ⚠️',     color:'#f97316'};
  return               {grade:'F', label:'Critical — Take Action 🚨', color:'#ef4444'};
}

// ── Insights ──────────────────────────────────────────────────
function generateInsights(inputs, subjects) {
  const insights=[], tips=[];
  const {studyHours,attendance,sleepHours,practicePapers,extracurricular}=inputs;
  const weak = [...subjects].sort((a,b)=>a.mark-b.mark).slice(0,2).map(s=>s.name).join(' & ');
  const strong = [...subjects].sort((a,b)=>b.mark-a.mark)[0]?.name;

  if (studyHours<3)       { insights.push({icon:'⚠️',text:'Study time is very low. Add 30 min daily for noticeable gains.'}); tips.push({type:'warn',icon:'📚',text:'Target 4–6 focused study hours per day.'}); }
  else if (studyHours>=8) { insights.push({icon:'✅',text:'Great study commitment! Use Pomodoro breaks to stay sharp.'}); }
  else                    { insights.push({icon:'📖',text:`${studyHours}h/day is solid. Consistency beats cramming.`}); }

  if (attendance<60)      { insights.push({icon:'🚨',text:'Critically low attendance creates hard-to-fill knowledge gaps.'}); tips.push({type:'warn',icon:'🏫',text:'Attend at least 75% of classes.'}); }
  else if (attendance>=90){ insights.push({icon:'🌟',text:'Outstanding attendance — you are in full sync with the course.'}); }

  if (sleepHours<6)       { insights.push({icon:'😴',text:'Sleep deprivation blocks memory consolidation.'}); tips.push({type:'warn',icon:'🌙',text:'Aim for 7–8 hours of sleep each night.'}); }
  else                    { insights.push({icon:'✨',text:'Your sleep supports healthy cognitive function — keep it up.'}); }

  if (weak) tips.push({type:'info',icon:'🎯',text:`Focus extra daily time on your weaker subjects: ${weak}.`});
  if (strong) tips.push({type:'good',icon:'🏅',text:`${strong} is your strongest subject — use it to stay confident.`});

  if (practicePapers<3)   tips.push({type:'warn',icon:'✏️',text:'Solve at least 8–10 past papers to boost exam readiness.'});
  if (extracurricular==='high') tips.push({type:'info',icon:'⚖️',text:'Balance activities with studies during exam periods.'});

  return {insights:insights.slice(0,4), tips:tips.slice(0,4)};
}

// ── Main runner ───────────────────────────────────────────────
function runPrediction() {
  const subjects = validateStep2();
  if (!subjects) return;

  const inputs = {
    studyHours:    +document.getElementById('studyHours').value,
    attendance:    +document.getElementById('attendance').value,
    sleepHours:    +document.getElementById('sleepHours').value,
    practicePapers:+document.getElementById('practicePapers').value,
    extracurricular:document.getElementById('extracurricular').value,
  };

  const result    = predict(inputs, subjects);
  const gradeInfo = getGrade(result.score);
  const {insights,tips} = generateInsights(inputs, subjects);
  const timetable = buildTimetable(subjects, inputs.studyHours);

  // Show section
  const section = document.getElementById('resultsSection');
  section.classList.remove('visible');
  void section.offsetWidth;
  section.classList.add('visible');
  setStep(3);

  // Score
  animateNumber(document.getElementById('scoreNumber'), result.score, 1200);

  // Grade badge
  const badge = document.getElementById('gradeBadge');
  badge.textContent    = gradeInfo.grade;
  badge.style.color    = gradeInfo.color;
  badge.style.borderColor = gradeInfo.color+'66';
  badge.style.background  = gradeInfo.color+'1A';
  document.getElementById('gradeLabel').textContent = gradeInfo.label;

  // Ring
  setTimeout(() => {
    const circ = 2*Math.PI*80;
    document.getElementById('ringFill').style.strokeDashoffset = circ-(result.score/100)*circ;
  }, 200);

  // Factor bars
  const barList = document.getElementById('barList');
  barList.innerHTML='';
  result.factors.forEach((f,i) => {
    const el=document.createElement('div'); el.className='bar-item';
    el.innerHTML=`<div class="bar-label-row"><span class="bar-label">${f.label}</span><span class="bar-pct">${f.pct}%</span></div>
      <div class="bar-track"><div class="bar-fill" id="bar${i}"></div></div>`;
    barList.appendChild(el);
    setTimeout(()=>{ document.getElementById('bar'+i).style.width=f.pct+'%'; }, 200+i*80);
  });

  // Subject performance
  renderSubjectBars(subjects);

  // Timetable
  renderTimetable(timetable, subjects);

  // Insights
  const il = document.getElementById('insightsList'); il.innerHTML='';
  insights.forEach((ins,i) => {
    const el=document.createElement('div'); el.className='insight-item';
    el.style.animationDelay=(i*0.1)+'s';
    el.innerHTML=`<span class="insight-icon">${ins.icon}</span><span>${ins.text}</span>`;
    il.appendChild(el);
  });

  // Tips
  const tl = document.getElementById('tipsList'); tl.innerHTML='';
  tips.forEach((tip,i) => {
    const el=document.createElement('div'); el.className=`tip-item tip-${tip.type}`;
    el.style.animationDelay=(i*0.08+0.3)+'s';
    el.innerHTML=`<span>${tip.icon}</span><span>${tip.text}</span>`;
    tl.appendChild(el);
  });

  // Chart
  setTimeout(()=>renderTrendChart(result.score, inputs.studyHours, result.avgMark), 300);

  // Scroll
  setTimeout(()=>section.scrollIntoView({behavior:'smooth',block:'start'}), 150);
}

// ── Subject bars ──────────────────────────────────────────────
function renderSubjectBars(subjects) {
  const container = document.getElementById('subjectBars');
  container.innerHTML='';
  const sorted = [...subjects].sort((a,b)=>b.mark-a.mark);
  sorted.forEach((s,i) => {
    const c = s.color;
    const el = document.createElement('div'); el.className='subject-perf-item';
    el.innerHTML=`
      <div class="subj-rank" style="background:${c.bg};color:${c.text}">#${i+1}</div>
      <div class="subj-info"><div class="subj-name">${s.name}</div></div>
      <div class="subj-bar-wrap">
        <div class="subj-bar-track">
          <div class="subj-bar-fill" id="sbf${i}" style="background:${c.fill}"></div>
        </div>
      </div>
      <div class="subj-score" style="color:${c.text}">${s.mark}</div>`;
    container.appendChild(el);
    setTimeout(()=>{ document.getElementById('sbf'+i).style.width=s.mark+'%'; }, 300+i*80);
  });
}

// ── Timetable renderer ────────────────────────────────────────
function renderTimetable(timetable, subjects) {
  const container = document.getElementById('timetableGrid');
  container.innerHTML='';

  const grid = document.createElement('div'); grid.className='timetable-grid-inner';

  timetable.forEach(({day, slots}) => {
    const row = document.createElement('div'); row.className='tt-day-row';
    const dayLabel = document.createElement('div'); dayLabel.className='tt-day-label'; dayLabel.textContent=day;
    const slotsDiv = document.createElement('div'); slotsDiv.className='tt-slots';

    slots.forEach(slot => {
      const c = slot.color;
      const el = document.createElement('div');
      el.className='tt-slot';
      el.style.background=c.bg; el.style.color=c.text;
      el.innerHTML=`<div class="tt-slot-subj">${slot.name.length>12?slot.name.slice(0,11)+'…':slot.name}</div>
        <div class="tt-slot-hrs">${slot.hrs}h</div>`;
      slotsDiv.appendChild(el);
    });

    row.appendChild(dayLabel);
    row.appendChild(slotsDiv);
    grid.appendChild(row);
  });

  // Legend
  const legend = document.createElement('div'); legend.className='tt-legend';
  subjects.forEach(s => {
    const item=document.createElement('div'); item.className='tt-legend-item';
    item.innerHTML=`<div class="tt-legend-dot" style="background:${s.color.fill}"></div><span>${s.name}</span>`;
    legend.appendChild(item);
  });

  container.appendChild(grid);
  container.appendChild(legend);
}

// ── Trend chart ───────────────────────────────────────────────
function renderTrendChart(currentScore, studyHours, avgMark) {
  const canvas=document.getElementById('trendChart'), ctx=canvas.getContext('2d');
  ctx.clearRect(0,0,canvas.width,canvas.height);
  const W=canvas.offsetWidth||420, H=160;
  canvas.width=W*devicePixelRatio; canvas.height=H*devicePixelRatio;
  canvas.style.width=W+'px'; canvas.style.height=H+'px';
  ctx.scale(devicePixelRatio,devicePixelRatio);

  const base=avgMark, gap=currentScore-base;
  const labels=['Now','Wk 2','Wk 4','Wk 8','Exam'];
  const data=[base, base+gap*0.25, base+gap*0.55, base+gap*0.82, currentScore].map(v=>Math.max(0,Math.min(100,Math.round(v))));

  const pL=40,pR=16,pT=16,pB=32,cW=W-pL-pR,cH=H-pT-pB;
  ctx.strokeStyle='rgba(255,255,255,0.06)'; ctx.lineWidth=1;
  [0,25,50,75,100].forEach(v=>{ const y=pT+cH-(v/100)*cH; ctx.beginPath();ctx.moveTo(pL,y);ctx.lineTo(pL+cW,y);ctx.stroke(); });

  const pts=data.map((v,i)=>({x:pL+(i/(data.length-1))*cW, y:pT+cH-(v/100)*cH}));

  const grad=ctx.createLinearGradient(0,pT,0,pT+cH);
  grad.addColorStop(0,'rgba(99,102,241,0.35)'); grad.addColorStop(1,'rgba(99,102,241,0)');
  ctx.beginPath(); ctx.moveTo(pts[0].x,pT+cH);
  pts.forEach(p=>ctx.lineTo(p.x,p.y));
  ctx.lineTo(pts[pts.length-1].x,pT+cH); ctx.closePath(); ctx.fillStyle=grad; ctx.fill();

  ctx.beginPath(); ctx.moveTo(pts[0].x,pts[0].y);
  for(let i=1;i<pts.length;i++){const cx=(pts[i-1].x+pts[i].x)/2; ctx.bezierCurveTo(cx,pts[i-1].y,cx,pts[i].y,pts[i].x,pts[i].y);}
  const lg=ctx.createLinearGradient(pL,0,pL+cW,0); lg.addColorStop(0,'#6366f1'); lg.addColorStop(1,'#a855f7');
  ctx.strokeStyle=lg; ctx.lineWidth=2.5; ctx.lineJoin='round'; ctx.stroke();

  pts.forEach((p,i)=>{ ctx.beginPath();ctx.arc(p.x,p.y,4,0,Math.PI*2); ctx.fillStyle=i===pts.length-1?'#a855f7':'#6366f1'; ctx.fill(); ctx.strokeStyle='#0a0a14';ctx.lineWidth=2;ctx.stroke(); });

  ctx.fillStyle='rgba(148,163,184,0.8)'; ctx.font='10px Inter,sans-serif'; ctx.textAlign='center';
  labels.forEach((l,i)=>ctx.fillText(l,pts[i].x,H-pB+14));
  ctx.textAlign='right';
  [0,50,100].forEach(v=>{ const y=pT+cH-(v/100)*cH; ctx.fillText(v,pL-4,y+4); });
}

// ── Animate number ────────────────────────────────────────────
function animateNumber(el,target,duration){
  const start=performance.now();
  const run=now=>{const t=Math.min((now-start)/duration,1),e=1-Math.pow(1-t,4);el.textContent=Math.round(target*e);if(t<1)requestAnimationFrame(run);};
  requestAnimationFrame(run);
}

// ── Toast ─────────────────────────────────────────────────────
function showToast(msg){
  let t=document.getElementById('toast');
  if(!t){t=document.createElement('div');t.id='toast';t.style.cssText='position:fixed;bottom:28px;left:50%;transform:translateX(-50%) translateY(20px);background:rgba(20,10,40,0.96);border:1px solid rgba(239,68,68,0.4);color:#fca5a5;padding:12px 24px;border-radius:12px;font-size:0.88rem;font-family:Inter,sans-serif;z-index:9999;opacity:0;transition:all 0.3s ease;backdrop-filter:blur(16px);box-shadow:0 8px 30px rgba(0,0,0,0.5);';document.body.appendChild(t);}
  t.textContent=msg;
  requestAnimationFrame(()=>{t.style.opacity='1';t.style.transform='translateX(-50%) translateY(0)';});
  setTimeout(()=>{t.style.opacity='0';t.style.transform='translateX(-50%) translateY(20px)';},3200);
}

// ── Reset ─────────────────────────────────────────────────────
function resetAll(){
  document.getElementById('studyHours').value=4;
  document.getElementById('attendance').value=75;
  document.getElementById('sleepHours').value=7;
  document.getElementById('practicePapers').value=5;
  document.getElementById('extracurricular').value='low';
  document.querySelectorAll('.num-input-wrapper').forEach(w=>w.classList.remove('input-error'));
  document.getElementById('step1Card').style.display='block';
  document.getElementById('step2Card').style.display='none';
  document.getElementById('resultsSection').classList.remove('visible');
  buildSubjectFields(3);
  document.getElementById('subjectCount').value=3;
  setStep(1);
}
