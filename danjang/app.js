// 운영 전 교체할 예시 데이터. store에는 작품별 네이버 스마트스토어 상품 URL을 입력합니다.
const classes = [
  {
    name: "물레 체험",
    tag: "개인 · 가족",
    image: 0,
    time: 60,
    price: 30000,
    desc: "돌아가는 물레 위에서 두 손으로 흙을 끌어올려 작은 그릇을 만듭니다.",
  },
  {
    name: "손으로 빚는 도자기",
    tag: "가족 · 단체",
    image: 1,
    time: 90,
    price: 25000,
    desc: "손끝으로 흙을 누르고 이어 붙여 나만의 모양을 가진 그릇을 빚습니다.",
  },
  {
    name: "도자기 핸드페인팅",
    tag: "개인 · 단체",
    image: 2,
    time: 60,
    price: 20000,
    desc: "초벌한 접시에 도자기용 물감으로 좋아하는 그림과 무늬를 그립니다.",
  },
];
const artists = [
  {
    name: "김자숙",
    image: "김자숙/김자숙.jpg",
    tag: "다기",
    desc: "맑은 백자와 청자의 다기를 중심으로 작업합니다.",
    works: [{ name: "다기 모음", image: "김자숙/김자숙.jpg", store: "" }],
  },
  {
    name: "신효범",
    image: "신효범/신효범.jpg",
    tag: "찻잔",
    desc: "손에 쥐는 감촉을 살린 다양한 찻잔을 만듭니다.",
    works: [{ name: "찻잔 모음", image: "신효범/신효범.jpg", store: "" }],
  },
  {
    name: "장석현",
    image: "장석현/장석현.jpg",
    tag: "생활 도자",
    desc: "찻잔과 소품 등 일상에서 쓰는 도자를 만듭니다.",
    works: [{ name: "생활 도자 모음", image: "장석현/장석현.jpg", store: "" }],
  },
  {
    name: "정해원",
    image: "정해원/정해원.jpg",
    tag: "핸드페인팅",
    desc: "접시와 그릇에 그림과 무늬를 그려 넣습니다.",
    works: [{ name: "페인팅 도자 모음", image: "정해원/정해원.jpg", store: "" }],
  },
  {
    name: "황대순",
    image: "황대순/황대순.jpg",
    tag: "질감 도자",
    desc: "흙의 질감을 살린 그릇과 잔을 만듭니다.",
    works: [{ name: "질감 도자 모음", image: "황대순/황대순.jpg", store: "" }],
  },
];
const slides = [
  [
    0,
    "단장마을 도예체험센터",
    "흙을 빚고,<br><mark>추억</mark>을 담다",
    "밀양 단장마을에서 나만의 도자기를 만들어 보세요.",
    "체험 둘러보기",
    "classes",
  ],
  [
    "김자숙/김자숙.jpg",
    "작가와 작품",
    "작가의 손끝에서<br>태어난 <mark>그릇</mark>",
    "도예가의 작업 이야기와 대표 작품을 만나보세요.",
    "작가 만나기",
    "artists",
  ],
  [
    3,
    "센터 소개",
    "밀양에서 만나는<br><mark>도예</mark> 이야기",
    "흙을 빚고 그림을 그리는 공간을 소개합니다.",
    "센터 둘러보기",
    "center",
  ],
];
const $ = (selector) => document.querySelector(selector);
const main = $("main");
const arrow =
  '<svg class="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>';
const photoSrc = (id) =>
  typeof id === "number" ? `images/${id}.webp` : `images/${id}`;
const photo = (id, alt) =>
  `<img class="photo" src="${photoSrc(id)}" alt="${alt}">`;
const link = (url, label, cls = "btn") =>
  `<a class="${cls}" href="#${url}">${label}${arrow}</a>`;
const money = (value) => value.toLocaleString("ko-KR") + "원";
const facts = (items) =>
  "<dl>" +
  items.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("") +
  "</dl>";
const head = (
  title,
  desc = "",
  url = "home",
  back = "홈",
) => `<div class="head"><div class="wrap">
  <a class="back" href="#${url}">← ${back}</a><h1>${title}</h1>${desc ? "<p>" + desc + "</p>" : ""}</div></div>`;
