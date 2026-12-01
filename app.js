/* ============ NAV & VIEW ============ */
const nav = [...document.querySelectorAll('#nav button')];
const views = [...document.querySelectorAll('.view')];

function go(id){
  views.forEach(x => x.classList.toggle('active', x.id === id));
  nav.forEach(x => x.classList.toggle('active', x.dataset.v === id));
  if(id === 'workflow' && !document.getElementById('wf').dataset.init) wrender();
  if(id === 'debug'    && !document.getElementById('dq').dataset.init) dr();
  if(id === 'exam'     && !document.getElementById('fq').dataset.init) fr();
  scrollTo({top:0, behavior:'smooth'});
}
nav.forEach(x => x.onclick = () => go(x.dataset.v));

/* ============ PROGRESS / XP / TIMER ============ */
let done = new Set();
let xp = 0;
let startTime = Date.now();

function loadProgress(){
  try{
    const raw = localStorage.getItem('uea_progress');
    if(raw){
      const p = JSON.parse(raw);
      done = new Set(p.done || []);
      xp = p.xp || 0;
      if(p.startTime) startTime = p.startTime;
    }
  }catch(e){}
}
function saveProgress(){
  try{
    localStorage.setItem('uea_progress', JSON.stringify({done:[...done], xp, startTime}));
  }catch(e){}
}
function updateProgressUI(){
  document.getElementById('xp').textContent = Math.round(xp) + '/100';
  document.getElementById('xpbar').style.width = xp + '%';
  document.getElementById('progress').style.width = (done.size/6*100) + '%';
  document.getElementById('progtext').textContent = done.size + '/6 operations complete';
  const badge = document.getElementById('mainBadge');
  if(done.size === 6){
    badge.classList.remove('locked');
    badge.innerHTML = '✦&nbsp;<div><b>EDITOR EXPLORER UNLOCKED!</b><div class="small">Mission 01 certification</div></div>';
  } else {
    badge.classList.add('locked');
    badge.innerHTML = '⌘&nbsp;<div><b>EDITOR EXPLORER</b><div class="small muted">Certification pending</div></div>';
  }
}
function complete(k){
  if(done.has(k)) return;
  done.add(k);
  xp = Math.min(100, xp + 100/6);
  updateProgressUI();
  saveProgress();
  if(done.size === 6) celebrate();
}
function resetProgress(){
  if(!confirm('Reset all progress? This cannot be undone.')) return;
  done = new Set();
  xp = 0;
  startTime = Date.now();
  localStorage.removeItem('uea_progress');
  updateProgressUI();
  ['wf','dq','fq'].forEach(id => delete document.getElementById(id).dataset.init);
  document.getElementById('wf').innerHTML = '';
  document.getElementById('dq').innerHTML = '';
  document.getElementById('fq').innerHTML = '';
  objs = []; sel = -1; draw();
  pi = 0; pr();
  visitedPanes = 0;
  document.querySelectorAll('#scout .pane').forEach(p => p.classList.remove('seen'));
  document.getElementById('rtitle').textContent = 'Investigation log';
  document.getElementById('rdesc').textContent = 'Click a workspace region to reveal its purpose.';
  document.getElementById('scoutCount').textContent = '0 / 5 regions visited';
  document.getElementById('scoutBtn').disabled = true;
  document.getElementById('observation').value = '';
  document.getElementById('saved').textContent = '';
  go('home');
}

function tickTimer(){
  const s = Math.floor((Date.now() - startTime)/1000);
  const m = String(Math.floor(s/60)).padStart(2,'0');
  const ss = String(s%60).padStart(2,'0');
  document.getElementById('timer').textContent = m+':'+ss;
}
setInterval(tickTimer, 1000);

function celebrate(){
  const colors = ['#5de2d0','#aa8afa','#ffbd69','#5fb4e9','#ff8fa3'];
  for(let i=0; i<80; i++){
    const c = document.createElement('div');
    c.className = 'confetti';
    c.style.left = Math.random()*100 + 'vw';
    c.style.top = '-10px';
    c.style.background = colors[i%colors.length];
    c.style.animationDelay = (Math.random()*0.6)+'s';
    c.style.animationDuration = (2 + Math.random()*1.5)+'s';
    document.body.appendChild(c);
    setTimeout(()=>c.remove(), 4500);
  }
}

