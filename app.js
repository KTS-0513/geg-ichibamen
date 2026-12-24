'use strict';
// 手順書サイトの動き（全ページ共通）。2026-12-19 にページを分けたので、そのページに無い部品は飛ばす。
// 選んだもの・書いたものは sessionStorage に残す（このタブの中だけ。ページを移っても消えず、タブを閉じると消える）。

// ── 当日までに入れるもの ──
// 提出フォーム：form/フォームをつくる.gs を実行すると、実行ログにこの形で出る。url が空のあいだは「チャットのリンクから」と出す
const FORM_GEG = {
  url: 'https://docs.google.com/forms/d/e/1FAIpQLSfFUy9edioRN8s3MYEWuO7dufkuVnNIwN6txeEgrmZyi-Welw/viewform',
  entries: {subject:'1507189448', scene:'857261217', ability:'897436927', basis:'1581174905', aias:'1567528520', slow:'136330889', prompt:'1301206705',
    aim:'356779623', role:'41774001'}   // aim・role は 2026-12-20 に足した設問（addAimRole で出た番号）
};
// 2027-01-08 KAMIKAWA ICT FES の授業編（kif-work.html）だけは、KIF のフォームへ送る（12/24 の一覧と混ざらないように。createKifForm で作った）
const FORM_KIF = {
  url: 'https://docs.google.com/forms/d/e/1FAIpQLSceQByF2IQlkIjY3EDWqZxQMyEhafISQoIdnUmsBXT2mgAWFw/viewform',
  entries: {subject:'1285778603', scene:'1874362683', aim:'2025362652', ability:'1300999439', basis:'1820307098', aias:'1094018891', role:'1009356542', slow:'645917999', prompt:'806091341'}
};
const FORM = (document.body && document.body.dataset.page === 'kif-work') ? FORM_KIF : FORM_GEG;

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
// AI に頼む所（図3 のレベル3の4行：取り組む・練り上げる・まとめる・伝える）。2026-12-20 本人「A＋B＋C を入れて」
const ROLES = [
  {id:'hint', name:'ヒント係', desc:'止まったときに、次の一歩だけ', rule:'AI は、生徒が止まったときに次の一歩のヒントを1つだけ出す。答えは言わない。'},
  {id:'view', name:'別の見方係', desc:'自分の案に、ちがう見方や弱点を', rule:'AI は、生徒の案にちがう見方や弱点を挙げる。直し方は書かない。取り入れるかどうか・どう直すかは生徒が決める。'},
  {id:'tidy', name:'整える係', desc:'自分の記録を表や順に整える。元と照らして使う', rule:'AI は、生徒が書いた記録やメモを表や順に整えるだけ。中身や数値は変えない。生徒が元と照らして確かめる。'},
  {id:'talk', name:'練習相手', desc:'聞き手・相手役になって、やり取りする', rule:'AI は、聞き手や相手役になって質問する。生徒の代わりに答えない。'},
  {id:'other', name:'自分で書く', desc:'4つに合わないとき', rule:'AI は、ここに書いた役だけをする。答えや完成品は出さない。'}   // 2026-12-20 本人「自由記述の可能性も残して」
];
// 生徒の様子（はじめから「ふつう・1人で・5分」を選んでおく）
const READ = [
  {id:'normal', name:'ふつう', rule:'生徒が読める言葉で、短く書く。', reply:'学年に合う言葉'},
  {id:'easy', name:'短く・ひらがな多め', rule:'ひらがなを多くし、1文を短くする。むずかしい言葉は使わない。', reply:'ひらがなで、みじかく'}
];
const PAIR = [
  {id:'solo', name:'1人で', rule:''},
  {id:'pair', name:'ペアで1台', rule:'ペアで1台を使う。2人で話してから送り、最後は2人で決める形にする。'}
];
const MINS = [{id:'5', name:'5分', turns:2}, {id:'10', name:'10分', turns:3}, {id:'15', name:'15分', turns:5}];
// 頼み方に入れる手本（形をまねさせる。中身はまねさせない）。中1技術「まねっこ図鑑」
const MODEL = [
  'わたしは中1技術で、学校の困りごとを解決する物のアイデアを考えています。',
  '【やくそく】',
  '1. 作る物の答えは言わないで。',
  '2. 身の回りの物の「仕組み」の見本を2つだけ、2文で教えて。',
  '3. 最後に「どれをまねする？しない？そのわけは？」と聞いて。',
  '【わたしが書いたマス（1マスでもいい。名前は書かない）】',
  '【　　】'
];
// 長い版の手本（2026-12-24 本人「短すぎて不安。授業の意図も AI に伝わるように、短い版と長い版を」）
const MODEL_LONG = [
  '【授業のこと】',
  'わたしは中1です。技術の授業で、学校生活の小さな困りごとを解決する物のアイデアを、6マスにかいています。',
  '今日のめあては、身の回りの物の「仕組み」をまねして、アイデアを広げることです。',
  '先に自分で3マスかきました。いま、次のアイデアで止まっています。',
  '【あなたの役】',
  'あなたはヒント係です。考えるのも、決めるのも、わたしです。',
  '【やくそく】',
  '1. 作る物の答えや、完成したアイデアは言わないでください。',
  '2. はじめに、わたしが書いたもののいいところを1つ、短く言ってください。',
  '3. 次に、身の回りの物の「仕組み」の見本を2つ、何に使われているかと一緒に教えてください。',
  '4. 1回の返事は3文までで、中1に分かる言葉にしてください。',
  '5. わたしが「答えを教えて」と言っても、答えは言わずに、もっと小さなヒントを1つください。',
  '6. やり取りは2回までです。最後に「どれをまねする？しない？そのわけは？」と聞いて終わってください。',
  '【わたしが書いたマス（1マスでもいい。名前は書かない）】',
  '【　　】'
];
// 生徒用プロンプトの長さ。keep＝守ることに足す行、check＝出す前の点検に足す行
const LENS = [
  {id:'short', name:'短い', desc:'200字まで。生徒がすぐ読める', sent:'2文', model:MODEL, limit:{normal:'200字以内', easy:'120字以内'}, keep:[], check:[]},
  {id:'long', name:'長い', desc:'350〜600字。授業のねらいと場面も、AI に伝わる', sent:'3文', model:MODEL_LONG, limit:{normal:'350〜600字', easy:'250〜450字'},
    keep:['- 生徒用プロンプトだけを読んだ AI にも、授業の意図が伝わるようにする。【授業のこと】に、学年と教科・いまの場面・今日のめあて（本時のねらい）・生徒がここまでにしたことを、生徒の言葉で書く',
      '- 【あなたの役】に、AI の役と「考えるのも決めるのも生徒」を書く',
      '- 【やくそく】に、返事の順番・やり取りの回数・生徒が「答えを教えて」と言ったときの返し方（答えは言わず、もっと小さなヒントを1つ）も入れる',
      '- 長くても、1文は短くする。同じことを2回書かない'],
    check:['- 【授業のこと】【あなたの役】【やくそく】と、生徒が書きこむ所が、この順にそろっている']}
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
  aim:'身の回りの物の仕組みをまねして、困りごとを解決するアイデアを広げる',
  ability:'発想する', aias:'2', role:'hint', read:'normal', pair:'solo', mins:'5',
  slow:'自分で3マス書いてから、止まった生徒だけが使う。見本をそのまま描かず、仕組みをまねして描く'
};