function cards(type) {
  const list = type === "classes" ? classes : artists;
  return (
    '<div class="grid">' +
    list
      .map(
        (item, i) => `
    <a class="card" href="#${type}/${i}">
      <div class="cover">${photo(item.image, item.tag)}<span class="tag">${item.tag}</span></div>
      <div class="row"><h3>${item.name}${item.works ? " 작가" : ""}</h3>${arrow}</div>
      <p>${item.works ? item.desc : item.time + "분　·　1인 " + money(item.price)}</p>
    </a>`,
      )
      .join("") +
    "</div>"
  );
}
function home() {
  main.innerHTML = `<div class="hero"><div class="wrap"><div class="copy">
    <div id="slide" aria-live="polite"></div>
    <div class="controls"><button aria-label="이전 슬라이드">${arrow}</button>
    <button aria-label="다음 슬라이드">${arrow}</button><b></b><div class="track"><i></i></div><span>03</span></div>
    </div></div>${photo(0, "물레 위에서 도자기를 빚는 두 손")}</div>
    <section class="wrap"><div class="row"><h2>체험 프로그램</h2>${link("classes", "전체 보기", "more")}</div>${cards("classes")}</section>
    <div class="tint"><section class="wrap"><div class="row"><h2>작가와 작품</h2>${link("artists", "전체 보기", "more")}</div>${cards("artists")}</section></div>
    <section class="wrap feature">${photo(3, "도예 체험실")}<div><h2>단장마을 도예체험센터</h2><p>밀양 단장면에서 도예가의 작품을 만나고 직접 흙을 빚어 보세요.</p>${link("center", "센터 소개", "more")}</div></section>`;
  let pos = 0;
  function slide(delta) {
    pos = (pos + delta + slides.length) % slides.length;
    const [id, label, title, text, button, url] = slides[pos];
    $("#slide").innerHTML =
      `<div class="eyebrow">${label}</div><h1>${title}</h1><p>${text}</p>${link(url, button)}`;
    $(".hero img").src = photoSrc(id);
    $(".hero img").alt = [
      "물레 위에서 도자기를 빚는 두 손",
      "작가의 도자기 작품",
      "도예 체험실",
    ][pos];
    $(".controls b").textContent = "0" + (pos + 1);
    $(".track i").style.width = ((pos + 1) * 100) / slides.length + "%";
  }
  slide(0);
  $(".controls button").onclick = () => slide(-1);
  $(".controls button+button").onclick = () => slide(1);
}
function program(c, i) {
  main.innerHTML =
    head(c.name, "", "classes", "체험 안내") +
    `
    <section class="wrap feature">${photo(c.image, c.name)}<div><h2>체험 내용</h2><p>${c.desc}</p>
    ${facts([
      ["참여 대상", c.tag],
      ["소요 시간", c.time + "분"],
      ["체험비", "1인 " + money(c.price)],
      ["작품 수령", "소성 후 수령 일정 별도 안내"],
    ])}
    ${link("book/" + i, "이 체험 예약하기")}</div></section>`;
}
function storeLink(url) {
  if (
    !/^https:\/\/smartstore\.naver\.com\/[\w.-]+\/products\/\d+([?#].*)?$/.test(
      url,
    )
  )
    return "<button disabled>판매 링크 준비 중</button>";
  const a = document.createElement("a");
  Object.assign(a, {
    className: "btn",
    href: url,
    target: "_blank",
    rel: "noopener noreferrer",
    textContent: "네이버 스마트스토어에서 구매 ↗",
  });
  return a.outerHTML;
}
function profile(a) {
  main.innerHTML =
    head(a.name + " 작가", a.tag + " · " + a.desc, "artists", "작가와 작품") +
    `<section class="wrap"><h2>대표 작품</h2><div class="grid">${a.works
      .map(
        (w) => `
    <article><div class="cover">${photo(w.image, w.name)}</div><div class="work"><h3>${w.name}</h3>${storeLink(w.store)}</div></article>`,
      )
      .join("")}</div></section>`;
}
function center() {
  main.innerHTML =
    head("센터 소개") +
    `<section class="wrap feature">${photo(3, "나무 작업대와 도자기 선반이 있는 체험실")}
    <div><h2>단장마을 도예체험센터</h2><p>밀양 단장마을에서 지역 도예가의 작품을 소개하고, 누구나 흙을 만져 볼 수 있는 도예 수업을 운영합니다. 물레로 그릇을 빚거나 초벌 도자기에 그림을 그려 보세요.</p>
    ${facts([
      ["위치", "경상남도 밀양시 단장면"],
      ["방문 안내", "상세 주소와 운영시간은 추후 안내 예정입니다."],
      ["단체 문의", "연락처 등록 예정"],
    ])}
    ${link("classes", "체험 프로그램 보기")}</div></section>`;
}
function booking(index) {
  const date = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Seoul",
  }).format(new Date());
  main.innerHTML =
    head(
      "체험 예약",
      "프로그램과 희망 일정을 선택해 주세요.",
      "classes",
      "체험 안내",
    ) +
    `
    <section class="wrap"><div class="form"><div class="notice">시연용 화면입니다. 예시 정보만 입력해 주세요. 입력 내용은 저장되거나 센터로 전송되지 않습니다.</div>
    <form autocomplete="off"><div class="fields">
      <label class="full">프로그램<select name="course">${classes.map((c, i) => `<option value="${i}" ${i === index ? "selected" : ""}>${c.name} · 1인 ${money(c.price)}</option>`).join("")}</select></label>
      <label>희망 날짜<input type="date" name="day" required min="${date}"></label>
      <label>희망 시간<select name="slot"><option>10:00</option><option>13:00</option><option>15:00</option></select></label>
      <label>예약 유형<select name="group"><option>개인 · 가족</option><option>단체</option></select></label>
      <label>참여 인원<input name="count" type="number" min="1" max="99" value="1" required></label>
      <label>예약자 이름<input name="visitor" maxlength="30" pattern=".*[^ ].*" required placeholder="홍길동"></label>
      <label>휴대전화<input type="tel" name="phone" required pattern="010-?[0-9]{4}-?[0-9]{4}" placeholder="010-0000-0000" title="010으로 시작하는 휴대전화 번호를 입력하세요"></label>
      <label class="full">요청 사항 (선택)<textarea name="note" rows="3" maxlength="300" placeholder="단체명이나 참여 연령 등"></textarea></label>
    </div><div class="row"><strong id="cost" aria-live="polite"></strong><button class="btn">입력 내용 확인</button></div></form>
    <div id="review" hidden><h2 tabindex="-1">예약 내용 확인</h2><dl></dl><div class="row"><button>수정하기</button>${link("home", "시연 종료")}</div></div></div></section>`;
  const form = $("form"),
    review = $("#review");
  const total = () =>
    money(
      classes[form.elements.course.value].price *
        Number(form.elements.count.value),
    );
  form.oninput = () =>
    ($("#cost").textContent = form.elements.count.validity.valid
      ? "예상 금액 " + total()
      : "인원 확인 필요");
  form.oninput();
  form.onsubmit = (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(form));
    const dl = $("#review dl");
    dl.replaceChildren();
    for (const [k, v] of Object.entries({
      체험: classes[f.course].name,
      "희망 일정": f.day + " " + f.slot,
      참여: f.group + " " + f.count + "명",
      예약자: f.visitor,
      휴대전화: f.phone,
      "요청 사항": f.note || "없음",
      "예상 금액": total(),
      "접수 상태": "미접수 (시연용)",
    })) {
      const dt = document.createElement("dt"),
        dd = document.createElement("dd");
      dt.textContent = k;
      dd.textContent = v;
      dl.append(dt, dd);
    }
    form.hidden = true;
    review.hidden = false;
    $("#review h2").focus();
    $(".notice").scrollIntoView();
  };
  $("#review button").onclick = () => {
    review.hidden = true;
    form.hidden = false;
    form.elements.course.focus();
  };
}
function menu(open) {
  $("nav").classList.toggle("open", open);
  $(".toggle").setAttribute("aria-expanded", open);
  $(".toggle").setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
  $(".toggle").textContent = open ? "×" : "☰";
}
$(".toggle").onclick = () => menu(!$("nav").classList.contains("open"));
$("header").addEventListener("click", (e) => {
  if (e.target.closest("a")) menu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && $("nav").classList.contains("open")) {
    menu(false);
    $(".toggle").focus();
  }
});
function render() {
  menu(false);
  const [page, id] = location.hash.slice(1).split("/");
  const i = /^\d+$/.test(id) ? Number(id) : -1;
  document.querySelectorAll("nav a").forEach((a) => {
    if (a.hash === "#" + (page === "book" ? "classes" : page))
      a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  if (page === "classes" && classes[i]) program(classes[i], i);
  else if (page === "artists" && artists[i]) profile(artists[i]);
  else if (page === "classes" || page === "artists") {
    const isClass = page === "classes";
    main.innerHTML =
      head(
        isClass ? "체험 안내" : "작가와 작품",
        isClass
          ? "체험을 선택해 진행 내용과 비용을 확인하세요."
          : "작가를 선택해 작업 이야기와 작품을 만나보세요.",
      ) + `<div class="wrap pad">${cards(page)}</div>`;
  } else if (page === "center") center();
  else if (page === "book") booking(classes[i] ? i : 0);
  else home();
  document.title =
    ($(".hero") ? "" : $("h1").textContent + " | ") + "단장마을 도예체험센터";
  main.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", render);
render();