/* ============ OPERATION 01 — SCOUT ============ */
let visitedPanes = 0;
const TOTAL_PANES = 5;
function reveal(el, t, d){
  if(!el.classList.contains('seen')){
    el.classList.add('seen');
    visitedPanes++;
    document.getElementById('scoutCount').textContent = visitedPanes + ' / ' + TOTAL_PANES + ' regions visited';
    if(visitedPanes >= TOTAL_PANES) document.getElementById('scoutBtn').disabled = false;
  }
  document.getElementById('rtitle').textContent = t;
  document.getElementById('rdesc').textContent = d;
}

/* ============ OPERATION 02 — WORKFLOW ============ */
const wdata = [
  ['You want to see and organize all objects in the current scene.',['Hierarchy','Project','Console','Game View'],0,'Hierarchy lists the GameObjects in the loaded scene.'],
  ['You need to locate files from an imported asset.',['Inspector','Project','Scene View','Game View'],1,'Project displays folders and files in your project, including imported assets.'],
  ['You want to move a selected object around the editable workspace.',['Console','Game View','Scene View','Project'],2,'Scene View is the editable design workspace.'],
  ['You need to inspect components and Transform values on a selected object.',['Inspector','Hierarchy','Game View','Project'],0,'Inspector shows properties and components of the selected object or asset.'],
  ['You want a preview through the game camera.',['Scene View','Project','Game View','Inspector'],2,'Game View previews the game camera output.']
];
let wi = 0, ws = 0;
function wrender(){
  const d = wdata[wi];
  const wf = document.getElementById('wf');
  wf.dataset.init = '1';
  wf.innerHTML = `<div class="box">
    <div class="small">TASK ${wi+1}/${wdata.length} · ${ws} correct so far</div>
    <h3>${d[0]}</h3>
    <div class="answers">${d[1].map((a,i)=>`<button class="answer" onclick="wanswer(${i})">${a}</button>`).join('')}</div>
    <div class="feedback" id="wfb"></div>
    <button class="secondary hide" id="wn" onclick="wnext()">Next task →</button>
  </div>`;
}
function wanswer(i){
  const d = wdata[wi], f = document.getElementById('wfb');
  const correct = i === d[2];
  f.className = 'feedback show ' + (correct?'good':'bad');
  f.textContent = (correct?'Correct! ':'Not quite. ') + d[3];
  if(correct) ws++;
  document.querySelectorAll('#wf .answer').forEach(b => b.disabled = true);
  document.getElementById('wn').classList.remove('hide');
}
function wnext(){
  if(++wi < wdata.length) wrender();
  else document.getElementById('wf').innerHTML = `<div class="box">
    <h3>Operation complete</h3>
    <p>${ws}/${wdata.length} correct first try.</p>
    <button class="primary" onclick="wi=0;ws=0;wrender()">Replay</button>
    <button class="secondary" onclick="complete('workflow')">Claim XP</button>
  </div>`;
}

