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
      if (image.closest(".news-article")) {
        image.hidden = true;
        return;
      }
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
// The news feed is fetched independently of the cached homepage snapshot.
const newsBoard = (() => {
  const types = { all: "전체", notice: "공지사항", story: "센터 소식" };
  const validId = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/;
  const pin =
    '<svg class="news-pin" role="img" aria-label="상단 고정" width="17" height="17" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="M7 3h10l-2 2 1 6 3 3v1H5v-1l3-3 1-6zM12 15v7"/></svg>';
  const artwork = `<svg class="news-art" aria-hidden="true" viewBox="0 0 136 106" fill="none" stroke-linejoin="round" stroke-linecap="round">
    <ellipse cx="66" cy="96" rx="57" ry="6" fill="#e4efd6"/>
    <circle cx="104" cy="23" r="11" fill="#fac500"/>
    <g stroke="#427522" stroke-width="2.8"><path d="M29 25h68v65H29z" fill="white"/>
    <path d="M42 40h40M42 52h29M42 64h31M42 76h12"/><path d="M46 16h32v15H46z" fill="#daedc6"/>
    <path d="M92 62c-3-15-4-29-15-41M90 51c3-13 11-15 16-16" />
    <path d="M86 34Q67 33 66 13q17 2 20 21M93 46q8-17 24-12-7 17-24 12" fill="#99ce61"/>
    <path d="M78 59h28l-3 9q17 17 1 27H80q-16-10 1-27z" fill="#f4f8ef"/>
    <path d="M75 79c10-9 22 10 34 0"/></g></svg>`;
  let listHref = "#news";
  let turn = 0;
  const linkFor = (category, page) =>
    "#news" +
    (category !== "all" || page > 1 ? "/" + category : "") +
    (page > 1 ? "/" + page : "");
  function stamp(post) {
    const day = new Date(post.published_at + 9 * 3600000)
      .toISOString()
      .slice(0, 10);
    return `<time datetime="${day}">${day.replaceAll("-", ".")}</time>`;
  }
  function label(post) {
    if (!validId.test(post.id) || !["notice", "story"].includes(post.category))
      throw Error();
    return `<span class="news-label news-${post.category}">${types[post.category]}</span>`;
  }
  function row(post) {
    const tag = label(post);
    return `<li><a class="news-item" href="#news/${post.id}">
      ${tag}<span class="news-title">${post.pinned ? pin : ""}<strong>${escapeText(post.title)}</strong></span>
      ${stamp(post)}${arrow}</a></li>`;
  }
  function listing(result, recent, category, page) {
    if (!Array.isArray(result.posts)) throw Error();
    if (!result.posts.length) {
      const message =
        page > 1
          ? "이 페이지에는 글이 없습니다."
          : category === "notice"
            ? "등록된 공지사항이 없습니다."
            : category === "story"
              ? "등록된 센터 소식이 없습니다."
              : "아직 등록된 소식이 없습니다.";
      return `<div class="news-empty">${recent ? "" : artwork}<p>${message}</p>
        ${page > 1 ? '<a class="back" href="#news">첫 페이지로</a>' : ""}</div>`;
    }
    const pager =
      !recent && (page > 1 || result.more)
        ? `<div class="news-pages">${page > 1 ? `<a href="${linkFor(category, page - 1)}">← 이전</a>` : ""}
      <span>${page} 페이지</span>${result.more ? `<a href="${linkFor(category, page + 1)}">다음 →</a>` : ""}</div>`
        : "";
    return (
      '<ul class="news-list">' +
      result.posts.map(row).join("") +
      "</ul>" +
      pager
    );
  }
  function detail(post) {
    return `<article class="news-article">
      <a class="back" href="${listHref}">← 센터 소식</a>
      <div class="news-meta">${label(post)} ${stamp(post)}</div>
      <h1>${escapeText(post.title)}</h1>
      <p class="news-body">${escapeText(post.body)}</p>
      ${/^\/media\/[a-f0-9-]{36}$/.test(post.image) ? photo(post.image, escapeText(post.alt), "original") : ""}
      <div class="news-actions"><a href="${listHref}">목록으로</a>
      ${!site.demo && navigator.clipboard?.writeText ? '<button type="button" id="copy-news" aria-live="polite">링크 복사</button>' : ""}</div>
    </article>`;
  }
  function screen(id) {
    const article = validId.test(id);
    const category = Object.hasOwn(types, id) ? id : "all";
    const number = Number(location.hash.split("/")[2]);
    const page =
      Number.isInteger(number) && number > 0 && number <= 100000 ? number : 1;
    const tabs = Object.entries(types)
      .map(
        ([key, text]) =>
          `<a href="${linkFor(key, 1)}" ${category === key ? 'aria-current="page"' : ""}>${text}</a>`,
      )
      .join("");
    if (!article) listHref = linkFor(category, page);
    main.innerHTML =
      (article
        ? ""
        : head("센터 소식", "체험 일정과 방문 안내, 공방 이야기를 전합니다.")) +
      `<div class="wrap news-board">${article ? "" : '<div class="news-tabs" role="group" aria-label="소식 분류">' + tabs + "</div>"}
      <div id="news-feed" aria-live="polite" data-category="${category}" data-page="${page}" data-id="${article ? id : ""}">
        ${article ? "<h1>센터 소식</h1>" : ""}<p class="news-wait">글을 불러오고 있습니다.</p></div></div>`;
    refresh();
  }
  async function refresh() {
    const target = $("#news-feed");
    if (!target) return;
    const current = ++turn;
    const { id, category, recent } = target.dataset,
      page = Number(target.dataset.page);
    const path = id
      ? "/" + id
      : recent
        ? "?limit=3"
        : "?page=" + page + (category === "all" ? "" : "&category=" + category);
    target.setAttribute("aria-busy", "true");
    try {
      const response = await request("/api/news" + path, {
        cache: "no-store",
        priority: recent ? "low" : "auto",
      });
      if (id && response.status === 404) {
        if (target.isConnected && current === turn) {
          target.innerHTML = `<div class="news-missing"><h1>글을 찾을 수 없습니다</h1><p>비공개로 전환되었거나 삭제된 글입니다.</p><a class="back" href="${listHref}">← 센터 소식 목록</a></div>`;
          document.title = "센터 소식 | " + site.content.center.name;
        }
        return;
      }
      if (!response.ok) throw Error();
      const result = await response.json();
      if (!target.isConnected || current !== turn) return;
      target.innerHTML = id
        ? detail(result)
        : listing(result, recent, category, page);
      if (id) {
        document.title = result.title + " | " + site.content.center.name;
        const copy = $("#copy-news");
        if (copy)
          copy.onclick = async () => {
            try {
              await navigator.clipboard.writeText(
                location.origin + location.pathname + "#news/" + id,
              );
              copy.textContent = "복사 완료";
            } catch {
              copy.textContent = "주소창에서 복사해 주세요";
            }
          };
      }
    } catch {
      if (!target.isConnected || current !== turn) return;
      if (id) document.title = "센터 소식 | " + site.content.center.name;
      target.innerHTML = `${id ? "<h1>센터 소식</h1>" : ""}<div class="news-empty"><p>소식을 불러오지 못했습니다.</p><button id="news-retry" type="button">다시 시도</button></div>${id ? '<a class="back" href="#news">← 목록으로</a>' : ""}`;
      $("#news-retry").onclick = refresh;
    } finally {
      if (current === turn) target.removeAttribute("aria-busy");
    }
  }
  function recent() {
    listHref = "#news";
    return `<section class="wrap news-recent" aria-labelledby="news-heading">
      <div class="news-top"><h2 id="news-heading">센터 소식</h2>${link("news", "전체 보기", "more")}</div>
      <div id="news-feed" data-recent="true" aria-live="polite"><p class="news-wait">소식을 불러오고 있습니다.</p></div>
    </section>`;
  }
  return { screen, recent, refresh };
})();

