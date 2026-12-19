'use strict';
// 手順書サイトの動き（全ページ共通）。2026-12-19 にページを分けたので、そのページに無い部品は飛ばす。
// 選んだもの・書いたものは sessionStorage に残す（このタブの中だけ。ページを移っても消えず、タブを閉じると消える）。

// ── 当日までに入れるもの ──
// 提出フォーム：form/フォームをつくる.gs を実行すると、実行ログにこの形で出る。url が空のあいだは「チャットのリンクから」と出す
const FORM = {
  url: 'https://docs.google.com/forms/d/e/1FAIpQLSfFUy9edioRN8s3MYEWuO7dufkuVnNIwN6txeEgrmZyi-Welw/viewform',
  entries: {subject:'1507189448', scene:'857261217', ability:'897436927', basis:'1581174905', aias:'1567528520', slow:'136330889', prompt:'1301206705'}
};

// ── 選ぶ材料 ──
const BASIS = [
  {id:'now', name:'現行で組む', desc:'いまの学習指導要領。明日の授業ならこちら', text:'現行の学習指導要領'},
  {id:'next', name:'次期を見据える', desc:'2026年10月の審議まとめ（次の学習指導要領の方向）も入れる', text:'次期学習指導要領の審議まとめ（中央教育審議会 教育課程部会、2026年10月5日）を見据える'}
];
// 育みたい資質・能力（5つ）。次期学習指導要領（審議まとめ）の言葉と対応させ、CCR の4C＋メタ学習・飯山満中の10項目と重なる所をまとめたもの（参考のページ）。
// 名前・説明・使い方の例・問いは、ここを書き換えれば画面と頼み方の両方に効く
const ABILITIES = [
  {name:'発想する',     desc:'新しい考えを思いつき、広げる力',               ai:'まず自分で出す。止まったら、AI にヒントや見本をもらって広げる', ask:'AI を見る前に、自分の考えはいくつ出ましたか？'},
  {name:'吟味する',     desc:'情報や意見を確かめ、根拠で選ぶ力',             ai:'AI の答えを、確かめる材料にする。合っている所と怪しい所を分ける', ask:'何を確かめたら、信じていいですか？'},
  {name:'言葉にする',   desc:'自分の考えを、根拠をつけて自分の言葉にする力', ai:'先に自分で書く。AI には、わかりにくい所を聞き返してもらう', ask:'AI がなくても、自分の言葉で言えますか？'},
  {name:'ともに決める', desc:'ちがう考えと出会い、話し合って決める力',       ai:'AI は3人目の意見役。ペアで話してから聞き、決めるのは2人', ask:'相手の話で、考えはどこが変わりましたか？'},
  {name:'ふり返る',     desc:'自分の学び方を見つめ、次を決める力',           ai:'AI には、答えではなく質問をしてもらう', ask:'最初の自分と、何が変わりましたか？'},
  {name:'自分で書く',   desc:'', ai:'', ask:''}
];
const AIAS = [
  {id:'1', name:'1 AI なし', desc:'この場面では AI を使わない', rule:'生徒は AI を使わない。'},
  {id:'2', name:'2 計画', desc:'取りかかる前に使う。テーマ探し・アイデア出し・構成', rule:'AI は取りかかる前の計画やアイデアの手伝いまで。決めるのも、書き上げるのも生徒。'},
  {id:'3', name:'3 協働', desc:'取り組む途中で使う。下書きへの助言・推敲。AI の案は生徒が確かめて直す', rule:'生徒が先に考えたものに、AI が問い返したり直す点を示したりする。AI の出力を確かめ、直し、取り入れるのは生徒。'},
  {id:'4', name:'4 AI 前提', desc:'AI が関わるのが前提の課題', rule:'AI に何をさせるかを生徒が決め、出てきたものを観点を決めて評価し、選ぶ・直す。'},
  {id:'5', name:'5 探究', desc:'AI を創造的に使い、新しい見方や解決を生み出す', rule:'進め方を生徒と先生で一緒に設計する。使い方と考えた過程を生徒が説明できるようにする。'}
];
const SLOW = [
  'AI の出力を見る前に、自分の予想を書く',
  '自分で3つ考えてから、AI を使う',
  'AI の答えから使わないものを1つ選び、理由を書く',
  'AI を使わずに、ペアで説明し合う'
];
const EXAMPLE = {
  basis:'now', subject:'技術・中1',
  scene:'学校生活の小さな困りごとを解決する物のアイデアを、「固定する・まとめる・引っかける…」の6マスにかく場面',
  ability:'発想する', aias:'2',
  slow:'自分で3マス書いてから、止まった生徒だけが使う。見本をそのまま描かず、仕組みをまねして描く'
};