/* ============ OPERATION 03 — LAB ============ */
let objs = [];
let sel = -1;
function addShape(){
  const types = ['Square','Circle','Triangle'];
  const typ = types[objs.length % 3];
  objs.push({name: typ + ' ' + (objs.length+1), type: typ, scale: 1, rot: 0});
  sel = objs.length - 1;
  draw();
}
function select(i){ sel = i; draw(); }
function deleteShape(i){
  if(sel === i) sel = -1;
  else if(sel > i) sel--;
  objs.splice(i,1);
  draw();
}
function change(k, v){
  if(sel < 0) return;
  objs[sel][k] = Number(v);
  draw();
}
function draw(){
  const tree = document.getElementById('tree');
  tree.innerHTML = objs.length
    ? objs.map((o,i)=>`
      <div class="treeitem ${sel===i?'sel':''}" onclick="select(${i})">
        <span>▸ ${o.name}</span>
        <button class="del" title="Delete" onclick="event.stopPropagation();deleteShape(${i})">🗑</button>
      </div>`).join('')
    : '<div class="muted small">No shapes yet.</div>';

  const sc = document.getElementById('sc');
  sc.innerHTML = objs.map((o,i)=>{
    const cols = 3;
    const col = i % cols, row = Math.floor(i / cols);
    const left = 12 + col * 28;
    const top  = 12 + row * 30;
    return `<div class="shape ${o.type.toLowerCase()} ${sel===i?'selected':''}"
              style="left:${left}%;top:${top}%;transform:scale(${o.scale}) rotate(${o.rot}deg)"
              onclick="select(${i})"></div>`;
  }).join('');

  const ins = document.getElementById('ins');
  if(sel < 0){ ins.innerHTML = 'Select a shape'; return; }
  const o = objs[sel];
  ins.innerHTML = `
    <b>${o.name}</b>
    <label>Scale <input type="number" min=".3" max="2.5" step=".1" value="${o.scale}" onchange="change('scale',this.value)"></label>
    <label>Rotation <input type="number" min="0" max="360" step="15" value="${o.rot}" onchange="change('rot',this.value)"></label>
    <label>Object type <span>${o.type}</span></label>`;
}
function saveLab(){
  const obs = document.getElementById('observation').value.trim();
  const msg = document.getElementById('saved');
  if(!obs){ msg.textContent = 'Please write an observation first.'; return; }
  if(objs.length < 3){ msg.textContent = 'Add at least 3 shapes first.'; return; }
  msg.textContent = 'Observation saved for this session.';
  complete('lab');
}

/* ============ OPERATION 04 — ASSET IMPORT ============ */
const psteps = [
  ['Open Package Manager','Open Window → Package Manager. This is where you manage packages and assets.','<button class="pkgbtn">Window</button><button class="pkgbtn">Package Manager</button>'],
  ['Select My Assets','Switch the Package Manager collection to My Assets.','<button class="pkgbtn">Unity Registry</button><button class="pkgbtn">My Assets</button><button class="pkgbtn">In Project</button>'],
  ['Search for Unity Playground','Search for Unity Playground and review its details.','<div class="box">⌕ <b>Unity Playground</b><p class="muted small">Asset search result</p></div>'],
  ['Download if necessary','If the asset is not available locally, download it first.','<button class="pkgbtn">Download</button><button class="pkgbtn">Downloaded ✓</button>'],
  ['Import & review','Click Import and review the contents. Select relevant items if the UI supports it.','<button class="pkgbtn">Import</button><button class="pkgbtn">Review contents</button><button class="pkgbtn">Project window</button>']
];
let pi = 0;
function pr(){
  const s = psteps[pi];
  document.getElementById('pkg').innerHTML = `<h3>${pi+1}/5 · ${s[0]}</h3><p>${s[1]}</p>${s[2]}`;
  document.getElementById('stepbar').innerHTML = psteps.map((x,i)=>`<i class="${i<=pi?'on':''}"></i>`).join('');
  document.getElementById('back').disabled = pi === 0;
  document.getElementById('next').textContent = pi === 4 ? 'Finish ✓' : 'Proceed →';
}
function pkgNext(){
  if(pi < 4){ pi++; pr(); }
  else {
    document.getElementById('pkg').innerHTML = '<h3>Import workflow complete!</h3><p>Remember: imported files live in Project. They do not automatically appear as objects in Hierarchy.</p>';
    document.getElementById('next').disabled = true;
    complete('asset');
  }
}
function pkgBack(){ if(pi > 0){ pi--; pr(); } }

