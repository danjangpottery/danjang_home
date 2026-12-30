"use strict";
// 첫 화면은 GitHub Pages에서 내려받은 자료로 그립니다. 서버 응답을 기다리지 않습니다.
const API = "https://danjang-api.danjangpottery.workers.dev";
const CACHE_KEY = "danjang_home:content:v1";
const fallback = {
  classes: [
    {
      id: "c0",
      name: "물레 체험",
      tag: "개인 · 가족",
      desc: "돌아가는 물레 위에서 두 손으로 흙을 끌어올려 작은 그릇을 만듭니다.",
      price: 30000,
      time: 60,
      image: 0,
    },
    {
      id: "c1",
      name: "손으로 빚는 도자기",
      tag: "가족 · 단체",
      desc: "손끝으로 흙을 누르고 이어 붙여 나만의 모양을 가진 그릇을 빚습니다.",
      price: 25000,
      time: 90,
      image: 1,
    },
    {
      id: "c2",
      name: "도자기 핸드페인팅",
      tag: "개인 · 단체",
      desc: "초벌한 접시에 도자기용 물감으로 좋아하는 그림과 무늬를 그립니다.",
      price: 20000,
      time: 60,
      image: 2,
    },
  ],
  artists: [
    {
      name: "김자숙",
      tag: "다기",
      desc: "맑은 백자와 청자의 다기를 중심으로 작업합니다.",
      image: "김자숙/김자숙.jpg",
      works: [
        {
          name: "다기 모음",
          image: "김자숙/김자숙.jpg",
          store: "",
        },
      ],
    },
    {
      name: "신효범",
      tag: "찻잔",
      desc: "손에 쥐는 감촉을 살린 다양한 찻잔을 만듭니다.",
      image: "신효범/신효범.jpg",
      works: [
        {
          name: "찻잔 모음",
          image: "신효범/신효범.jpg",
          store: "",
        },
      ],
    },
    {
      name: "장석현",
      tag: "생활 도자",
      desc: "찻잔과 소품 등 일상에서 쓰는 도자를 만듭니다.",
      image: "장석현/장석현.jpg",
      works: [
        {
          name: "생활 도자 모음",
          image: "장석현/장석현.jpg",
          store: "",
        },
      ],
    },
    {
      name: "정해원",
      tag: "핸드페인팅",
      desc: "접시와 그릇에 그림과 무늬를 그려 넣습니다.",
      image: "정해원/정해원.jpg",
      works: [
        {
          name: "페인팅 도자 모음",
          image: "정해원/정해원.jpg",
          store: "",
        },
      ],
    },
    {
      name: "황대순",
      tag: "질감 도자",
      desc: "흙의 질감을 살린 그릇과 잔을 만듭니다.",
      image: "황대순/황대순.jpg",
      works: [
        {
          name: "질감 도자 모음",
          image: "황대순/황대순.jpg",
          store: "",
        },
      ],
    },
  ],
  center: {
    name: "단장마을 도예체험센터",
    address: "경상남도 밀양시 단장면",
    visit: "상세 주소와 운영시간은 추후 안내 예정입니다.",
    contact: "연락처 등록 예정",
    summary: "밀양 단장면에서 도예가의 작품을 만나고 직접 흙을 빚어 보세요.",
    intro:
      "밀양 단장마을에서 지역 도예가의 작품을 소개하고, 누구나 흙을 만져 볼 수 있는 도예 수업을 운영합니다. 물레로 그릇을 빚거나 초벌 도자기에 그림을 그려 보세요.",
    image: 3,
  },
  slides: [
    [
      [0, "물레 위에서 도자기를 빚는 두 손"],
      "단장마을 도예체험센터",
      "흙을 빚고,<br><mark>추억</mark>을 담다",
      "밀양 단장마을에서 나만의 도자기를 만들어 보세요.",
      "체험 둘러보기",
      "classes",
    ],
    [
      ["김자숙/김자숙.jpg", "도예가의 도자기 작품"],
      "작가와 작품",
      "작가의 손끝에서<br>태어난 <mark>그릇</mark>",
      "도예가의 작업 이야기와 대표 작품을 만나보세요.",
      "작가 만나기",
      "artists",
    ],
    [
      [3, "도예 체험실"],
      "센터 소개",
      "밀양에서 만나는<br><mark>도예</mark> 이야기",
      "흙을 빚고 그림을 그리는 공간을 소개합니다.",
      "센터 둘러보기",
      "center",
    ],
  ],
};
let site = {},
  classes,
  artists,
  slides,
  centerInfo,
  sessions;