const $ = function(id){ return document.getElementById(id); };
const NL = String.fromCharCode(10);

// ── ページをまたいで残す ──
const KEY = 'geg118-ichibamen';
const FIELDS = ['subject','scene','ability-other','student-prompt','slow-text'];
let saved = {};
try { saved = JSON.parse(sessionStorage.getItem(KEY) || '{}') || {}; } catch (e) { saved = {}; }
const state = {basis: saved.basis || '', ability: saved.ability || '', aias: saved.aias || '', slow: saved.slow || ''};
const F = saved.f || {};
function save(){
  try { sessionStorage.setItem(KEY, JSON.stringify({basis:state.basis, ability:state.ability, aias:state.aias, slow:state.slow, f:F})); } catch (e) {}
}
// 欄がこのページにあればその文字、無ければ残しておいた文字
function val(id){ const el = $(id); return String(el ? el.value : (F[id] || '')).trim(); }
function setText(id, t){ const el = $(id); if (el) el.textContent = t; }

function chip(key, value, label, small){
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'chip'; b.dataset.key = key; b.dataset.value = value;
  b.setAttribute('aria-pressed','false');
  b.textContent = label;
  if (small){ const s = document.createElement('small'); s.textContent = small; b.appendChild(s); }
  b.addEventListener('click', function(){ pick(key, value); });
  return b;
}
function mark(key){
  document.querySelectorAll('.chip[data-key="'+key+'"]').forEach(function(c){
    c.setAttribute('aria-pressed', String(c.dataset.value === state[key]));
  });
  if (key === 'ability' && $('ability-other-box')) $('ability-other-box').hidden = state.ability !== '自分で書く';
}
function pick(key, value){
  state[key] = (state[key] === value && key === 'slow') ? '' : value;
  mark(key);
  if (key === 'slow' && state.slow){ F['slow-text'] = state.slow; if ($('slow-text')) $('slow-text').value = state.slow; }
  save(); render();
}

// 部品を並べる（そのページにある所だけ）
function fill(sel, list, make){ const box = document.querySelector(sel); if (box) list.forEach(function(x){ box.appendChild(make(x)); }); }
fill('.chips[data-key="basis"]', BASIS, function(x){ return chip('basis', x.id, x.name, x.desc); });
if ($('abilities')){
  const box = document.createElement('div'); box.className = 'chips'; box.setAttribute('role','group'); box.setAttribute('aria-label','育みたい資質・能力');
  ABILITIES.forEach(function(x){ box.appendChild(chip('ability', x.name, x.name, x.desc)); });
  $('abilities').appendChild(box);
}
fill('.chips[data-key="aias"]', AIAS, function(x){ return chip('aias', x.id, x.name, x.desc); });
fill('.chips[data-key="slow"]', SLOW, function(t){ return chip('slow', t, t); });
['basis','ability','aias','slow'].forEach(mark);
FIELDS.forEach(function(id){
  const el = $(id); if (!el) return;
  el.value = F[id] || '';
  el.addEventListener('input', function(){ F[id] = el.value; save(); render(); });
});

function abilityOf(name){ return ABILITIES.find(function(x){ return x.name === name; }); }
function abilityText(){
  if (state.ability === '自分で書く') return val('ability-other');
  const x = abilityOf(state.ability);
  return x ? x.name + '（' + x.desc + '）' : '';
}
function aiasOf(id){ return AIAS.find(function(x){ return x.id === id; }); }
function basisOf(id){ return BASIS.find(function(x){ return x.id === id; }); }
function v(text, blank){ return text ? text : blank; }