/* ============ OPERATION 05 — DEBUG ============ */
const dd = [
  ['An asset is imported, but it is not in Hierarchy.',['Download it again','Look in Project window','Open Game View','Delete scene'],1,'Imported files are visible in Project. They are not automatically placed into the scene.'],
  ['Inspector is not changing with selection.',['Check if Inspector is locked','Restart immediately','Delete selected object','Switch to Game View'],0,'A locked Inspector may retain the previous selection.'],
  ['Red error messages appear after importing.',['Ignore all errors','Investigate Console','Import repeatedly','Change camera'],1,'Console provides error messages to investigate.'],
  ['Import list includes items you may not need.',['Import blindly','Review and select content where possible','Close Unity','Put folders in Hierarchy'],1,'Review the import contents and select what you need if supported.']
];
let di = 0, ds = 0;
function dr(){
  const d = dd[di];
  const dq = document.getElementById('dq');
  dq.dataset.init = '1';
  dq.innerHTML = `<div class="box">
    <div class="small">CASE ${di+1}/${dd.length} · ${ds} correct so far</div>
    <h3>${d[0]}</h3>
    <div class="answers">${d[1].map((a,i)=>`<button class="answer" onclick="da(${i})">${a}</button>`).join('')}</div>
    <div class="feedback" id="df"></div>
    <button class="secondary hide" id="dn" onclick="dnext()">Next case →</button>
  </div>`;
}
function da(i){
  const d = dd[di], f = document.getElementById('df');
  const correct = i === d[2];
  f.className = 'feedback show ' + (correct?'good':'bad');
  f.textContent = (correct?'Correct. ':'Review. ') + d[3];
  if(correct) ds++;
  document.querySelectorAll('#dq .answer').forEach(b => b.disabled = true);
  document.getElementById('dn').classList.remove('hide');
}
function dnext(){
  if(++di < dd.length) dr();
  else document.getElementById('dq').innerHTML = `<div class="box">
    <h3>Cases closed</h3>
    <p>${ds}/${dd.length} correct on first try.</p>
    <button class="primary" onclick="di=0;ds=0;dr()">Replay cases</button>
    <button class="secondary" onclick="complete('debug')">Complete operation</button>
  </div>`;
}

/* ============ OPERATION 06 — EXAM ============ */
const fd = [
  ['Which window lists scene GameObjects?',['Project','Hierarchy','Console','Inspector'],1,'Hierarchy lists scene objects.'],
  ['Which is the editable design workspace?',['Game View','Inspector','Scene View','Console'],2,'Scene View is where you edit and arrange the scene.'],
  ['Where do imported folders/files appear?',['Hierarchy','Project','Game View','Console'],1,'Project window displays project files and imported assets.'],
  ['What does Inspector do?',['Camera preview','Lists files','Shows/edit selected object properties','Shows errors'],2,'Inspector displays properties/components of selected objects or assets.'],
  ['What does importing asset content do?',['Automatically places all objects','Adds content to the project','Deletes asset','Updates camera'],1,'Import adds asset content to your project, but does not necessarily place objects in the scene.']
];
let fi = 0, score = 0;
function fr(){
  const d = fd[fi];
  const fq = document.getElementById('fq');
  fq.dataset.init = '1';
  fq.innerHTML = `<div class="box">
    <div class="small">QUESTION ${fi+1}/5 · ${score} correct so far</div>
    <h3>${d[0]}</h3>
    <div class="answers">${d[1].map((a,i)=>`<button class="answer" onclick="fa(${i})">${a}</button>`).join('')}</div>
    <div class="feedback" id="ff"></div>
    <button class="secondary hide" id="fn" onclick="fnext()">Continue →</button>
  </div>`;
}
function fa(i){
  const d = fd[fi], f = document.getElementById('ff');
  const correct = i === d[2];
  f.className = 'feedback show ' + (correct?'good':'bad');
  f.textContent = (correct?'Correct! ':'Review. ') + d[3];
  if(correct) score++;
  document.querySelectorAll('#fq .answer').forEach(b => b.disabled = true);
  document.getElementById('fn').classList.remove('hide');
}
function fnext(){
  if(++fi < fd.length) fr();
  else {
    const pass = score >= 4;
    document.getElementById('fq').innerHTML = `<div class="box">
      <h3>${pass?'Certification unlocked!':'Evaluation complete'}</h3>
      <p>Score: ${score}/5 · ${pass?'Passed!':'Pass mark is 4/5. Review and retry.'}</p>
      ${pass?'<div class="badge">✦&nbsp;<b>EDITOR EXPLORER</b></div>':''}
      <p>
        <button class="primary" onclick="fi=0;score=0;fr()">Retake</button>
        ${pass?'<button class="secondary" onclick="complete(\'exam\')">Claim XP</button>':''}
      </p>
    </div>`;
  }
}

/* ============ INITIAL LOAD ============ */
loadProgress();
updateProgressUI();
draw();
pr();
tickTimer();