let revision = 0;
let bookingRequest = 0;
let disposeBooking;
async function request(path, options = {}) {
  return fetch(API + path, {
    ...options,
    credentials: "omit",
    referrerPolicy: "no-referrer",
    redirect: "error",
    signal: AbortSignal.timeout(options.method === "POST" ? 20000 : 10000),
  });
}
async function readSchedule() {
  const response = await request("/api/site", { cache: "no-store" });
  if (!response.ok) throw Error();
  const next = await response.json();
  if (
    !Array.isArray(next.times) ||
    !next.times.length ||
    !next.times.every(
      (t) => typeof t === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(t),
    ) ||
    !Array.isArray(next.slots) ||
    !Number.isInteger(next.capacity) ||
    !next.slots.every((s) => Number.isInteger(s.capacity)) ||
    typeof next.open !== "boolean" ||
    next.demo !== false ||
    !/^\d{4}-\d\d-\d\d$/.test(next.until)
  )
    throw Error();
  return next;
}
const escapeText = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
function safeCopy(value) {
  if (typeof value === "string") return escapeText(value);
  if (Array.isArray(value)) return value.map(safeCopy);
  if (value && typeof value === "object")
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, safeCopy(v)]),
    );
  return value;
}
function remaining(day, time) {
  return (
    site.slots.find((s) => s.day === day && s.time === time)?.capacity ??
    site.capacity
  );
}
const $ = (selector) => document.querySelector(selector);
const main = $("main");
const arrow =
  '<svg class="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>';
const isUpload = (id) =>
  typeof id === "string" && /^\/media\/[a-f0-9-]{36}$/.test(id);