let disposeCarousel;
function home(currentFeed) {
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
    ${newsBoard.recent()}
    <div class="tint"><section class="wrap"><div class="row"><h2>작가와 작품</h2>${link("artists", "전체 보기", "more")}</div>${cards("artists")}</section></div>
    <section class="wrap feature">${photo(centerInfo.image, "도예 체험실")}<div><h2>${centerInfo.name}</h2><p>${centerInfo.summary}</p>${link("center", "센터 소개", "more")}</div></section>`;
  // Keep the independent feed (including a pending request) during a content refresh.
  if (currentFeed) $("#news-feed").replaceWith(currentFeed);
  else newsBoard.refresh();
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
function contactLink() {
  const value = site.content.center.contact.trim();
  if (/^[a-zA-Z0-9._+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(value))
    return `<a class="contact-link" href="mailto:${value}">${value}</a>`;
  if (/^0[0-9 -]{8,14}$/.test(value))
    return `<a class="contact-link" href="tel:${value.replace(/\D/g, "")}">${value}</a>`;
  return escapeText(value);
}
function privacy() {
  main.innerHTML =
    head("개인정보 처리방침", "온라인 체험 예약 · 2026년 12월 30일 시행") +
    `<article class="wrap policy">
    <p>${centerInfo.name}는 체험 예약 접수와 일정 관리, 승인·거절 및 변경 안내에 필요한 정보만 사용합니다.</p>
    <h2>수집 항목과 이용 목적</h2>
    <p>예약자가 입력한 이름, 휴대전화 번호, 예약 유형, 인원, 체험 프로그램과 희망 일시를 예약 접수와 조회, 일정 조율 및 결과 안내에 사용합니다. 접수 시각, 예약번호, 처리 상태와 동의한 안내문 버전도 기록합니다.</p>
    <p>별도 동의한 경우에만 요청 사항을 받아 체험 준비와 응대에 사용합니다. 요청 사항은 입력하지 않아도 신청할 수 있습니다. 민감한 정보나 다른 사람의 개인정보는 적지 마세요.</p>
    <p>만 14세 미만 어린이의 체험은 보호자가 본인 정보로 신청해 주세요. 필수 정보 수집에 동의하지 않으면 온라인 접수를 이용할 수 없습니다.</p>
    <h2>보관과 파기</h2>
    <p>체험 종료 후 30일 동안 보관합니다. 취소·거절 건은 해당 처리 후 30일 동안 보관합니다. 기한이 지나면 운영 데이터에서 이름과 전화번호, 요청 사항, 상담 메모를 지우고 체험별 인원과 금액 등 집계에 필요한 기록을 남깁니다. 재해 복구용 백업은 제공업체의 보존 주기에 따라 만료됩니다.</p>
    <h2>예약 처리와 보안</h2>
    <p>홈페이지 파일은 GitHub Pages에서 제공합니다. 입력한 예약 정보는 브라우저에서 Cloudflare의 예약 서버로 직접 전송되며 GitHub 저장소에 기록하지 않습니다.</p>
    <p>Cloudflare, Inc.에 예약 처리와 보관, 자동 신청 방지를 위탁합니다. 전송 시 암호화된 연결을 이용하며 데이터베이스는 아시아·태평양 지역에서 운영됩니다. 서비스 이용 중 국외에서 처리될 수 있습니다. 보안 확인 과정에서 IP 주소와 브라우저 신호 등이 처리될 수 있습니다. <a class="contact-link" href="https://www.cloudflare.com/turnstile-privacy-policy/" target="_blank" rel="noopener noreferrer">Cloudflare 보안 확인 안내</a></p>
    <p><a class="contact-link" href="#lookup">내 예약 확인</a>에서 신청할 때 입력한 이름과 휴대전화 번호가 모두 일치하면 온라인 예약의 체험명, 일시, 인원과 상태가 표시됩니다. 휴대전화 소유 여부는 별도로 확인하지 않아 두 정보를 모두 아는 사람도 조회할 수 있습니다. 공용 기기에서는 확인 후 결과 화면을 닫아 주세요.</p>
    <p>예약자 연락처, 요청 사항, 관리자 메모는 조회 결과에 표시하지 않습니다. 예약 상세 정보는 인증된 관리자만 확인할 수 있습니다. 브라우저에는 공개된 체험 안내 자료만 저장합니다.</p>
    <h2>문의 및 권리 행사</h2>
    <p>열람, 정정, 삭제, 동의 철회 또는 처리 정지를 원하면 센터 예약 담당자에게 문의하세요. 본인 확인 후 처리합니다.</p>
    <p>${centerInfo.name} 예약 담당자<br>${contactLink()}</p>
    ${link("book", "체험 일정 보기")}
  </article>`;
}

function center() {
  main.innerHTML =
    head("센터 소개") +
    `<section class="wrap feature">${photo(centerInfo.image, "도예 체험실")}
    <div><h2>${centerInfo.name}</h2><p>${centerInfo.intro}</p>
    ${facts([
      ["위치", centerInfo.address],
      ["방문 안내", centerInfo.visit],
      ["예약·단체 문의", contactLink()],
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
        ${open ? '<ol aria-label="예약 단계"><li>일정 선택</li><li>예약자 정보</li><li>내용 확인</li></ol>' : '<span class="status">온라인 접수 중지</span>'}
      </div>
      ${open ? "" : '<p class="notice">현재 온라인 접수를 쉬고 있습니다. 일정과 체험비는 아래에서 확인할 수 있습니다.</p>'}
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
        <button class="btn" id="reload-slots" type="button" hidden>잔여석 다시 확인</button>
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
        <p class="booking-contact">이미 신청하셨나요? <a class="contact-link" href="#lookup">내 예약 확인</a></p>
        <p class="booking-contact">예약·단체 문의　${contactLink()}</p>
      </div>
      ${
        open
          ? `<div class="form">
        <form autocomplete="off" hidden>
          <div class="chosen row"><div><strong id="chosen-course"></strong><div id="chosen-time"></div></div>
            <button type="button" id="change-day">일정 변경</button>
          </div>
          <p class="form-note">만 14세 미만의 체험은 보호자 정보로 신청해 주세요.</p>
          <div class="fields">
            <label>예약 유형<select name="group"><option>개인 · 가족</option><option>단체</option></select></label>
            <label>참여 인원<input name="count" type="number" min="1" max="99" value="1" required></label>
            <label>예약자 이름<input name="visitor" maxlength="30" pattern=".*[^ ].*" required placeholder="홍길동"></label>
            <label>휴대전화<input type="tel" name="phone" required pattern="010-?[0-9]{4}-?[0-9]{4}" placeholder="010-0000-0000" title="010으로 시작하는 휴대전화 번호를 입력하세요"></label>
            <label class="full">요청 사항 (선택)<textarea name="note" rows="2" maxlength="300" placeholder="체험 준비에 필요한 내용만 적어 주세요. 민감한 정보나 다른 사람의 개인정보는 적지 마세요."></textarea></label>
          </div>
          <div class="booking-actions"><strong id="cost" aria-live="polite"></strong><button class="btn">내용 확인${arrow}</button></div>
        </form>
        <div id="review" hidden><h2>예약 내용 확인</h2><dl></dl>
          <p class="approval-info"><strong>관리자가 승인하면 예약이 확정됩니다.</strong> 신청 후 홈페이지의 ‘내 예약 확인’에서 이름과 휴대전화 번호로 결과를 확인해 주세요.</p>
          <div class="notice">
            <h3>개인정보 수집·이용 안내</h3>
            <p>${escapeText(site.notice)}</p>
            <p>예약 문의 및 개인정보 담당　${contactLink()}</p>
            <a class="contact-link" href="#privacy" target="_blank" rel="noopener">개인정보 처리방침 보기 ↗</a>
          </div>
          <label class="consent"><input type="checkbox" id="consent"> 만 14세 이상이며 개인정보 수집·이용에 동의합니다. (필수)</label>
          <div id="note-privacy" hidden>
            <p>요청 사항은 체험 준비와 안내에만 사용하며 필수 정보와 같은 시점에 삭제합니다. 동의하지 않으시면 수정하기에서 요청 사항을 지우고 그대로 신청할 수 있습니다.</p>
            <label class="consent"><input type="checkbox" id="note-consent"> 요청 사항 수집·이용에 동의합니다. (선택)</label>
          </div>
          <div id="challenge"></div>
          <p id="verify-status" role="status"></p>
          <p id="apply-error" role="status"></p>
          <button id="verify-again" type="button" hidden>보안 확인 다시 시도</button>
          <div class="row"><button id="edit">수정하기</button><button class="btn" id="apply">예약 신청${arrow}</button></div></div>
        <div id="receipt" hidden>
          <strong>승인 대기</strong><h2 tabindex="-1">예약 신청이 접수되었습니다</h2>
          <p>아직 예약이 확정되지 않았습니다. 자동 문자는 발송되지 않으니 방문 전에 <b>내 예약 확인</b>에서 승인 결과를 확인해 주세요.</p>
          <p>신청할 때 적은 이름과 휴대전화 번호만 있으면 됩니다.</p>
          <div class="ticket"><span>예약번호</span><b id="booking-number"></b><button id="copy-number" type="button">번호 복사</button></div>
          <p id="copy-feedback" role="status"></p><div id="booking-summary"></div>
          <p>일정 변경이나 취소가 필요하면 예약번호와 함께 문의해 주세요.</p>
          <p>${contactLink()}</p><div class="receipt-actions">${link("lookup", "내 예약 확인")}<a href="#home">홈으로</a></div></div>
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
    if (open) {
      security.clear();
      showStep(0);
    }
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
  let reloadId = 0;
  async function reloadSchedule(conflict = "") {
    const current = ++reloadId;
    const picker = $("#schedule .picker");
    const hint = $("#booking-hint");
    const again = $("#reload-slots");
    if (conflict) {
      // A rejected request invalidates the previous count. Only show fresh seats.
      selectDay(day);
      picker.hidden = true;
      again.hidden = true;
      hint.textContent = "최신 잔여석을 확인하고 있습니다.";
    }
    const selection = { day, slot, visibleMonth };
    try {
      const latest = await readSchedule();
      if (
        !form.isConnected ||
        current !== reloadId ||
        day !== selection.day ||
        slot !== selection.slot ||
        visibleMonth !== selection.visibleMonth ||
        $("#schedule").hidden
      )
        return;
      if (
        !latest.open ||
        latest.policy !== site.policy ||
        JSON.stringify(latest.content.classes) !==
          JSON.stringify(site.content.classes)
      ) {
        render();
        return;
      }
      Object.assign(site, {
        slots: latest.slots,
        capacity: latest.capacity,
        until: latest.until,
      });
      const previous = day;
      calendar();
      if (previous && openDay(previous)) selectDay(previous);
      picker.hidden = false;
      if (conflict) hint.textContent = conflict;
    } catch {
      if (!conflict || !form.isConnected || current !== reloadId) return;
      hint.textContent =
        "선택한 회차의 잔여석이 부족합니다. 연결을 확인하고 잔여석을 다시 불러와 주세요.";
      again.hidden = false;
      again.onclick = () => reloadSchedule(conflict);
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
    $("#note-privacy").hidden = !f.note.trim();
    $("#note-consent").checked = false;
    $("#consent").checked = false;
    $("#apply-error").textContent = "";
    showStep(2);
    security.start();
  };
  const security = makeVerification("booking", site.sitekey);
  let submitting = false;
  disposeBooking = () => {
    security.clear();
    form.reset();
  };
  $("#edit").onclick = () => {
    if (submitting) return;
    security.clear();
    showStep(1);
  };
  $("#apply").onclick = async () => {
    if (submitting || !checkTime()) return;
    const error = $("#apply-error");
    if (!$("#consent").checked) {
      error.textContent = "확인란을 선택해 주세요.";
      $("#consent").focus();
      return;
    }
    if (!$("#note-privacy").hidden && !$("#note-consent").checked) {
      error.textContent =
        "요청 사항 수집에 동의하거나 수정하기에서 요청 사항을 지워 주세요.";
      $("#note-consent").focus();
      return;
    }
    error.textContent = "";
    const proof = security.read();
    if (!proof) return;
    const values = Object.fromEntries(new FormData(form)),
      course = site.content.classes[index];
    const apply = $("#apply"),
      edit = $("#edit");
    apply.disabled = edit.disabled = submitting = true;
    apply.setAttribute("aria-busy", "true");
    try {
      const response = await request("/api/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          visitor: values.visitor.trim(),
          phone: values.phone.trim(),
          note: values.note.trim(),
          noteConsent: $("#note-consent").checked,
          policy: site.policy,
          ageConfirmed: $("#consent").checked,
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
          security.clear();
          showStep(0);
          await reloadSchedule(result.error);
        } else error.textContent = result.error || "접수 내역을 확인해 주세요.";
        return;
      }
      if (
        result.status !== "pending" ||
        !/^[A-F0-9]{8}-[A-F0-9]{4}$/.test(result.reference)
      )
        throw Error();
      $("#booking-number").textContent = result.reference;
      $("#booking-summary").innerHTML = facts([
        ["체험", escapeText(course.name)],
        ["희망 일시", escapeText($("#chosen-time").textContent)],
        ["참여 인원", Number(values.count) + "명"],
        ["예상 금액", total()],
      ]);
      $("#copy-number").onclick = async () => {
        const status = $("#copy-feedback");
        try {
          await navigator.clipboard.writeText(result.reference);
          status.textContent = "예약번호를 복사했습니다.";
        } catch {
          status.textContent = "예약번호를 길게 눌러 복사해 주세요.";
        }
      };
      security.clear();
      form.reset();
      $("#review dl").replaceChildren();
      $(".booking-title ol").hidden = true;
      showStep(3);
      $("#receipt h2").focus();
    } catch {
      error.textContent =
        "접수 결과를 확인할 수 없습니다. 다시 신청하기 전에 ‘내 예약 확인’에서 접수 여부를 확인해 주세요.";
    } finally {
      apply.disabled = edit.disabled = submitting = false;
      apply.removeAttribute("aria-busy");
      if (form.isConnected && !$("#review").hidden) security.reset();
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
  document.querySelectorAll("nav a, .lookup-link").forEach((a) => {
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
  } else if (page === "news") newsBoard.screen(id);
  else if (page === "center") center();
  else if (page === "privacy") privacy();
  else if (page === "book" || page === "lookup")
    loadBooking(i, turn, page === "lookup");
  else home(background ? $(".news-recent #news-feed") : null);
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
const onBooking = () =>
  ["#book", "#lookup"].includes(location.hash.split("/")[0]);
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
    if ($(".news-board")) {
      document.title = $("h1").textContent + " | " + site.content.center.name;
    } else render(true);
  } catch {
    // The last working snapshot stays visible when the API is unavailable.
  } finally {
    refreshing = false;
  }
}

// Load bot verification only on the review and lookup screens.
let securityReady;
function loadSecurity() {
  if (window.turnstile?.render) return Promise.resolve();
  if (securityReady) return securityReady;
  securityReady = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    const timer = setTimeout(fail, 15000);
    function fail() {
      clearTimeout(timer);
      script.remove();
      securityReady = undefined;
      reject(Error());
    }
    script.id = "booking-security";
    script.src =
      "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.onload = () => {
      if (!window.turnstile?.render) return fail();
      clearTimeout(timer);
      resolve();
    };
    script.onerror = fail;
    document.head.appendChild(script);
  });
  return securityReady;
}
// A token for one view cannot be carried into another view or reused after submission.
function makeVerification(action, sitekey) {
  const host = $("#challenge");
  const hint = $("#verify-status");
  const retry = $("#verify-again");
  const instruction = "위 보안 확인란을 선택해 주세요.";
  let widget,
    token = "",
    generation = 0,
    interactive = false,
    loading = false;
  function clear() {
    generation++;
    interactive = false;
    loading = false;
    token = "";
    retry.hidden = true;
    hint.textContent = "";
    if (widget != null) window.turnstile?.remove(widget);
    widget = undefined;
  }
  async function start() {
    if (loading || widget != null || !host.isConnected) return;
    const turn = ++generation;
    const active = () => turn === generation && host.isConnected;
    function fail(message) {
      if (!active()) return;
      token = "";
      interactive = false;
      hint.textContent = message;
      retry.hidden = false;
    }
    const expired = () =>
      fail("보안 확인 시간이 지났습니다. 다시 확인해 주세요.");
    loading = true;
    hint.textContent = "보안 확인 중입니다.";
    retry.hidden = true;
    try {
      await loadSecurity();
      if (!active()) return;
      widget = window.turnstile.render(host, {
        sitekey,
        action,
        language: "ko",
        size: host.clientWidth < 305 ? "compact" : "flexible",
        "response-field": false,
        "before-interactive-callback": () => {
          if (!active()) return;
          interactive = true;
          hint.textContent = instruction;
        },
        "after-interactive-callback": () => {
          if (!active()) return;
          interactive = false;
          if (!token && retry.hidden) hint.textContent = "보안 확인 중입니다.";
        },
        callback: (proof) => {
          if (!active()) return;
          token = proof;
          interactive = false;
          hint.textContent = "";
          retry.hidden = true;
        },
        "expired-callback": expired,
        "timeout-callback": expired,
        "error-callback": () => {
          fail("보안 확인에 실패했습니다. 연결을 확인하고 다시 시도해 주세요.");
          return true;
        },
      });
    } catch {
      fail(
        "보안 확인을 불러오지 못했습니다. 연결을 확인한 후 다시 시도해 주세요.",
      );
    } finally {
      if (active()) loading = false;
    }
  }
  function read() {
    if (!token && retry.hidden) {
      start();
      hint.textContent = interactive
        ? instruction
        : "보안 확인이 끝나면 다시 눌러 주세요.";
    }
    return token;
  }
  retry.onclick = () => {
    clear();
    start();
  };
  return {
    start,
    clear,
    read,
    reset() {
      token = "";
      interactive = false;
      if (!host.isConnected || widget == null) return;
      try {
        hint.textContent = "보안 확인 중입니다.";
        retry.hidden = true;
        window.turnstile.reset(widget);
      } catch {
        clear();
        start();
      }
    },
  };
}

async function loadBooking(index, turn, lookup) {
  const courseId = classes[index]?.id;
  const title = lookup ? "내 예약 확인" : "체험 예약";
  const loading = lookup
    ? "조회 화면을 준비하고 있습니다."
    : "체험 일정을 확인하고 있습니다.";
  main.innerHTML = `<div class="wrap schedule-message"><h1>${title}</h1><p role="status">${loading}</p></div>`;
  try {
    const [latest, module] = await Promise.all([
      readSchedule(),
      lookup ? import("./lookup.js?v=20261230-4") : null,
    ]);
    if (turn !== bookingRequest || !onBooking()) return;
    setContent(latest, true);
    site = latest;
    sessions = latest.times;
    if (lookup) {
      if (!latest.sitekey) throw Error();
      disposeBooking = module.mountLookup({
        main,
        request,
        makeVerification,
        sitekey: latest.sitekey,
        dayLabel,
        contact: contactLink(),
        escapeText,
      });
      document.title = title + " | " + site.content.center.name;
      return;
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
    main.innerHTML = `<div class="wrap schedule-message"><h1>${title}</h1><p role="alert">${lookup ? "조회 화면" : "체험 일정"}을 불러오지 못했습니다. 연결을 확인하고 다시 시도해 주세요.</p><button class="btn" id="retry">다시 시도</button></div>`;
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
    if (!e.persisted) return;
    if (location.hash === "#lookup") render();
    else {
      newsBoard.refresh();
      refreshContent();
    }
  });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      newsBoard.refresh();
      refreshContent();
    }
  });
  render();
  refreshContent();
}
boot();