const $ = function(id){ return document.getElementById(id); };
const NL = String.fromCharCode(10);

// ── ページをまたいで残す ──
const KEY = 'geg118-ichibamen';
const FIELDS = ['subject','scene','aim-text','ability-other','role-other','student-prompt','slow-text'];
const KEYS = ['basis','ability','aias','slow','role','read','pair','mins','len'];
let saved = {};
try { saved = JSON.parse(sessionStorage.getItem(KEY) || '{}') || {}; } catch (e) { saved = {}; }
const state = {basis: saved.basis || '', ability: saved.ability || '', aias: saved.aias || '', slow: saved.slow || '',
  role: saved.role || '', read: saved.read || 'normal', pair: saved.pair || 'solo', mins: saved.mins || '5', len: saved.len || 'long'};
const F = saved.f || {};
function save(){
  try { const o = {f:F}; KEYS.forEach(function(k){ o[k] = state[k]; }); sessionStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {}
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
  if (key === 'aias' && $('role-box')) $('role-box').hidden = state.aias === '1';   // AI なしのときは係を選ばない
  if (key === 'aias' && $('len-box')) $('len-box').hidden = state.aias === '1';   // AI なしのときは生徒用プロンプトが無い
  if (key === 'role' && $('role-other-box')) $('role-other-box').hidden = state.role !== 'other';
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
fill('.chips[data-key="role"]', ROLES, function(x){ return chip('role', x.id, x.name, x.desc); });
fill('.chips[data-key="read"]', READ, function(x){ return chip('read', x.id, x.name); });
fill('.chips[data-key="pair"]', PAIR, function(x){ return chip('pair', x.id, x.name); });
fill('.chips[data-key="mins"]', MINS, function(x){ return chip('mins', x.id, x.name); });
fill('.chips[data-key="len"]', LENS, function(x){ return chip('len', x.id, x.name, x.desc); });
KEYS.forEach(mark);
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
function of(list, id){ return list.find(function(x){ return x.id === id; }); }
function v(text, blank){ return text ? text : blank; }
// AI に頼む所。「自分で書く」なら書いた文を名前にする（空なら null）
function roleOf(){
  const r = of(ROLES, state.role); if (!r) return null;
  if (r.id !== 'other') return r;
  const t = val('role-other'); return t ? {id:'other', name:t, desc:'', rule:r.rule} : null;
}
function roleLabel(r){ return r ? r.name + (r.desc ? '（' + r.desc + '）' : '') : ''; }

function buildPrompt(){
  const subject = val('subject'), scene = val('scene'), aim = val('aim-text');
  const ab = abilityText(), a = aiasOf(state.aias), b = basisOf(state.basis), slow = val('slow-text');
  const role = roleOf(), rd = of(READ, state.read) || READ[0], pr = of(PAIR, state.pair) || PAIR[0], mn = of(MINS, state.mins) || MINS[0], ln = of(LENS, state.len) || LENS[1];
  const lv1 = a && a.id === '1';
  const head = [
    'あなたは、授業づくりを手伝うアシスタントです。',
    '次の条件で、授業の1場面を一緒に組み立ててください。',
    '',
    '■ 教科・学年：' + v(subject,'〔未入力〕'),
    '■ 場面：' + v(scene,'〔未入力〕'),
    '■ 本時のねらい（何をさせたいか）：' + v(aim,'〔未入力。場面から仮に決める〕'),
    '■ 育みたい資質・能力：' + v(ab,'〔未選択〕'),
    '■ よりどころ：' + (b ? b.text : '〔未選択〕'),
    '■ AIAS のレベル：' + (a ? a.name + '（' + a.desc + '）' : '〔未選択〕')
  ];
  if (!lv1) head.push('■ AI に頼む所：' + (role ? roleLabel(role) : '〔未選択。この場面に合うものを1つ仮に決める〕'));
  // AI なしのときは、使い方と時間は渡さない（12/20 の通し直しで、高1 の Gemini が「AI を使う時間は5分」に迷った）
  head.push(lv1 ? '■ 生徒の様子：読む力は「' + rd.name + '」' : '■ 生徒の様子：読む力は「' + rd.name + '」／' + pr.name + '／AI を使う時間は' + mn.name, '');
  const last = '質問はしないで、作ってください。足りない条件は仮に決めて進め、最後に「仮に決めたこと：…」と1行で書いてください。';
  if (lv1){
    return head.concat([
      'この場面では、生徒は AI を使いません。',
      '',
      '【出してほしいもの】',
      '1. AI を使わずに、本時のねらいとこの資質・能力に向かう問いを3つ（' + (subject ? subject + 'の' : '') + '生徒が読める言葉で' + (rd.id === 'easy' ? '。' + rd.rule.replace(/。$/, '') : '') + '）',
      '2. なぜこの場面では AI を使わないのかを、生徒に伝える一言',
      '3. 教師が AI を使うなら、授業の準備のどこで使えるか（1行）',
      '',
      last
    ]).join(NL);
  }
  const keep = [
    '【守ること】',
    '- 生徒が使うプロンプトは、AI が答えや完成品を出さない形にする。生徒が選ぶ・比べる・問い返す・自分の言葉で書き直す形にする',
    '- AIAS のレベルをこえる使い方をさせない。' + (a ? a.rule : ''),
    role ? '- AI の役は「' + role.name + '」だけ。' + role.rule : '- AI の役は、選んだ1つだけにする',
    '- ' + (ln.id === 'long' && rd.id === 'normal' ? '生徒が読める言葉で書く。' : rd.rule),
    '- 【　】は、まだねらいに届いていない生徒でも書ける形にする（分かったこと・迷っていること・途中まででよい）。見出しに「名前は書かない」を添える',
    '- 生徒用プロンプトの約束に、AI の返事を「次に考えることを1つ・' + ln.sent + 'まで・' + rd.reply + '」と、生徒が読む言葉で入れる',
    '- 最後の問いは、AI の考えを使うか使わないかと、そのわけを生徒が決める形にする',
    '- 「名前を消して」の約束は生徒用プロンプトに入れない（送ったあとでは遅い）。名前を書かせない手立ては、教師が気をつけることに書く'
  ];
  ln.keep.forEach(function(t){ keep.push(t); });
  if (pr.rule) keep.push('- ' + pr.rule);
  keep.push('- AI とのやり取りは' + mn.turns + '往復まで（AI を使う時間は' + mn.name + '）。最後は生徒が自分で決めて終わる形にする');
  keep.push(slow ? '- じっくり考えるポイントは「' + slow + '」。これが生きる形にする'
                 : '- 授業の流れの中に「じっくり考えるポイント」を1つ提案する（AI を使う前か後に、生徒が自分で考える場面）');
  return head.concat(keep, [
    '',
    '【生徒用プロンプトの手本】（この形と長さをまねる。中身はまねない）',
    '---'
  ], ln.model, [
    '---',
    '',
    '【出してほしいもの】',
    '1. 生徒が AI に貼る「生徒用プロンプト」（そのまま使える形で、枠で囲む）。生徒が書きこむ所は【　】の1か所だけ',
    '2. AI がどう返すかの例（1往復。ここでも答えは言わない）',
    '3. 教師が気をつけること（3行まで。1行目は、生徒のどの発言・記述で本時のねらいに届いたと見取るか。名前を書かせない手立ても入れる）',
    '',
    '【出す前に確かめること】（守れていない所があれば、直してから出す）',
    '- 生徒用プロンプトは' + ln.limit[rd.id]
  ], ln.check, [
    '- 生徒が書きこむ所は【　】の1か所だけで、まだ分かっていない生徒でも書ける',
    '- 返し例でも、答え・完成品・そのまま写せる文を出していない',
    '- 本時のねらいが、生徒の言葉で入っている',
    '- AI の返事の長さ（' + ln.sent + 'まで）と、使うかどうか・そのわけを生徒が決める最後の問いが、生徒用プロンプトに入っている',
    '- AI の役が「' + (role ? role.name : '選んだ係') + '」をこえていない',
    '',
    last
  ]).join(NL);
}
function buildCard(){
  const a = aiasOf(state.aias), b = basisOf(state.basis);
  return [
    '教科・学年：' + val('subject'),
    '場面：' + val('scene'),
    'ねらい：' + val('aim-text'),
    '資質・能力：' + abilityText(),
    'よりどころ：' + (b ? b.name : ''),
    'AIAS：' + (a ? a.name : ''),
    'AI に頼む所：' + (a && a.id === '1' ? '（AI なし）' : roleLabel(roleOf())),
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
  add('aim', val('aim-text'));
  if (a && a.id !== '1'){
    const r = roleOf();
    if (r && r.id === 'other'){ add('role', '__other_option__'); add('role', r.name, '.other_option_response'); }
    else if (r) add('role', r.name);
  }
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
  setText('p-hand', buildHand());
  setText('p-card', buildCard());
  const sp = val('student-prompt');
  setText('p-sp', sp || '（まだ。このまま送って大丈夫です）');
  const cb = document.querySelector('[data-copy="p-sp"]'); if (cb) cb.disabled = !sp;
  if (FORM.url && $('form-link')){
    $('form-link').href = formHref();
    setText('form-note', (sp && !formHref.promptIn)
      ? 'プロンプトが長いので、フォームには自動で入りません。上の「コピー」を押して、フォームの最後の欄に貼ってください。' : (sp ? 'プロンプトも、フォームに入った状態で開きます。' : ''));
  }
  const ab = abilityOf(state.ability);
  setText('ability-hint', ab && ab.ask
    ? (state.aias === '1' ? '' : '使い方の例：' + ab.ai + '。　') + '立ち止まる問い：' + ab.ask : '');
  const miss = [];
  if (!val('subject')) miss.push('教科・学年');
  if (!val('scene')) miss.push('場面');
  if (!val('aim-text')) miss.push('何をさせたいか');
  if (!abilityText()) miss.push('資質・能力');
  if (!state.aias) miss.push('AIAS のレベル');
  if (state.aias !== '1' && !roleOf()) miss.push('AI に頼む所');
  setText('missing', miss.length ? 'まだ入っていないもの：' + miss.join('・') + '（01 に戻って入れられます。このままコピーしても、Gemini が仮に決めて進めます）' : '');
}

// 見本：01 の欄に入れる
if ($('load-example')) $('load-example').addEventListener('click', function(){
  ['basis','ability','aias','role','read','pair','mins'].forEach(function(k){ state[k] = EXAMPLE[k]; }); state.slow = '';
  F.subject = EXAMPLE.subject; F.scene = EXAMPLE.scene; F['aim-text'] = EXAMPLE.aim; F['slow-text'] = EXAMPLE.slow; F['ability-other'] = ''; F['role-other'] = '';
  save();
  if (!$('s1')){ location.href = 'work.html#s1'; return; }
  FIELDS.forEach(function(id){ if ($(id)) $(id).value = F[id] || ''; });
  KEYS.forEach(mark);
  render();
  $('s1').scrollIntoView();
});

// 自分で書く道：〔　〕を埋める頼み方
function buildHand(){
  const ln = of(LENS, state.len) || LENS[1];
  return [
  'あなたは、授業づくりを手伝うアシスタントです。',
  '次の条件で、授業の1場面を一緒に組み立ててください。',
  '',
  '■ 教科・学年：〔例：技術・中1〕',
  '■ 場面：〔どの授業の、どの場面か〕',
  '■ 本時のねらい（何をさせたいか）：〔1行で〕',
  '■ 育みたい資質・能力：〔1つ。発想する／吟味する／言葉にする／ともに決める／ふり返る〕',
  '■ よりどころ：〔現行の学習指導要領／次期を見据える〕',
  '■ AIAS のレベル：〔AIAS 2.1。1 AI なし／2 計画／3 協働／4 AI 前提／5 探究〕',
  '■ AI に頼む所：〔1つ。ヒント係／別の見方係／整える係／練習相手／自分で書く〕',
  '■ 生徒の様子：〔読む力（ふつう／短く・ひらがな多め）・1人かペアか・AI を使う時間〕',
  '',
  '【守ること】',
  '- 生徒が使うプロンプトは、AI が答えや完成品を出さない形にする。生徒が選ぶ・比べる・問い返す・自分の言葉で書き直す形にする',
  '- AIAS のレベルをこえる使い方をさせない',
  '- AI の役は、選んだ係だけにする',
  ln.id === 'long' ? '- 生徒が読める言葉で書く' : '- 生徒が読める言葉で、短く書く',
  '- 【　】は、まだねらいに届いていない生徒でも書ける形にする（分かったこと・迷っていること・途中まででよい）。見出しに「名前は書かない」を添える',
  '- 生徒用プロンプトの約束に、AI の返事を「次に考えることを1つ・' + ln.sent + 'まで・生徒の読む力に合う言葉」と入れる',
  '- 最後の問いは、AI の考えを使うか使わないかと、そのわけを生徒が決める形にする',
  '- 「名前を消して」の約束は生徒用プロンプトに入れない（送ったあとでは遅い）。名前を書かせない手立ては、教師が気をつけることに書く',
  ].concat(ln.keep, [
  '- AI とのやり取りは2往復まで。最後は生徒が自分で決めて終わる形にする',
  '- 授業の流れの中に「じっくり考えるポイント」を1つ置く（AI を使う前か後に、生徒が自分で考える場面）',
  '',
  '【生徒用プロンプトの手本】（この形と長さをまねる。中身はまねない）',
  '---'
], ln.model, [
  '---',
  '',
  '【出してほしいもの】',
  '1. 生徒が AI に貼る「生徒用プロンプト」（そのまま使える形で、枠で囲む）。生徒が書きこむ所は【　】の1か所だけ',
  '2. AI がどう返すかの例（1往復。ここでも答えは言わない）',
  '3. 教師が気をつけること（3行まで。1行目は、生徒のどの発言・記述で本時のねらいに届いたと見取るか。名前を書かせない手立ても入れる）',
  '',
  '【出す前に確かめること】（守れていない所があれば、直してから出す）',
  '- 生徒用プロンプトは' + ln.limit.normal
], ln.check, [
  '- 生徒が書きこむ所は【　】の1か所だけで、まだ分かっていない生徒でも書ける',
  '- 返し例でも、答え・完成品・そのまま写せる文を出していない',
  '- 本時のねらいが、生徒の言葉で入っている',
  '- AI の返事の長さ（' + ln.sent + 'まで）と、使うかどうか・そのわけを生徒が決める最後の問いが、生徒用プロンプトに入っている',
  '- AI の役が、選んだ係をこえていない',
  '',
  '質問はしないで、作ってください。足りない条件は仮に決めて進め、最後に「仮に決めたこと：…」と1行で書いてください。'
]).join(NL);
}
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