function photoSrc(id, original) {
  if (Number.isInteger(id) && id >= 0 && id <= 6) return `images/${id}.webp`;
  if (isUpload(id)) return API + id;
  if (fallback.artists.some((a) => a.image === id))
    return original ? `images/${id}` : "images/thumbs/" + id.split("/").pop();
  return "images/3.webp";
}
function photo(id, alt, mode = "lazy") {
  const loading =
    mode === "hero"
      ? 'fetchpriority="high"'
      : mode === "next"
        ? 'fetchpriority="low"'
        : 'loading="lazy"';
  return `<img class="photo" ${isUpload(id) ? 'crossorigin="anonymous"' : ""} ${loading} decoding="async" src="${photoSrc(id, mode === "original")}" alt="${alt}">`;
}
main.addEventListener(
  "error",
  (event) => {
    const image = event.target;
    if (image instanceof HTMLImageElement && !image.dataset.fallback) {
      image.dataset.fallback = "true";
      image.src = "images/3.webp";
    }
  },
  true,
);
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
let disposeCarousel;
function home() {
  main.innerHTML = `<div class="hero" role="region" aria-roledescription="캐러셀" aria-label="센터 주요 소식">
    <div class="wrap"><div class="copy">
      ${slides
        .map(
          ([, label, title, text, button, url], i) => `
        <div class="slide" ${i ? "inert" : ""}>
          <div class="eyebrow">${label}</div><h1>${title}</h1><p>${text}</p>${link(url, button)}
        </div>`,
        )
        .join("")}
    </div></div>
    <div class="hero-visual">
      <div class="hero-media">
        ${slides.map(([image], i) => photo(...image, i ? "next" : "hero")).join("")}
      </div>
      <div class="controls" role="group" aria-label="배너 이동">
        <button class="prev" aria-label="이전 슬라이드"></button>
        <div class="dots">
          ${slides
            .map(
              ([, label], i) =>
                `<button aria-label="${i + 1}번째 배너: ${label}"></button>`,
            )
            .join("")}
        </div>
        <button class="next" aria-label="다음 슬라이드"></button>
      </div>
    </div>
    </div>
    <section class="wrap"><div class="row"><h2>체험 프로그램</h2>${link("classes", "전체 보기", "more")}</div>${cards("classes")}</section>
    <div class="tint"><section class="wrap"><div class="row"><h2>작가와 작품</h2>${link("artists", "전체 보기", "more")}</div>${cards("artists")}</section></div>
    <section class="wrap feature">${photo(centerInfo.image, "도예 체험실")}<div><h2>${centerInfo.name}</h2><p>${centerInfo.summary}</p>${link("center", "센터 소개", "more")}</div></section>`;
  const hero = $(".hero");
  const copy = $(".copy");
  const media = $(".hero-media");
  const images = media.querySelectorAll("img");
  const dots = hero.querySelectorAll(".dots button");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let hovering = false;
  let drag = null;
  let pos = 0;
  let timer;

  function schedule() {
    clearTimeout(timer);
    const stopped =
      motion.matches ||
      hovering ||
      drag ||
      document.hidden ||
      hero.querySelector(":focus-visible");
    copy.setAttribute("aria-live", stopped ? "polite" : "off");
    if (!stopped) timer = setTimeout(() => move(1), 5000);
  }
  function move(delta) {
    const previous = pos;
    pos = (pos + delta + slides.length) % slides.length;
    images.forEach((image, i) => {
      image.inert = i !== pos;
      copy.children[i].inert = i !== pos;
      dots[i].setAttribute("aria-current", String(i === pos));
      // 순환할 때 화면 밖의 사진은 반대편으로 즉시 옮깁니다.
      const offset = (i - pos + slides.length) % slides.length;
      const side = offset === slides.length - 1 ? -1 : offset;
      image.style.setProperty("--offset", `${side * 100}%`);
      image.classList.toggle("moving", !delta || i === pos || i === previous);
    });
    schedule();
  }
  $(".prev").onclick = () => move(-1);
  $(".next").onclick = () => move(1);
  dots.forEach((dot, i) => {
    dot.onclick = () => move(i - pos);
  });
  hero.onfocusin = hero.onfocusout = schedule;
  hero.onpointerenter = hero.onpointerleave = (event) => {
    if (event.pointerType !== "mouse") return;
    hovering = event.type === "pointerenter";
    schedule();
  };
  hero.onpointerdown = (event) => {
    if (
      !event.isPrimary ||
      event.button !== 0 ||
      event.target.closest("a, button")
    )
      return;
    if (event.pointerType === "mouse") {
      if (window.innerWidth > 800) return;
      hero.setPointerCapture(event.pointerId);
    }
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
    schedule();
  };
  hero.onpointermove = (event) => {
    if (event.pointerId !== drag?.id) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (
      !media.classList.contains("dragging") &&
      Math.abs(dx) < Math.max(6, Math.abs(dy))
    )
      return;
    const limit = media.clientWidth;
    media.classList.add("dragging");
    media.style.setProperty(
      "--drag",
      `${Math.max(-limit, Math.min(limit, dx))}px`,
    );
  };
  hero.onpointerup =
    hero.onpointercancel =
    hero.onlostpointercapture =
      (event) => {
        if (event.pointerId !== drag?.id) return;
        const dx = event.clientX - drag.x;
        const dy = event.clientY - drag.y;
        const swipe =
          event.type === "pointerup" &&
          Math.abs(dx) >= 40 &&
          Math.abs(dx) > Math.abs(dy);
        drag = null;
        media.classList.remove("dragging");
        media.style.removeProperty("--drag");
        move(swipe ? -Math.sign(dx) : 0);
      };
  document.addEventListener("visibilitychange", schedule);
  motion.addEventListener("change", schedule);
  disposeCarousel = () => {
    hero.onfocusout = null;
    clearTimeout(timer);
    document.removeEventListener("visibilitychange", schedule);
    motion.removeEventListener("change", schedule);
  };
  move(0);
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
    <article><div class="cover">${photo(w.image, w.name, "original")}</div><div class="work"><h3>${w.name}</h3>${storeLink(w.store)}</div></article>`,
      )
      .join("")}</div></section>`;
}
function center() {
  main.innerHTML =
    head("센터 소개") +
    `<section class="wrap feature">${photo(centerInfo.image, "도예 체험실")}
    <div><h2>${centerInfo.name}</h2><p>${centerInfo.intro}</p>
    ${facts([
      ["위치", centerInfo.address],
      ["방문 안내", centerInfo.visit],
      ["단체 문의", centerInfo.contact],
    ])}
    ${link("classes", "체험 프로그램 보기")}</div></section>`;
}