function buildPrompt(){
  const subject = val('subject'), scene = val('scene');
  const ab = abilityText(), a = aiasOf(state.aias), b = basisOf(state.basis), slow = val('slow-text');
  const head = [
    'あなたは、授業づくりを手伝うアシスタントです。',
    '次の条件で、授業の1場面を一緒に組み立ててください。',
    '',
    '■ 教科・学年：' + v(subject,'〔未入力〕'),
    '■ 場面：' + v(scene,'〔未入力〕'),
    '■ 育みたい資質・能力：' + v(ab,'〔未選択〕'),
    '■ よりどころ：' + (b ? b.text : '〔未選択〕'),
    '■ AIAS のレベル：' + (a ? a.name + '（' + a.desc + '）' : '〔未選択〕'),
    ''
  ];
  if (a && a.id === '1'){
    return head.concat([
      'この場面では、生徒は AI を使いません。',
      '',
      '【出してほしいもの】',
      '1. AI を使わずに、この資質・能力を深める問いを3つ（' + (subject ? subject + 'の' : '') + '生徒が読める言葉で）',
      '2. なぜこの場面では AI を使わないのかを、生徒に伝える一言',
      '3. 教師が AI を使うなら、授業の準備のどこで使えるか（1行）'
    ]).join(NL);
  }
  return head.concat([
    '【守ること】',
    '- 生徒が使うプロンプトは、AI が答えや完成品を出さない形にする。生徒が選ぶ・比べる・問い返す・自分の言葉で書き直す形にする',
    '- AIAS のレベルをこえる使い方をさせない。' + (a ? a.rule : ''),
    '- 生徒が名前や個人のことを書いたら、消すように返す',
    '- 生徒が読める言葉で、短く',
    slow ? '- じっくり考えるポイントは「' + slow + '」。これが生きる形にする'
         : '- 授業の流れの中に「じっくり考えるポイント」を1つ提案する（AI を使う前か後に、生徒が自分で考える場面）',
    '',
    '【出してほしいもの】',
    '1. 生徒が AI に貼る「生徒用プロンプト」（そのまま使える形で、枠で囲む）',
    '2. AI がどう返すかの例（1往復）',
    '3. 教師が気をつけること（2行まで）',
    '',
    'わからない条件があれば、作る前に1つだけ質問してください。'
  ]).join(NL);
}
function buildCard(){
  const a = aiasOf(state.aias), b = basisOf(state.basis);
  return [
    '教科・学年：' + val('subject'),
    '場面：' + val('scene'),
    '資質・能力：' + abilityText(),
    'よりどころ：' + (b ? b.name : ''),
    'AIAS：' + (a ? a.name : ''),
    '立ち止まる1行：' + val('slow-text')
  ].join(NL);
}
// 選んだものが入った状態でフォームを開く URL。長いプロンプトは URL に入りきらないので、貼ってもらう
function formHref(){
  if (!FORM.url) return '';
  const a = aiasOf(state.aias), b = basisOf(state.basis), q = [];
  const add = function(key, value, suffix){
    if (FORM.entries[key] && value) q.push('entry.' + FORM.entries[key] + (suffix || '') + '=' + encodeURIComponent(value));
  };
  add('subject', val('subject'));
  add('scene', val('scene'));
  if (state.ability === '自分で書く'){
    const t = val('ability-other');
    if (t){ add('ability', '__other_option__'); add('ability', t, '.other_option_response'); }
  } else add('ability', state.ability);
  add('basis', b ? b.name : '');
  add('aias', a ? a.name : '');
  add('slow', val('slow-text'));
  const base = FORM.url + '?usp=pp_url' + (q.length ? '&' + q.join('&') : '');
  // 2026-12-17 本物のフォームで確かめた：URL が 8,049字までは開け、8,229字で開けない（400）。7,000字を線にする
  const sp = val('student-prompt');
  formHref.promptIn = false;
  if (sp && FORM.entries.prompt){
    const withP = base + '&entry.' + FORM.entries.prompt + '=' + encodeURIComponent(sp);
    if (withP.length <= 7000){ formHref.promptIn = true; return withP; }
  }
  return base.length > 7000 ? FORM.url : base;
}
function render(){
  setText('p-build', buildPrompt());
  setText('p-card', buildCard());
  const sp = val('student-prompt');
  setText('p-sp', sp || '（まだ。このまま送って大丈夫です）');
  const cb = document.querySelector('[data-copy="p-sp"]'); if (cb) cb.disabled = !sp;
  if (FORM.url && $('form-link')){
    $('form-link').href = formHref();
    setText('form-note', (sp && !formHref.promptIn)
      ? 'プロンプトが長いので、フォームには入りません。上の「コピー」を押して、フォームの最後の欄に貼ってください。' : '');
  }
  const ab = abilityOf(state.ability);
  setText('ability-hint', ab && ab.ask
    ? (state.aias === '1' ? '' : '使い方の例：' + ab.ai + '。　') + '立ち止まる問い：' + ab.ask : '');
  const miss = [];
  if (!val('subject')) miss.push('教科・学年');
  if (!val('scene')) miss.push('場面');
  if (!abilityText()) miss.push('資質・能力');
  if (!state.aias) miss.push('AIAS のレベル');
  setText('missing', miss.length ? 'まだ入っていないもの：' + miss.join('・') + '（01 に戻って入れられます。このままコピーしても、Gemini が聞き返してくれます）' : '');
}

