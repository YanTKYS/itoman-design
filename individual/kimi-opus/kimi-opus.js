// Kimi K3 の事前提案をもとに Opus が設計・実装した5案（Issue #53）。
// 共通の架空データ（お知らせ3件・相談予約）を使い、各案のスタイルは .ko 以下に閉じる。
(() => {
  const TOPICS = ["暮らしの手続き", "子育ての相談", "資源の分別"];
  const SLOTS = ["午前（9時〜12時）", "午後（13時〜16時）"];
  const SLOT_PARTS = [
    ["午前", "9時〜12時"],
    ["午後", "13時〜16時"],
  ];
  const NOTE = "模擬予約の確認はここまでです。入力内容は送信されません。";
  const GROUP = "Kimi K3（発案）／Opus（設計・実装）";
  const MODEL = "Claude Opus 5.5";

  const esc = (s) => String(s).replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
  const summary = (t, s) => `${t} ／ ${s}`;
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const value = (root, name) => root.querySelector(`input[name="${name}"]:checked`)?.value ?? "";
  const focusChoice = (root, name) =>
    (
      root.querySelector(`input[name="${name}"]:checked`) ??
      root.querySelector(`input[name="${name}"]`)
    )?.focus();
  const day = (date) => date.match(/(\d+)月(\d+)日/).slice(1).map(Number);
  const sentences = (body) => body.split(/(?<=。)/).filter(Boolean);
  const vh = (text) => `<span class="ko-vh">${text}</span>`;
  // 狭い幅でだけ折り返す位置を <wbr> で示す（例: 暮らしの / 手続き）
  const soft = (t) => esc(t).replace(/(の)/, "$1<wbr>");

  const REF = {
    suisan: {
      label: "沖縄県「糸満圏域 総合水産基盤整備事業計画」（PDF）",
      url: "https://www.pref.okinawa.jp/_res/projects/default_project/_page_/001/011/051/itomankeniki.pdf",
    },
    bibi: {
      label: "琉球新報「青空の下、水遊びに歓声 糸満・美々ビーチで海開き」",
      url: "https://ryukyushimpo.jp/news/entry-2926578.html",
    },
    gsi: {
      label: "国土地理院「地理院地図」（糸満市西崎町周辺）",
      url: "https://maps.gsi.go.jp/#14/26.137/127.660/",
    },
    salt2016: {
      label: "琉球新報（2016年）西崎町の製塩メーカーによる県産塩の海外販売",
      url: "https://ryukyushimpo.jp/news/entry-348649.html",
    },
    salt2026: {
      label: "琉球新報（PR TIMES 配信）西崎町の製塩工場に関する企業発表",
      url: "https://ryukyushimpo.jp/prtimes/entry-5009278.html",
    },
    budo5: {
      label: "琉球新報（海ぶどう養殖の実証・市内の養殖業者5社）",
      url: "https://ryukyushimpo.jp/news/entry-1068299.html",
    },
    budoMaesato: {
      label: "琉球新報「海ぶどうの新たな価値を創造」（真栄里の養殖事業者）",
      url: "https://ryukyushimpo.jp/news/region/entry-4097678.html",
    },
    yoza: {
      label: "琉球新報（与座地区のガイドツアー・与座川と水車）",
      url: "https://ryukyushimpo.jp/news/prentry-202165.html",
    },
    bunka: {
      label: "文化庁「文化遺産オンライン」糸満市の文化遺産（喜屋武海岸及び荒崎海岸）",
      url: "https://online.bunka.go.jp/heritages/region/47/47210",
    },
    park: {
      label: "沖縄県「沖縄戦跡国定公園」",
      url: "https://www.pref.okinawa.jp/kurashikankyo/shizenseibutsu/1004705/1004711.html",
    },
  };

  const concepts = [
    {
      id: "ko-horizon",
      name: "美々の水平線",
      en: "Bibi horizon",
      type: "水平線分割型",
      color: "#1f4a63",
      img: "./assets/kimi-opus/horizon.svg",
      kimi: ["美々ビーチの水平線", "美々ビーチいとまん・西崎の夕日", "水平線分割レイアウト、1画面1テーマの夕焼けグラデーション"],
      check:
        "美々ビーチは、県の水産基盤整備計画に糸満漁港周辺の施設「糸満ふれあい公園（美々ビーチ）」として記され、海開きの報道もあります。一方、西崎の夕日を名所とする記述は観光情報サイトの紹介にとどまり、公的資料では確認できませんでした。そこで夕日の名所とは書かず、西に海が開けた西崎の水平線と、昼から日暮れへの時間の移ろいを題材にしました。",
      idea: "Kimi K3 の仮案「美々ビーチの水平線」を、情報を区切る線として設計しました。線より上（空）に知らせる内容、下（海）にする操作を置き、予約が進むほど日が傾いて沈みます。",
      design:
        "水平線は飾りではなく、「上＝何についてか／下＝何をするか」を常に分ける境界です。お知らせは日付と分野を空、件名を線の上、本文を海に置き、3件の線を一本にそろえます。予約は空に問いと進み具合、海に選択肢を置き、相談内容→時間帯→確認と進むごとに太陽が水平線へ近づき、確認で日が沈みます。ページも昼（お知らせ）→夕（予約）→夜（背景）と、一画面一テーマで色が移ります。",
      use: "読む情報と操作する部分をはっきり分けたい案内ページや、残りの手順を直感的に示したい短い申請向け。",
      refs: [REF.suisan, REF.bibi, REF.gsi],
    },
    {
      id: "ko-crystal",
      name: "西崎の結晶",
      en: "Nishizaki crystal",
      type: "格子・密度切替型",
      color: "#2b6c85",
      img: "./assets/kimi-opus/crystal.svg",
      kimi: ["西崎結晶", "西崎製塩所の「いりぬわ塩」", "白基調＆結晶グリッド、洗練ミニマル"],
      check:
        "糸満市西崎町に製塩会社の工場があり、海水から塩を作っていることは報道と企業発表で確認できました。一方、「西崎製塩所」という施設名と「いりぬわ塩」という塩の名称は、公的資料・報道のいずれでも確認できなかったため使いません。特定の商品にも寄せず、塩の結晶が立方体の格子をつくる性質を題材にしました。",
      idea: "Kimi K3 の仮案「西崎結晶」を、西崎町の製塩から塩の結晶の格子として設計しました。すべての要素を正方形の単位にそろえ、「粒の大きさ」で情報の密度を3段階に切り替えます。",
      design:
        "画面に格子を敷き、余白・部品の大きさ・文字の大きさを一つの単位（粒）から決めます。大粒は1件ずつ大きく全文を読み、中粒は正方形の結晶を並べて見比べ、小粒は表のように1行1件で走査します。切り替えはお知らせと予約フォームに同時に効きます。予約は選んだ二つの条件が一つの立方体（結晶）にまとまり、確認後は「溶かして」選び直せます。",
      use: "件数や項目の多い一覧や、利用者・職員が自分の読み方に合わせて表示密度を選びたい業務画面向け。",
      refs: [REF.salt2016, REF.salt2026],
    },
    {
      id: "ko-budo",
      name: "海ぶどうの房",
      en: "Sea grape bunches",
      type: "房・段階開示型",
      color: "#3d8a45",
      img: "./assets/kimi-opus/budo.svg",
      kimi: ["海ぶどう養殖場", "糸満市の海ぶどう基盤整備", "房状クラスタの段階的開示、密度可変リスト"],
      check:
        "県の「糸満圏域 総合水産基盤整備事業計画」は、糸満漁港を拠点とする本島中南部の圏域で、主な養殖水産物をモズク類と海ぶどう（クビレズタ）としています。ただし糸満市だけの計画ではなく、海ぶどうに特化した基盤整備とも書かれていません。市内の海ぶどう養殖は、真栄里の事業者や市内の養殖業者5社を伝える報道で確認しました。題材は「基盤整備」ではなく、海ぶどうの房と粒のつき方としました。",
      idea: "Kimi K3 の仮案「海ぶどう養殖場」を、茎に房がつき、房に粒が実るまとまりとして情報の階層に重ねました。件名（房）から日付や本文（粒）へ段階的に開き、予約では粒を摘んで器に集めます。",
      design:
        "一覧ではまず房（件名）と粒の数だけを見せ、開くと日付・分野・本文の一文ずつが粒として現れます。「すべての房を開く」で一覧の密度を一度に切り替えられます。予約では相談内容と時間帯の茎から一粒ずつ摘むと器に入り、選んだ内容が器で一目で分かります。器の粒は個別に戻せ、確認後も器の中身を保ったまま選び直せます。",
      use: "分野ごとにまとまった案内や、よくある質問のように見出しから必要な分だけ開きたい情報、複数の条件を集めて確認する手続き向け。",
      refs: [REF.suisan, REF.budo5, REF.budoMaesato],
    },
    {
      id: "ko-suisha",
      name: "与座の水車",
      en: "Yoza water wheel",
      type: "放射状選択型",
      color: "#7a4e2d",
      img: "./assets/kimi-opus/suisha.svg",
      kimi: ["かざぐるま回転", "与座集落のかざぐるま遊び（ご当地おもちゃ）", "ラジアル／ピンホイール型メニュー操作"],
      check:
        "与座集落に固有のかざぐるま遊びや玩具は、公的資料・報道のいずれでも確認できませんでした。確認できたのは、与座地区を巡るガイドツアーで、琉球王国時代から流れるとされる与座川と水車を見学したという報道です。回転する放射状の操作という発想は残し、題材をかざぐるまから与座川の水車に改めました。",
      idea: "Kimi K3 の仮案「かざぐるま回転」を、与座川の水車が羽根板を順に水口へ運ぶ動きとして設計しました。内輪で相談内容、外輪で時間帯を選ぶと、選んだ羽根が頂点の水口にそろいます。",
      design:
        "放射状の配置は、少数の選択肢を中心から等距離に並べ、全体を一度に見渡せるのが利点です。選んだ項目は輪ごと回って頂点の水口に移り、内輪と外輪が縦にそろった位置がそのまま予約内容になります。中心の軸を押すと確認です。回転が見づらい人や支援技術の利用者のため、同じ選択肢をふつうの一覧で選ぶ表示に切り替えられ、どちらも矢印キーで操作できます。",
      use: "選択肢が少ない条件の組み合わせ（種別×時間帯など）や、タブレット・受付端末で指先だけで選ぶ画面向け。",
      refs: [REF.yoza],
    },
    {
      id: "ko-arasaki",
      name: "荒崎の先端",
      en: "Arasaki point",
      type: "道のり・終端型",
      color: "#123f5c",
      img: "./assets/kimi-opus/arasaki.svg",
      kimi: ["荒崎の先端", "一番崎・荒崎海岸（県最西端付近）", "海岸線スクラブ＋「ここがおしまい」の終端型ページ"],
      check:
        "荒崎海岸は国の名勝及び天然記念物「喜屋武海岸及び荒崎海岸」の一部で、文化遺産オンラインでは沖縄本島最南端にあたる海岸と説明されています。県の最西端ではないため「本島の南の端」と改め、確認できなかった「一番崎」という地名は使いません。本島南部の海岸一帯は沖縄戦跡国定公園でもあるため、地形と位置だけを手掛かりにし、終点の言葉も「ここが先端です」と落ち着いた表現にしました。",
      idea: "Kimi K3 の仮案「荒崎の先端」を、沖縄本島最南端にあたる海岸線を手続きの道のりに見立てて設計しました。海岸線のつまみで地点を行き来でき、先端に着くと予約の確認で手続きが終わります。",
      design:
        "画面上部の海岸線に現在地と「先端まであと何地点か」を常に示します。つまみ（スライダー）でも、地点のボタンや「次の地点へ」でも進めますが、未回答の地点より先へは進めず、止まった理由を海岸線の下に示します。先端の画面には先へ進むボタンを置かず、「この先に進む手続きはありません」と終わりを明示し、引き返して選び直す操作だけを残しました。",
      use: "完了地点が分かりにくい複数手順の申請や、途中で中断・再開する手続きの進み具合の表示向け。",
      refs: [REF.bunka, REF.park],
    },
  ];

  const indexOf = (c) => concepts.indexOf(c) + 1;
  const credit = (c) =>
    `<p class="ko-credit"><span class="by by-kimi-opus">${GROUP}</span><span>STUDY KO-${String(indexOf(c)).padStart(2, "0")}　／　${c.en.toUpperCase()}　／　${esc(c.type)}</span></p>`;
  const notes = (c) => `<section class="ko-notes" aria-labelledby="ko-notes-h">
  <h2 id="ko-notes-h">意匠の背景</h2>
  <dl>
    <div><dt>Kimi K3 の事前提案</dt><dd>仮案「${esc(c.kimi[0])}」。着想：${esc(c.kimi[1])}。UIの方向性：${esc(c.kimi[2])}。</dd></div>
    <div><dt>地域資料の確認と修正</dt><dd>${esc(c.check)}</dd></div>
    <div><dt>設計思想</dt><dd>${esc(c.design)}</dd></div>
    <div><dt>適した用途</dt><dd>${esc(c.use)}</dd></div>
    <div><dt>出典</dt><dd><ul>${c.refs.map((r) => `<li><a href="${r.url}">${esc(r.label)} ↗</a></li>`).join("")}</ul></dd></div>
  </dl>
  <p class="ko-fine">発案：Kimi K3（事前提案）　／　設計・実装：Opus（${MODEL}）。画面内の行政情報はすべて架空で、予約は送信されません。出典は着想の手掛かりで、糸満市の公式デザインではありません。</p>
</section>`;

  /* ================= 01 美々の水平線 ================= */
  const hzBuild = (c, news) => `
<section class="hz-scene hz-day" aria-labelledby="hz-title">
  <div class="hz-sky"><div class="hz-inner">
    ${credit(c)}
    <h1 id="hz-title">美々の水平線</h1>
    <p class="hz-lead">水平線より上に<b>知らせること</b>、下に<b>すること</b>。<br>西に開けた西崎の海のように、一本の線で情報を区切ります。</p>
    <h2 class="hz-tag"><span>昼</span>地域のお知らせ</h2>
  </div></div>
  <ol class="hz-notices hz-inner">
    ${news
      .map(([date, tag, title, body]) => {
        const [m, d] = day(date);
        return `<li class="hz-notice"><p class="hz-up"><span class="hz-date"><span aria-hidden="true">${m}.${String(d).padStart(2, "0")}</span>${vh(`${m}月${d}日`)}</span><span class="hz-cat">${esc(tag)}</span></p><h3 class="hz-title">${esc(title)}</h3><p class="hz-down">${esc(body)}</p></li>`;
      })
      .join("")}
  </ol>
</section>
<section class="hz-scene hz-book" id="hz-book" data-step="1" aria-labelledby="hz-book-h">
  <div class="hz-sky">
    <span class="hz-sun" aria-hidden="true"></span>
    <div class="hz-inner">
      <h2 class="hz-tag" id="hz-book-h"><span>夕</span>くらしの相談予約</h2>
      <ol class="hz-steps" aria-label="予約の進み具合">
        <li aria-current="step"><span>1</span>相談内容</li><li><span>2</span>時間帯</li><li><span>3</span>確認</li>
      </ol>
      <p class="hz-q" tabindex="-1">相談内容を選んでください</p>
    </div>
  </div>
  <div class="hz-sea"><div class="hz-inner">
    <form class="hz-form" novalidate>
      <fieldset class="hz-set" data-for="1"><legend class="ko-vh">相談内容</legend>
        ${TOPICS.map((t, i) => `<label class="hz-opt"><input type="radio" name="hz-topic" value="${t}"><span class="hz-opt-t">${t}</span><span class="hz-opt-n" aria-hidden="true">0${i + 1}</span></label>`).join("")}
      </fieldset>
      <fieldset class="hz-set" data-for="2" hidden><legend class="ko-vh">希望の時間帯</legend>
        ${SLOT_PARTS.map(([a, b], i) => `<label class="hz-opt"><input type="radio" name="hz-slot" value="${SLOTS[i]}"><span class="hz-opt-t">${a}<small>${b}</small></span><span class="hz-opt-sun is-${i ? "low" : "high"}" aria-hidden="true"></span></label>`).join("")}
      </fieldset>
      <p class="hz-err" role="alert"></p>
      <div class="hz-actions">
        <button type="button" class="hz-back" hidden>← 相談内容に戻る</button>
        <button type="submit" class="hz-next">時間帯を選ぶ →</button>
      </div>
    </form>
    <div class="hz-review" hidden>
      <p>${NOTE}</p>
      <div class="hz-actions">
        <button type="button" class="hz-redo" data-go="2">時間帯だけ選び直す</button>
        <button type="button" class="hz-redo" data-go="1">相談内容から選び直す</button>
      </div>
    </div>
  </div></div>
</section>
<section class="hz-scene hz-night">
  <div class="hz-inner"><p class="hz-tag"><span>夜</span>この案について</p>${notes(c)}</div>
</section>`;

  function hzWire(root) {
    const scene = root.querySelector("#hz-book");
    const form = scene.querySelector("form");
    const sets = [...scene.querySelectorAll(".hz-set")];
    const steps = [...scene.querySelectorAll(".hz-steps li")];
    const q = scene.querySelector(".hz-q");
    const err = scene.querySelector(".hz-err");
    const next = scene.querySelector(".hz-next");
    const back = scene.querySelector(".hz-back");
    const review = scene.querySelector(".hz-review");
    const QUESTIONS = ["相談内容を選んでください", "希望の時間帯を選んでください"];
    const go = (n) => {
      scene.dataset.step = n;
      sets.forEach((s) => (s.hidden = s.dataset.for !== String(n)));
      form.hidden = n === 3;
      review.hidden = n !== 3;
      back.hidden = n !== 2;
      next.textContent = n === 1 ? "時間帯を選ぶ →" : "予約内容を確認する →";
      steps.forEach((li, i) => {
        if (i + 1 === n) li.setAttribute("aria-current", "step");
        else li.removeAttribute("aria-current");
        li.classList.toggle("is-done", i + 1 < n);
      });
      err.textContent = "";
      if (n === 3)
        q.innerHTML = `<small>予約内容の確認</small><strong>${esc(summary(value(root, "hz-topic"), value(root, "hz-slot")))}</strong>`;
      else q.textContent = QUESTIONS[n - 1];
    };
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const n = Number(scene.dataset.step);
      const name = n === 1 ? "hz-topic" : "hz-slot";
      if (!value(root, name)) {
        err.textContent = n === 1 ? "相談内容を選んでください。" : "希望の時間帯を選んでください。";
        focusChoice(root, name);
        return;
      }
      go(n + 1);
      q.focus();
    });
    form.addEventListener("change", () => (err.textContent = ""));
    back.addEventListener("click", () => {
      go(1);
      focusChoice(root, "hz-topic");
    });
    review.querySelectorAll(".hz-redo").forEach((b) =>
      b.addEventListener("click", () => {
        const n = Number(b.dataset.go);
        go(n);
        focusChoice(root, n === 1 ? "hz-topic" : "hz-slot");
      }),
    );
  }

  /* ================= 02 西崎の結晶 ================= */
  const cube = (cls = "") =>
    `<svg class="cr-cube ${cls}" viewBox="-20 -22 40 44" aria-hidden="true"><path class="f-top" d="M0 -20 17.3 -10 0 0 -17.3 -10Z"/><path class="f-left" d="M-17.3 -10 0 0 0 20 -17.3 10Z"/><path class="f-right" d="M17.3 -10 0 0 0 20 17.3 10Z"/><path class="f-edge" d="M0 -20 17.3 -10 17.3 10 0 20 -17.3 10 -17.3 -10Z M0 0V20M0 0-17.3-10M0 0 17.3-10"/></svg>`;
  const GRAINS = [
    ["l", "大粒", "1件ずつ大きく"],
    ["m", "中粒", "正方形で並べる"],
    ["s", "小粒", "1行に1件"],
  ];
  const crBuild = (c, news) => `
<header class="cr-head">
  ${credit(c)}
  <div class="cr-titlerow">${cube("cr-mark")}<h1>西崎の結晶</h1></div>
  <p class="cr-lead">塩の結晶は、小さな立方体が規則正しく積み重なってできています。この画面も一つの正方形の単位（粒）から組み立て、粒の大きさで情報の密度を選べます。</p>
  <div class="cr-grain" role="group" aria-labelledby="cr-grain-l">
    <span id="cr-grain-l" class="cr-grain-l">粒の大きさ<small>表示の密度</small></span>
    ${GRAINS.map(([k, n, s]) => `<button type="button" data-grain="${k}" aria-pressed="${k === "m"}">${n}<small>${s}</small></button>`).join("")}
  </div>
  <dl class="cr-facts">
    <div><dt>お知らせ</dt><dd>${news.length}<small>件</small></dd></div>
    <div><dt>相談内容</dt><dd>${TOPICS.length}<small>種</small></dd></div>
    <div><dt>時間帯</dt><dd>${SLOTS.length}<small>種</small></dd></div>
  </dl>
</header>
<section class="cr-sec" aria-labelledby="cr-news-h">
  <h2 id="cr-news-h"><span class="cr-idx">01</span>地域のお知らせ</h2>
  <ul class="cr-notices">
    ${news
      .map(([date, tag, title, body]) => {
        const [m, d] = day(date);
        return `<li class="cr-notice"><p class="cr-meta"><span class="cr-date"><span aria-hidden="true">${String(m).padStart(2, "0")}.${String(d).padStart(2, "0")}</span>${vh(`${m}月${d}日`)}</span><span class="cr-tag">${esc(tag)}</span></p><h3>${esc(title)}</h3><p class="cr-body">${esc(body)}</p></li>`;
      })
      .join("")}
  </ul>
</section>
<section class="cr-sec" id="cr-book" aria-labelledby="cr-book-h">
  <h2 id="cr-book-h"><span class="cr-idx">02</span>くらしの相談予約</h2>
  <form class="cr-form" novalidate>
    <fieldset class="cr-set"><legend>相談内容</legend><div class="cr-cells" style="--n:3">
      ${TOPICS.map((t, i) => `<label class="cr-cell"><input type="radio" name="cr-topic" value="${t}"><span class="cr-cell-n" aria-hidden="true">${"ABC"[i]}</span><span class="cr-cell-t">${soft(t)}</span></label>`).join("")}
    </div></fieldset>
    <fieldset class="cr-set"><legend>希望の時間帯</legend><div class="cr-cells" style="--n:2">
      ${SLOT_PARTS.map(([a, b], i) => `<label class="cr-cell"><input type="radio" name="cr-slot" value="${SLOTS[i]}"><span class="cr-cell-n" aria-hidden="true">${i + 1}</span><span class="cr-cell-t">${a}<small>${b}</small></span></label>`).join("")}
    </div></fieldset>
    <div class="cr-preview" data-topic="" data-slot="">
      ${cube("cr-live")}
      <p class="cr-preview-t" aria-live="polite">まだ結晶になっていません。相談内容（上面）と時間帯（側面）を選ぶと、一つの結晶にまとまります。</p>
    </div>
    <p class="cr-err" role="alert"></p>
    <button type="submit" class="cr-go">結晶にして確認する</button>
  </form>
  <div class="cr-review" hidden tabindex="-1">
    <h3>予約内容の確認</h3>
    <div class="cr-crystal">${cube("is-full")}<p class="cr-sum"></p></div>
    <p class="cr-note">${NOTE}</p>
    <button type="button" class="cr-melt">溶かして選び直す</button>
  </div>
</section>
${notes(c)}`;

  function crWire(root) {
    const buttons = [...root.querySelectorAll(".cr-grain button")];
    buttons.forEach((b) =>
      b.addEventListener("click", () => {
        root.dataset.grain = b.dataset.grain;
        buttons.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      }),
    );
    const form = root.querySelector(".cr-form");
    const preview = root.querySelector(".cr-preview");
    const text = root.querySelector(".cr-preview-t");
    const err = root.querySelector(".cr-err");
    const review = root.querySelector(".cr-review");
    const update = () => {
      const t = value(root, "cr-topic");
      const s = value(root, "cr-slot");
      preview.dataset.topic = t ? "1" : "";
      preview.dataset.slot = s ? "1" : "";
      text.textContent =
        t && s
          ? `結晶になりました：${summary(t, s)}`
          : t
            ? `上面：${t}。次に希望の時間帯（側面）を選んでください。`
            : s
              ? `側面：${s}。次に相談内容（上面）を選んでください。`
              : "まだ結晶になっていません。相談内容（上面）と時間帯（側面）を選ぶと、一つの結晶にまとまります。";
      err.textContent = "";
    };
    form.addEventListener("change", update);
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const t = value(root, "cr-topic");
      const s = value(root, "cr-slot");
      if (!t || !s) {
        err.textContent = !t ? "相談内容を選んでください。" : "希望の時間帯を選んでください。";
        focusChoice(root, !t ? "cr-topic" : "cr-slot");
        return;
      }
      root.querySelector(".cr-sum").innerHTML = `<span>${esc(t)}</span><span>${esc(s)}</span>`;
      form.hidden = true;
      review.hidden = false;
      review.focus();
    });
    root.querySelector(".cr-melt").addEventListener("click", () => {
      review.hidden = true;
      form.hidden = false;
      focusChoice(root, "cr-topic");
    });
  }

  /* ================= 03 海ぶどうの房 ================= */
  const beads = (n) => `<span class="bd-dots" aria-hidden="true">${"<i></i>".repeat(n)}</span>`;
  const bdBuild = (c, news) => `
<header class="bd-head">
  ${credit(c)}
  <h1>海ぶどうの房</h1>
  <p class="bd-lead">茎に房がつき、房に粒が実る。<br>見出しから順に、必要なところまで開いて読む画面です。</p>
</header>
<section class="bd-sec" aria-labelledby="bd-news-h">
  <div class="bd-sechead"><h2 id="bd-news-h">お知らせの房</h2><button type="button" class="bd-all" aria-pressed="false">すべての房を開く</button></div>
  <div class="bd-vine">
    <svg class="bd-stem" viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 22C90 6 160 36 250 20S420 4 500 20 680 38 760 18 920 8 1000 22"/></svg>
    <ul class="bd-bunches">
      ${news
        .map(([date, tag, title, body], i) => {
          const parts = [
            ["日付", date],
            ["分野", tag],
            ...sentences(body).map((s) => ["", s]),
          ];
          return `<li class="bd-bunch">
        <h3><button type="button" class="bd-open" aria-expanded="false" aria-controls="bd-b${i}">${beads(parts.length)}<span class="bd-bt">${esc(title)}</span><span class="bd-count">粒 ${parts.length}</span></button></h3>
        <ul class="bd-beads" id="bd-b${i}" hidden>${parts.map(([k, v], j) => `<li style="--j:${j}"${k ? ' class="is-meta"' : ""}>${k ? `<b>${k}</b>` : ""}${esc(v)}</li>`).join("")}</ul>
      </li>`;
        })
        .join("")}
    </ul>
  </div>
</section>
<section class="bd-sec" id="bd-book" aria-labelledby="bd-book-h">
  <h2 id="bd-book-h">相談の粒を摘む</h2>
  <p class="bd-sub">相談内容と時間帯の茎から一粒ずつ摘むと、器に入ります。器の中身で予約内容を確かめます。</p>
  <form class="bd-form" novalidate>
    <div class="bd-stalks">
      <fieldset class="bd-stalk"><legend>相談内容の茎</legend>
        ${TOPICS.map((t) => `<label class="bd-grape"><input type="radio" name="bd-topic" value="${t}"><span class="bd-ball" aria-hidden="true"></span><span class="bd-label">${soft(t)}</span></label>`).join("")}
      </fieldset>
      <fieldset class="bd-stalk"><legend>時間帯の茎</legend>
        ${SLOT_PARTS.map(([a, b], i) => `<label class="bd-grape"><input type="radio" name="bd-slot" value="${SLOTS[i]}"><span class="bd-ball" aria-hidden="true"></span><span class="bd-label">${a}<small>${b}</small></span></label>`).join("")}
      </fieldset>
    </div>
    <aside class="bd-tray" aria-labelledby="bd-tray-h">
      <h3 id="bd-tray-h">器<small>摘んだ粒</small></h3>
      <ul class="bd-tray-list">
        <li data-kind="topic"><span class="bd-tray-k">相談内容</span><span class="bd-tray-v">まだ摘んでいません</span><button type="button" class="bd-return" hidden>戻す</button></li>
        <li data-kind="slot"><span class="bd-tray-k">時間帯</span><span class="bd-tray-v">まだ摘んでいません</span><button type="button" class="bd-return" hidden>戻す</button></li>
      </ul>
      <p class="bd-err" role="alert"></p>
      <button type="submit" class="bd-go">器の中身で確認する</button>
      <p class="ko-vh bd-status" aria-live="polite"></p>
    </aside>
  </form>
  <div class="bd-review" hidden tabindex="-1">
    <h3>予約内容の確認</h3>
    <p class="bd-sum"></p>
    <p class="bd-note">${NOTE}</p>
    <button type="button" class="bd-redo">器を戻して選び直す</button>
  </div>
</section>
${notes(c)}`;

  function bdWire(root) {
    const opens = [...root.querySelectorAll(".bd-open")];
    const all = root.querySelector(".bd-all");
    const setOpen = (btn, open) => {
      btn.setAttribute("aria-expanded", String(open));
      root.querySelector("#" + btn.getAttribute("aria-controls")).hidden = !open;
      btn.closest(".bd-bunch").classList.toggle("is-open", open);
    };
    const syncAll = () => {
      const every = opens.every((b) => b.getAttribute("aria-expanded") === "true");
      all.setAttribute("aria-pressed", String(every));
      all.textContent = every ? "すべての房を閉じる" : "すべての房を開く";
    };
    opens.forEach((b) =>
      b.addEventListener("click", () => {
        setOpen(b, b.getAttribute("aria-expanded") !== "true");
        syncAll();
      }),
    );
    all.addEventListener("click", () => {
      const open = all.getAttribute("aria-pressed") !== "true";
      opens.forEach((b) => setOpen(b, open));
      syncAll();
    });

    const form = root.querySelector(".bd-form");
    const err = root.querySelector(".bd-err");
    const status = root.querySelector(".bd-status");
    const review = root.querySelector(".bd-review");
    const rows = {
      topic: root.querySelector('[data-kind="topic"]'),
      slot: root.querySelector('[data-kind="slot"]'),
    };
    const update = (changed) => {
      for (const [kind, li] of Object.entries(rows)) {
        const v = value(root, "bd-" + kind);
        li.classList.toggle("is-filled", !!v);
        li.querySelector(".bd-tray-v").textContent = v || "まだ摘んでいません";
        li.querySelector(".bd-return").hidden = !v;
        li.querySelector(".bd-return").setAttribute("aria-label", `${kind === "topic" ? "相談内容" : "時間帯"}の粒を茎に戻す`);
        if (kind === changed && v) {
          li.classList.remove("is-new");
          void li.offsetWidth;
          li.classList.add("is-new");
          status.textContent = `器に入れました：${v}`;
        }
      }
      err.textContent = "";
    };
    form.addEventListener("change", (e) => update(e.target.name.slice(3)));
    Object.entries(rows).forEach(([kind, li]) =>
      li.querySelector(".bd-return").addEventListener("click", () => {
        const input = root.querySelector(`input[name="bd-${kind}"]:checked`);
        if (input) input.checked = false;
        update();
        status.textContent = `${kind === "topic" ? "相談内容" : "時間帯"}の粒を茎に戻しました`;
        focusChoice(root, "bd-" + kind);
      }),
    );
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const t = value(root, "bd-topic");
      const s = value(root, "bd-slot");
      if (!t || !s) {
        err.textContent = !t ? "相談内容の茎から一粒摘んでください。" : "時間帯の茎から一粒摘んでください。";
        focusChoice(root, !t ? "bd-topic" : "bd-slot");
        return;
      }
      root.querySelector(".bd-sum").textContent = summary(t, s);
      form.hidden = true;
      review.hidden = false;
      review.focus();
    });
    root.querySelector(".bd-redo").addEventListener("click", () => {
      review.hidden = true;
      form.hidden = false;
      focusChoice(root, "bd-topic");
    });
  }

  /* ================= 04 与座の水車 ================= */
  // 内輪（相談内容）は 120° ごと、外輪（時間帯）は 180° ごと。未選択のときは頂点に何も来ない角度から始める。
  const IN_A = [0, 120, 240];
  const OUT_A = [0, 180];
  const swBuild = (c, news) => `
<header class="sw-head">
  ${credit(c)}
  <h1>与座の水車</h1>
  <p class="sw-lead">水車は、羽根板を一枚ずつ頂点の水口へ運びます。<br>選んだ項目が輪ごと回って水口にそろうと、それが予約の内容です。</p>
</header>
<section class="sw-sec" aria-labelledby="sw-news-h">
  <h2 id="sw-news-h">水路の掲示</h2>
  <ol class="sw-boards">
    ${news.map(([date, tag, title, body]) => `<li class="sw-board"><p class="sw-meta"><span>${esc(date)}</span><span>${esc(tag)}</span></p><h3>${esc(title)}</h3><p>${esc(body)}</p></li>`).join("")}
  </ol>
</section>
<section class="sw-sec sw-book" id="sw-book" aria-labelledby="sw-book-h">
  <div class="sw-bookhead">
    <h2 id="sw-book-h">くらしの相談予約</h2>
    <button type="button" class="sw-view" aria-pressed="false">一覧で選ぶ表示に切り替える</button>
  </div>
  <form class="sw-form" novalidate>
    <div class="sw-stage">
      <p class="sw-reading"><span class="sw-spout" aria-hidden="true"></span><span class="sw-read-k">水口</span><output class="sw-out" aria-live="polite">相談内容と時間帯を選んでください</output></p>
      <div class="sw-wheel">
        <svg class="sw-frame" viewBox="-100 -100 200 200" aria-hidden="true">
          <circle class="sw-rim" r="92"/><circle class="sw-rim2" r="60"/>
          <g class="sw-paddles">${Array.from({ length: 12 }, (_, i) => `<g transform="rotate(${i * 30})"><path class="sw-spoke" d="M0 -26V-92"/><rect class="sw-paddle" x="-6" y="-99" width="12" height="16" rx="1.5"/></g>`).join("")}</g>
        </svg>
        <fieldset class="sw-ring sw-inner" style="--r:60deg"><legend class="sw-legend">相談内容<small>内輪</small></legend>
          ${TOPICS.map((t, i) => `<label class="sw-opt" style="--a:${IN_A[i]}deg"><input type="radio" name="sw-topic" value="${t}"><span>${soft(t)}</span></label>`).join("")}
        </fieldset>
        <fieldset class="sw-ring sw-outer" style="--r:90deg"><legend class="sw-legend">希望の時間帯<small>外輪</small></legend>
          ${SLOT_PARTS.map(([a, b], i) => `<label class="sw-opt" style="--a:${OUT_A[i]}deg"><input type="radio" name="sw-slot" value="${SLOTS[i]}"><span>${a}<small>${b}</small></span></label>`).join("")}
        </fieldset>
        <button type="submit" class="sw-hub"><span>確認</span></button>
      </div>
    </div>
    <div class="sw-side">
      <ol class="sw-guide">
        <li data-k="topic"><span>内輪で<b>相談内容</b>を選ぶ</span></li>
        <li data-k="slot"><span>外輪で<b>希望の時間帯</b>を選ぶ</span></li>
        <li><span>中心の軸、または下のボタンで<b>確認</b>する</span></li>
      </ol>
      <p class="sw-tip">矢印キーでも輪を回せます。回転が見づらいときは「一覧で選ぶ表示」に切り替えてください。</p>
      <p class="sw-err" role="alert"></p>
      <button type="submit" class="sw-go">水口にそろった内容で確認する</button>
    </div>
  </form>
  <div class="sw-review" hidden tabindex="-1">
    <p class="sw-review-k">水口にそろった予約内容</p>
    <p class="sw-sum"></p>
    <p class="sw-note">${NOTE}</p>
    <button type="button" class="sw-redo">輪を回して選び直す</button>
  </div>
</section>
${notes(c)}`;

  function swWire(root) {
    const form = root.querySelector(".sw-form");
    const out = root.querySelector(".sw-out");
    const err = root.querySelector(".sw-err");
    const review = root.querySelector(".sw-review");
    const paddles = root.querySelector(".sw-paddles");
    const view = root.querySelector(".sw-view");
    const rings = {
      topic: { el: root.querySelector(".sw-inner"), angles: IN_A, r: 60 },
      slot: { el: root.querySelector(".sw-outer"), angles: OUT_A, r: 90 },
    };
    let spin = 0;
    const turn = (kind) => {
      const ring = rings[kind];
      const inputs = [...ring.el.querySelectorAll("input")];
      const i = inputs.findIndex((x) => x.checked);
      if (i < 0) return;
      // 選んだ羽根が頂点（0°）に来るよう、近い向きに回す
      const target = -ring.angles[i];
      const delta = ((((target - ring.r) % 360) + 540) % 360) - 180;
      ring.r += delta;
      ring.el.style.setProperty("--r", ring.r + "deg");
      spin += 45;
      paddles.style.setProperty("--spin", spin + "deg");
    };
    const update = () => {
      const t = value(root, "sw-topic");
      const s = value(root, "sw-slot");
      out.textContent = t && s ? summary(t, s) : t ? `${t} ／ 時間帯を選んでください` : s ? `相談内容を選んでください ／ ${s}` : "相談内容と時間帯を選んでください";
      root.querySelector('[data-k="topic"]').classList.toggle("is-done", !!t);
      root.querySelector('[data-k="slot"]').classList.toggle("is-done", !!s);
      err.textContent = "";
    };
    form.addEventListener("change", (e) => {
      turn(e.target.name.slice(3));
      update();
    });
    view.addEventListener("click", () => {
      const list = view.getAttribute("aria-pressed") !== "true";
      view.setAttribute("aria-pressed", String(list));
      view.textContent = list ? "水車の表示に戻す" : "一覧で選ぶ表示に切り替える";
      root.classList.toggle("is-list", list);
    });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const t = value(root, "sw-topic");
      const s = value(root, "sw-slot");
      if (!t || !s) {
        err.textContent = !t ? "内輪で相談内容を選んでください。" : "外輪で希望の時間帯を選んでください。";
        focusChoice(root, !t ? "sw-topic" : "sw-slot");
        return;
      }
      root.querySelector(".sw-sum").textContent = summary(t, s);
      form.classList.add("is-locked");
      form.querySelectorAll("fieldset, button").forEach((x) => (x.disabled = true));
      review.hidden = false;
      review.focus();
    });
    root.querySelector(".sw-redo").addEventListener("click", () => {
      review.hidden = true;
      form.classList.remove("is-locked");
      form.querySelectorAll("fieldset, button").forEach((x) => (x.disabled = false));
      focusChoice(root, "sw-topic");
    });
  }

  /* ================= 05 荒崎の先端 ================= */
  const STATIONS = ["お知らせ", "相談内容", "時間帯", "先端（確認）"];
  const asBuild = (c, news) => `
<header class="as-head">
  ${credit(c)}
  <h1>荒崎の先端</h1>
  <p class="as-lead">沖縄本島の南の端にあたる海岸線を、手続きの道のりに見立てました。<br>いまどの地点にいて、先端（完了）まであとどれだけかを、常に海岸線で示します。</p>
</header>
<nav class="as-rail" aria-label="手続きの道のり">
  <div class="as-railin">
    <div class="as-coast">
      <svg viewBox="0 0 1000 60" preserveAspectRatio="none" aria-hidden="true">
        <path class="as-land" d="M0 0H860L905 26 880 32 840 30 790 38 740 33 690 40 630 35 570 42 510 37 450 44 390 39 330 46 270 41 210 48 150 43 90 49 40 45 0 50Z"/>
        <path class="as-edge" d="M0 50 40 45 90 49 150 43 210 48 270 41 330 46 390 39 450 44 510 37 570 42 630 35 690 40 740 33 790 38 840 30 880 32 905 26 860 0"/>
      </svg>
      <input class="as-scrub" type="range" min="0" max="3" step="1" value="0" aria-label="海岸線のつまみ：地点を選ぶ" aria-valuetext="地点1 お知らせ">
    </div>
    <ol class="as-stations">
      ${STATIONS.map((s, i) => `<li><button type="button" class="as-st" data-to="${i}"><span class="as-n">${i + 1}</span><span class="as-l">${s}</span></button></li>`).join("")}
    </ol>
    <p class="as-meter"><span class="as-remain">先端まで あと3地点</span><span class="as-stop" role="status"></span></p>
  </div>
</nav>
<div class="as-stage">
  <section class="as-panel" data-at="0" aria-labelledby="as-h0">
    <p class="as-km">地点 1 ／ 4</p>
    <h2 id="as-h0" tabindex="-1">お知らせ</h2>
    <ol class="as-posts">
      ${news.map(([date, tag, title, body]) => `<li><p class="as-meta"><span>${esc(date)}</span><span>${esc(tag)}</span></p><h3>${esc(title)}</h3><p>${esc(body)}</p></li>`).join("")}
    </ol>
    <div class="as-nav"><button type="button" class="as-next" data-to="1">次の地点へ：相談内容 →</button></div>
  </section>
  <section class="as-panel" data-at="1" aria-labelledby="as-h1" hidden>
    <p class="as-km">地点 2 ／ 4</p>
    <h2 id="as-h1" tabindex="-1">相談内容を選ぶ</h2>
    <fieldset class="as-set"><legend class="ko-vh">相談内容</legend>
      ${TOPICS.map((t) => `<label class="as-opt"><input type="radio" name="as-topic" value="${t}"><span>${t}</span></label>`).join("")}
    </fieldset>
    <p class="as-err" role="alert"></p>
    <div class="as-nav"><button type="button" class="as-prev" data-to="0">← お知らせへ戻る</button><button type="button" class="as-next" data-to="2">次の地点へ：時間帯 →</button></div>
  </section>
  <section class="as-panel" data-at="2" aria-labelledby="as-h2" hidden>
    <p class="as-km">地点 3 ／ 4</p>
    <h2 id="as-h2" tabindex="-1">希望の時間帯を選ぶ</h2>
    <fieldset class="as-set"><legend class="ko-vh">希望の時間帯</legend>
      ${SLOT_PARTS.map(([a, b], i) => `<label class="as-opt"><input type="radio" name="as-slot" value="${SLOTS[i]}"><span>${a}<small>${b}</small></span></label>`).join("")}
    </fieldset>
    <p class="as-err" role="alert"></p>
    <div class="as-nav"><button type="button" class="as-prev" data-to="1">← 相談内容へ戻る</button><button type="button" class="as-next" data-to="3">先端へ：予約内容を確認 →</button></div>
  </section>
  <section class="as-panel as-end" data-at="3" aria-labelledby="as-h3" hidden>
    <p class="as-km">地点 4 ／ 4　先端</p>
    <h2 id="as-h3" tabindex="-1">ここが先端です</h2>
    <dl class="as-sum">
      <div><dt>相談内容</dt><dd data-k="topic"></dd></div>
      <div><dt>希望の時間帯</dt><dd data-k="slot"></dd></div>
    </dl>
    <p class="as-final">この先に進む手続きはありません。${NOTE}</p>
    <div class="as-nav"><button type="button" class="as-prev" data-to="2">← 引き返して時間帯を選び直す</button><button type="button" class="as-prev" data-to="1">← 相談内容から選び直す</button></div>
  </section>
</div>
${notes(c)}`;

  function asWire(root) {
    const scrub = root.querySelector(".as-scrub");
    const stop = root.querySelector(".as-stop");
    const remain = root.querySelector(".as-remain");
    const panels = [...root.querySelectorAll(".as-panel")];
    const stations = [...root.querySelectorAll(".as-st")];
    const rail = root.querySelector(".as-rail");
    const stage = root.querySelector(".as-stage");
    const reach = () => (!value(root, "as-topic") ? 1 : !value(root, "as-slot") ? 2 : 3);
    const WHY = ["", "", "相談内容を選ぶと、次の地点（時間帯）へ進めます。", "時間帯を選ぶと、先端へ進めます。"];
    const sync = () => {
      const max = reach();
      stations.forEach((b, i) => {
        b.classList.toggle("is-locked", i > max);
        b.setAttribute("aria-disabled", String(i > max));
      });
    };
    // 先へ進めない地点を求められたら、到達できる地点で止め、理由を示す
    const go = (want, { focus = true } = {}) => {
      const max = reach();
      const at = Math.min(want, max);
      stop.textContent = want > max ? WHY[max + 1] : "";
      root.dataset.at = at;
      root.style.setProperty("--at", at);
      panels.forEach((p) => (p.hidden = Number(p.dataset.at) !== at));
      stations.forEach((b, i) => {
        if (i === at) b.setAttribute("aria-current", "step");
        else b.removeAttribute("aria-current");
        b.classList.toggle("is-past", i < at);
      });
      scrub.value = at;
      scrub.setAttribute("aria-valuetext", `地点${at + 1} ${STATIONS[at]}`);
      remain.textContent = at === 3 ? "先端に着きました" : `先端まで あと${3 - at}地点`;
      if (at === 3) {
        root.querySelector('[data-k="topic"]').textContent = value(root, "as-topic");
        root.querySelector('[data-k="slot"]').textContent = value(root, "as-slot");
      }
      sync();
      if (focus) root.querySelector(`#as-h${at}`).focus({ preventScroll: true });
      return at;
    };
    scrub.addEventListener("input", () => go(Number(scrub.value), { focus: false }));
    stations.forEach((b) => b.addEventListener("click", () => go(Number(b.dataset.to))));
    root.querySelectorAll(".as-next, .as-prev").forEach((b) =>
      b.addEventListener("click", () => {
        const want = Number(b.dataset.to);
        const at = go(want);
        if (at < want) {
          const panel = panels[at];
          const name = at === 1 ? "as-topic" : "as-slot";
          panel.querySelector(".as-err").textContent = at === 1 ? "相談内容を選んでください。" : "希望の時間帯を選んでください。";
          focusChoice(root, name);
        } else if (b.classList.contains("as-prev") && want > 0) {
          focusChoice(root, want === 1 ? "as-topic" : "as-slot");
        }
        // 長い地点を下まで読んだ後でも、次の地点の見出しが海岸線の下に見えるようにする
        const top = stage.getBoundingClientRect().top;
        const below = rail.getBoundingClientRect().bottom;
        if (top < below)
          window.scrollTo({ top: window.scrollY + top - below - 8, behavior: reduced() ? "auto" : "smooth" });
      }),
    );
    root.addEventListener("change", (e) => {
      if (!e.target.name?.startsWith("as-")) return;
      root.querySelectorAll(".as-err").forEach((p) => (p.textContent = ""));
      stop.textContent = "";
      sync();
    });
    go(0, { focus: false });
  }

  const DESIGNS = {
    "ko-horizon": [hzBuild, hzWire],
    "ko-crystal": [crBuild, crWire],
    "ko-budo": [bdBuild, bdWire],
    "ko-suisha": [swBuild, swWire],
    "ko-arasaki": [asBuild, asWire],
  };

  window.KIMIOPUS = {
    concepts,
    render(c, { main, news, switcher }) {
      const [build, wire] = DESIGNS[c.id];
      document.body.dataset.design = c.id;
      document.title = `${c.name}（Kimi K3 発案・Opus）｜糸満意匠室`;
      const extra = c.id === "ko-crystal" ? ' data-grain="m"' : "";
      main.innerHTML = `${switcher}<div class="ko ${c.id}"${extra}>${build(c, news)}</div>`;
      wire(main.querySelector(".ko"));
    },
  };
})();