const seoulDate = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul" });
const weekdays = "일월화수목금토";
const available = (day, time, now = Date.now()) =>
  day <= site.until &&
  remaining(day, time) > 0 &&
  Date.parse(`${day}T${time}:00+09:00`) > now;
const openDay = (day, now) =>
  sessions.some((time) => available(day, time, now));
const dayLabel = (day) => {
  const date = new Date(day);
  return `${date.getUTCMonth() + 1}월 ${date.getUTCDate()}일 (${weekdays[date.getUTCDay()]})`;
};
function booking(index) {
  const open = site.open;
  main.innerHTML = `
    <div class="booking wrap">
      <div class="booking-title row">
        <h1 tabindex="-1">체험 예약</h1>
        ${open ? '<ol aria-label="예약 단계"><li>일정 선택</li><li>예약자 정보</li><li>내용 확인</li></ol>' : '<span class="status">온라인 접수 준비 중</span>'}
      </div>
      ${open ? "" : '<p class="notice">날짜와 시간을 선택해 체험 일정과 요금을 미리 확인하세요. 아직 온라인 신청은 받지 않습니다.</p>'}
      <div id="schedule">
        <div class="picker">
          <div class="calendar">
            <div class="months">
              <button id="prev-month" aria-label="이전 달"></button>
              <h2 id="month" aria-live="polite"></h2>
              <button id="next-month" aria-label="다음 달"></button>
            </div>
            <div class="week" aria-hidden="true">${[...weekdays].map((d) => `<span>${d}</span>`).join("")}</div>
            <div id="days" role="group" aria-labelledby="month"></div>
          </div>
          <div class="times" hidden>
            <h2>시간<span> 선택</span></h2>
            <div id="slots" role="group" aria-label="체험 시작 시간"></div>
          </div>
          <div class="courses" role="group" aria-label="체험 프로그램과 1인 요금" hidden>
            ${classes
              .map(
                (c, i) => `
              <button data-course="${i}" aria-pressed="${index === i}">
                ${photo(c.image, "")}
                <span>${c.name}<small><span>${c.time}분 · 1인 </span>${money(c.price)}</small></span>
              </button>`,
              )
              .join("")}
          </div>
        </div>
        <p id="booking-hint" role="status"></p>
        <div class="booking-actions" hidden>
          <div class="selection" aria-live="polite">
            <div>
              <strong id="course-name"></strong>
              <div id="when"></div>
            </div>
            <div class="price">1인 <strong id="price"></strong></div>
          </div>
          ${open ? `<button class="btn" id="continue">다음${arrow}</button>` : link("center", "센터 안내")}
        </div>
      </div>
      ${
        open
          ? `<div class="form">
        <form autocomplete="off" hidden>
          <div class="chosen row"><div><strong id="chosen-course"></strong><div id="chosen-time"></div></div>
            <button type="button" id="change-day">일정 변경</button>
          </div>
          <div class="fields">
            <label>예약 유형<select name="group"><option>개인 · 가족</option><option>단체</option></select></label>
            <label>참여 인원<input name="count" type="number" min="1" max="99" value="1" required></label>
            <label>예약자 이름<input name="visitor" maxlength="30" pattern=".*[^ ].*" required placeholder="홍길동"></label>
            <label>휴대전화<input type="tel" name="phone" required pattern="010-?[0-9]{4}-?[0-9]{4}" placeholder="010-0000-0000" title="010으로 시작하는 휴대전화 번호를 입력하세요"></label>
            <label class="full">요청 사항 (선택)<textarea name="note" rows="2" maxlength="300" placeholder="단체명이나 참여 연령 등"></textarea></label>
          </div>
          <div class="booking-actions"><strong id="cost" aria-live="polite"></strong><button class="btn">내용 확인${arrow}</button></div>
        </form>
        <div id="review" hidden><h2>예약 내용 확인</h2><dl></dl>
          <p>신청 후 센터에서 연락을 드립니다. <strong>관리자 승인 후 예약이 확정됩니다.</strong></p>
          <p class="notice">${escapeText(site.notice)}</p>
          <label class="consent"><input type="checkbox" id="consent"> 개인정보 수집 및 이용에 동의합니다. (필수)</label>
          <div id="challenge"></div>
          <p id="apply-error" role="alert"></p>
          <div class="row"><button id="edit">수정하기</button><button class="btn" id="apply">예약 신청${arrow}</button></div></div>
        <div id="receipt" hidden><h2 tabindex="-1">예약 신청 완료</h2><strong>승인 대기</strong>
          <p>신청을 접수했습니다. 센터에서 확인 후 입력하신 연락처로 안내드립니다.</p><p>현재 승인 대기 상태이며 아직 예약이 확정되지 않았습니다.</p>${link("home", "홈으로")}</div>
      </div>`
          : ""
      }
    </div>`;
  const form = $(".booking form");
  const steps = [$("#schedule"), form, $("#review"), $("#receipt")];
  let visibleMonth = "";
  let day = "";
  let slot = "";
  const total = () =>
    money(classes[index].price * Number(form.elements.count.value));

  function showStep(step) {
    steps.forEach((panel, i) => (panel.hidden = i !== step));
    document.querySelectorAll(".booking-title li").forEach((item, i) => {
      if (i === step) item.setAttribute("aria-current", "step");
      else item.removeAttribute("aria-current");
    });
    $(".booking h1").focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  function endTime(time) {
    const [hours, minutes] = time.split(":").map(Number);
    const end = hours * 60 + minutes + classes[index].time;
    return `${Math.floor(end / 60)}:${String(end % 60).padStart(2, "0")}`;
  }

  function updateSelection() {
    $(".times").hidden = !day;
    $(".courses").hidden = !slot;
    $("#schedule .booking-actions").hidden = !slot;
    $("#booking-hint").hidden = Boolean(slot);
    if (!slot) {
      $("#booking-hint").textContent = day
        ? `${dayLabel(day)} · 시작 시간을 선택해 주세요.`
        : "달력에서 체험 날짜를 선택해 주세요.";
      return;
    }
    const course = classes[index];
    const schedule = `${dayLabel(day)} ${slot} – ${endTime(slot)}`;
    $("#course-name").textContent = site.content.classes[index].name;
    if (open)
      $("#chosen-course").textContent = site.content.classes[index].name;
    $("#price").textContent = money(course.price);
    $("#when").textContent = schedule;
    if (open)
      $("#chosen-time").textContent = `${day.slice(0, 4)}년 ${schedule}`;
  }

  function selectDay(value) {
    day = value;
    slot = "";
    const focusDay = day || $("#days button:enabled")?.dataset.day;
    for (const b of $("#days").children) {
      b.setAttribute("aria-pressed", b.dataset.day === day);
      b.tabIndex = b.dataset.day === focusDay ? 0 : -1;
    }
    $("#slots").innerHTML = !day
      ? ""
      : sessions
          .map((time) => {
            const open = available(day, time);
            return `<button data-time="${time}" aria-pressed="false" ${open ? "" : "disabled"}>
        ${time}<small>${open ? "잔여 " + remaining(day, time) + "석" : "마감"}</small></button>`;
          })
          .join("");
    updateSelection();
  }

  // ISO 날짜와 UTC 달력 연산을 사용해 방문자의 기기 시간대와 분리합니다.
  function calendar(offset = 0) {
    const now = Date.now();
    const today = seoulDate.format(now);
    const earliest = openDay(today, now)
      ? today
      : seoulDate.format(now + 86400000);
    const cursor = new Date(visibleMonth || earliest);
    cursor.setUTCMonth(cursor.getUTCMonth() + offset, 1);
    const first = new Date(Math.max(cursor.getTime(), Date.parse(earliest)));
    first.setUTCDate(1);
    const year = first.getUTCFullYear();
    const month = first.getUTCMonth() + 1;
    const length = new Date(Date.UTC(year, month, 0)).getUTCDate();
    const prefix = first.toISOString().slice(0, 7);
    visibleMonth = `${prefix}-01`;
    $("#month").textContent = `${year}년 ${month}월`;
    $("#prev-month").disabled = prefix === earliest.slice(0, 7);
    $("#next-month").disabled = prefix >= site.until.slice(0, 7);
    $("#days").innerHTML = Array.from({ length }, (_, i) => {
      const value = `${prefix}-${String(i + 1).padStart(2, "0")}`;
      const open = openDay(value, now);
      return `<button data-day="${value}" aria-label="${dayLabel(value)}"
        ${open ? "" : "disabled"} ${value === today ? 'aria-current="date"' : ""}>${i + 1}</button>`;
    }).join("");
    $("#days").firstElementChild.style.gridColumnStart = first.getUTCDay() + 1;
    selectDay("");
  }

  function checkTime() {
    if (slot && available(day, slot)) return true;
    calendar();
    if (open) showStep(0);
    $("#booking-hint").textContent =
      "선택한 회차가 마감되었습니다. 날짜를 다시 선택해 주세요.";
    return false;
  }
  $(".courses").onclick = (e) => {
    const button = e.target.closest("[data-course]");
    if (!button || !checkTime()) return;
    index = Number(button.dataset.course);
    for (const b of $(".courses").children)
      b.setAttribute("aria-pressed", b === button);
    updateSelection();
  };
  $("#prev-month").onclick = () => calendar(-1);
  $("#next-month").onclick = () => calendar(1);
  $("#days").onkeydown = (e) => {
    const delta = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[
      e.key
    ];
    if (!delta) return;
    e.preventDefault();
    const target =
      $("#days").children[Number(e.target.textContent) - 1 + delta];
    if (target && !target.disabled) {
      selectDay(target.dataset.day);
      target.focus();
    }
  };
  $("#days").onclick = (e) => {
    const value = e.target.dataset.day;
    if (!value) return;
    if (value !== day) selectDay(value);
  };
  $("#slots").onclick = (e) => {
    const button = e.target.closest("[data-time]");
    if (!button) return;
    slot = button.dataset.time;
    if (!checkTime()) return;
    for (const b of document.querySelectorAll("#slots button:enabled"))
      b.setAttribute("aria-pressed", b === button);
    updateSelection();
  };
  calendar();
  if (!open) return;
  $("#continue").onclick = () => {
    if (!checkTime()) return;
    form.elements.count.max = remaining(day, slot);
    form.oninput();
    showStep(1);
  };
  async function reloadSchedule() {
    try {
      const latest = await readSchedule();
      if (!form.isConnected) return;
      Object.assign(site, {
        slots: latest.slots,
        capacity: latest.capacity,
        until: latest.until,
      });
      const previous = day;
      calendar();
      if (previous && openDay(previous)) selectDay(previous);
    } catch {
      /* Submission always rechecks seats on the server. */
    }
  }
  $("#change-day").onclick = () => {
    showStep(0);
    reloadSchedule();
  };
  form.oninput = () =>
    ($("#cost").textContent = form.elements.count.validity.valid
      ? "예상 금액 " + total()
      : "인원 확인 필요");
  form.onsubmit = (e) => {
    e.preventDefault();
    if (!checkTime()) return;
    const f = Object.fromEntries(new FormData(form));
    const dl = $("#review dl");
    dl.replaceChildren();
    for (const [k, v] of Object.entries({
      체험: site.content.classes[index].name,
      "희망 일정": $("#chosen-time").textContent,
      참여: f.group + " " + f.count + "명",
      예약자: f.visitor,
      휴대전화: f.phone,
      "요청 사항": f.note || "없음",
      "예상 금액": total(),
    })) {
      const dt = document.createElement("dt"),
        dd = document.createElement("dd");
      dt.textContent = k;
      dd.textContent = v;
      dl.append(dt, dd);
    }
    showStep(2);
    challenge();
  };
  let widget,
    proof = "",
    submitting = false;
  disposeBooking = () => {
    if (widget !== undefined) window.turnstile?.remove(widget);
    form.reset();
  };
  function challenge() {
    if (widget !== undefined) return;
    if (!window.turnstile) {
      $("#apply-error").textContent =
        "보안 확인을 불러올 수 없습니다. 새로고침해 주세요.";
      return;
    }
    widget = window.turnstile.render("#challenge", {
      sitekey: site.sitekey,
      action: "booking",
      callback: (t) => (proof = t),
      "expired-callback": () => (proof = ""),
    });
  }
  $("#edit").onclick = () => showStep(1);
  $("#apply").onclick = async () => {
    if (submitting || !checkTime()) return;
    const error = $("#apply-error");
    if (!$("#consent").checked) {
      error.textContent = "확인란을 선택해 주세요.";
      $("#consent").focus();
      return;
    }
    if (!proof) {
      challenge();
      error.textContent = "보안 확인을 완료해 주세요.";
      return;
    }
    const values = Object.fromEntries(new FormData(form)),
      course = site.content.classes[index];
    const apply = $("#apply"),
      edit = $("#edit");
    error.textContent = "";
    apply.disabled = edit.disabled = submitting = true;
    try {
      const response = await request("/api/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          party: values.group,
          count: Number(values.count),
          day,
          time: slot,
          courseId: course.id,
          price: course.price,
          course: course.name,
          consent: true,
          proof,
        }),
      });
      const result = await response.json();
      if (!form.isConnected) return;
      if (!response.ok) {
        if (response.status === 409 && result.error?.includes("잔여 좌석")) {
          await reloadSchedule();
          if (!form.isConnected) return;
          showStep(0);
          $("#booking-hint").textContent = result.error;
          $("#booking-hint").hidden = false;
        } else error.textContent = result.error || "접수 내역을 확인해 주세요.";
        return;
      }
      form.reset();
      $("#review dl").replaceChildren();
      showStep(3);
      $("#receipt h2").focus();
    } catch {
      error.textContent =
        "접수 결과를 확인할 수 없습니다. 중복 신청 전 센터에 문의해 주세요.";
    } finally {
      apply.disabled = edit.disabled = submitting = false;
      if (widget !== undefined && form.isConnected) {
        proof = "";
        window.turnstile.reset(widget);
      }
    }
  };
  showStep(0);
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
function render(background = false) {
  const turn = ++bookingRequest;
  disposeBooking?.();
  disposeBooking = null;
  disposeCarousel?.();
  disposeCarousel = null;
  if (!background) menu(false);
  const [page, id] = (location.hash.slice(1) || "home").split("/");
  const i = /^\d+$/.test(id) ? Number(id) : -1;
  $(".book").hash = page === "classes" && classes[i] ? `book/${i}` : "book";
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
  else if (page === "book") loadBooking(i, turn);
  else home();
  document.title =
    ($(".hero") ? "" : $("h1").textContent + " | ") + site.content.center.name;
  if (!background) {
    main.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}
// Save only rendered public fields. Reservations and customer data never enter browser storage.
function setContent({ content: raw, rev }, remember = false) {
  if (
    !Number.isSafeInteger(rev) ||
    rev < revision ||
    !raw?.center ||
    !Array.isArray(raw.classes) ||
    !raw.classes.length ||
    !Array.isArray(raw.artists) ||
    !Array.isArray(raw.slides) ||
    raw.slides.length !== 3
  )
    throw Error();
  const {
    classes: programs,
    artists: people,
    slides: banners,
    center: info,
  } = safeCopy(raw);
  for (const program of programs) {
    if (
      !Number.isInteger(program.price) ||
      !Number.isInteger(program.time) ||
      typeof program.name !== "string" ||
      typeof program.id !== "string"
    )
      throw Error();
  }
  for (const slide of banners) {
    if (
      !Array.isArray(slide[0]) ||
      !["classes", "artists", "center", "book"].includes(slide[5])
    )
      throw Error();
    slide[2] = slide[2].replace(/&lt;(br|mark|\/mark)&gt;/g, "<$1>");
  }
  people.forEach((a, i) =>
    a.works.forEach((w, j) => (w.store = raw.artists[i].works[j].store)),
  );
  classes = programs;
  artists = people;
  slides = banners;
  centerInfo = info;
  site.content = raw;
  revision = rev;
  $(".brand").lastChild.nodeValue = raw.center.name;
  $("footer strong").textContent = raw.center.name;
  $("footer p").textContent = raw.center.address;
  if (remember) {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({ rev, content: raw }));
    } catch {
      /* Browsing with storage disabled still works. */
    }
  }
}
const onBooking = () => location.hash.split("/")[0] === "#book";
let refreshing = false;
async function refreshContent() {
  if (refreshing || onBooking()) return;
  refreshing = true;
  try {
    const response = await request("/api/content");
    if (!response.ok || onBooking()) return;
    const latest = await response.json();
    if (onBooking() || latest.rev < revision) return;
    if (
      latest.rev === revision &&
      JSON.stringify(latest.content) === JSON.stringify(site.content)
    )
      return;
    setContent(latest, true);
    render(true);
  } catch {
    // The last working snapshot stays visible when the API is unavailable.
  } finally {
    refreshing = false;
  }
}