// 見本：01 の欄に入れる
if ($('load-example')) $('load-example').addEventListener('click', function(){
  state.basis = EXAMPLE.basis; state.ability = EXAMPLE.ability; state.aias = EXAMPLE.aias; state.slow = '';
  F.subject = EXAMPLE.subject; F.scene = EXAMPLE.scene; F['slow-text'] = EXAMPLE.slow; F['ability-other'] = '';
  save();
  if (!$('s1')){ location.href = 'work.html#s1'; return; }
  FIELDS.forEach(function(id){ if ($(id)) $(id).value = F[id] || ''; });
  ['basis','ability','aias','slow'].forEach(mark);
  render();
  $('s1').scrollIntoView();
});

// 自分で書く道：〔　〕を埋める頼み方
setText('p-hand', [
  'あなたは、授業づくりを手伝うアシスタントです。',
  '次の条件で、授業の1場面を一緒に組み立ててください。',
  '',
  '■ 教科・学年：〔例：技術・中1〕',
  '■ 場面：〔どの授業の、どの場面か〕',
  '■ 育みたい資質・能力：〔1つ。発想する／吟味する／言葉にする／ともに決める／ふり返る〕',
  '■ よりどころ：〔現行の学習指導要領／次期を見据える〕',
  '■ AIAS のレベル：〔AIAS 2.1。1 AI なし／2 計画／3 協働／4 AI 前提／5 探究〕',
  '',
  '【守ること】',
  '- 生徒が使うプロンプトは、AI が答えや完成品を出さない形にする。生徒が選ぶ・比べる・問い返す・自分の言葉で書き直す形にする',
  '- AIAS のレベルをこえる使い方をさせない',
  '- 生徒が名前や個人のことを書いたら、消すように返す',
  '- 生徒が読める言葉で、短く',
  '- 授業の流れの中に「じっくり考えるポイント」を1つ置く（AI を使う前か後に、生徒が自分で考える場面）',
  '',
  '【出してほしいもの】',
  '1. 生徒が AI に貼る「生徒用プロンプト」（そのまま使える形で、枠で囲む）',
  '2. AI がどう返すかの例（1往復）',
  '3. 教師が気をつけること（2行まで）',
  '',
  'わからない条件があれば、作る前に1つだけ質問してください。'
].join(NL));
// フォームのリンク
if (FORM.url){
  document.querySelectorAll('.form-base').forEach(function(x){ x.href = FORM.url; x.target = '_blank'; x.rel = 'noopener'; });
} else if ($('form-link')){
  $('form-link').hidden = true;
  setText('form-note', 'フォームのリンクは、当日 Meet のチャットに貼ります。');
}

// コピー。使えないときは文を選んだ状態にして、端末のコピー操作を案内する。
function selectText(el){ const r = document.createRange(); r.selectNodeContents(el); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
document.querySelectorAll('[data-copy]').forEach(function(b){
  b.addEventListener('click', async function(){
    const pre = $(b.dataset.copy), status = pre.closest('.prompt').nextElementSibling;
    const toForm = b.dataset.copy === 'p-sp';
    let timer;
    try {
      if (!navigator.clipboard || !navigator.clipboard.writeText) throw new Error('手動');
      await Promise.race([navigator.clipboard.writeText(pre.textContent), new Promise(function(_, rej){ timer = setTimeout(function(){ rej(new Error('時間切れ')); }, 3000); })]);
      status.textContent = toForm ? 'コピーしました。フォームの最後の欄に貼ってください。' : 'コピーしました。Gemini に貼り付けてください。';
    } catch (e) {
      selectText(pre);
      status.textContent = '自動でコピーできません。文を選んだので、長押し（パソコンは Ctrl+C）でコピーしてください。';
    } finally { clearTimeout(timer); }
  });
});

render();

// 「戻る」で前のページに戻ったとき、古い表示のままにしない
window.addEventListener('pageshow', function(e){ if (e.persisted) location.reload(); });

// ── 今日の図：押すと大きく見る（右クリック・長押しの保存は止める。PDF は置かない）──
(function(){
  var v = document.getElementById('viewer'); if (!v) return;
  var vi = document.getElementById('viewer-img'), vt = document.getElementById('viewer-title');
  document.querySelectorAll('.figs button').forEach(function(b){ b.addEventListener('click', function(){
    vi.src = b.dataset.fig; vi.alt = b.dataset.title; vt.textContent = b.dataset.title;
    if (v.showModal){ v.showModal(); } else { v.setAttribute('open',''); }
  }); });
  document.getElementById('viewer-close').addEventListener('click', function(){ v.close ? v.close() : v.removeAttribute('open'); });
  v.addEventListener('click', function(e){ if (e.target === v){ v.close(); } });
  document.addEventListener('contextmenu', function(e){ if (e.target.classList && e.target.classList.contains('nosave')){ e.preventDefault(); } });
})();