async function loadBooking(index, turn) {
  const courseId = classes[index]?.id;
  main.innerHTML =
    '<div class="wrap schedule-message"><h1>체험 예약</h1><p role="status">체험 일정을 확인하고 있습니다.</p></div>';
  try {
    const latest = await readSchedule();
    if (turn !== bookingRequest || !onBooking()) return;
    setContent(latest, true);
    site = latest;
    sessions = latest.times;
    if (site.open && !document.querySelector("#booking-security")) {
      const script = document.createElement("script");
      script.id = "booking-security";
      script.src =
        "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      document.head.appendChild(script);
    }
    const nextIndex = classes.findIndex((c) => c.id === courseId);
    if (courseId && nextIndex < 0) {
      main.innerHTML =
        head(
          "체험 안내",
          "선택하신 체험이 변경되었습니다. 다른 프로그램을 선택해 주세요.",
        ) +
        '<div class="wrap pad">' +
        cards("classes") +
        "</div>";
      return;
    }
    booking(Math.max(0, nextIndex));
    document.title = "체험 예약 | " + site.content.center.name;
  } catch {
    if (turn !== bookingRequest || !onBooking()) return;
    main.innerHTML =
      '<div class="wrap schedule-message"><h1>체험 예약</h1><p role="alert">일정을 불러오지 못했습니다. 연결을 확인하고 다시 시도해 주세요.</p><button class="btn" id="retry">다시 시도</button></div>';
    $("#retry").onclick = () => render();
  }
}
function boot() {
  try {
    const saved = JSON.parse(localStorage.getItem(CACHE_KEY));
    if (!saved) throw Error();
    setContent(saved);
  } catch {
    setContent({ content: fallback, rev: 1 });
  }
  window.addEventListener("hashchange", () => render());
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) refreshContent();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") refreshContent();
  });
  render();
  refreshContent();
}
boot();
