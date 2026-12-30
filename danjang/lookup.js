// This module loads only on the lookup page. The server returns a small projection
// with no customer identifiers. Neither the request nor the response is persisted.
const states = {
  pending: [
    "승인 대기",
    "센터에서 신청 내용을 확인하고 있습니다. 방문 전 예약 확정 여부를 다시 확인해 주세요.",
  ],
  confirmed: [
    "예약 확정",
    "예약이 확정되었습니다. 체험 시작 시간에 맞춰 방문해 주세요.",
  ],
  rejected: [
    "예약 불가",
    "신청하신 일정은 예약이 어렵습니다. 다른 일정을 선택해 다시 신청해 주세요.",
  ],
  cancelled: ["취소 완료", "예약이 취소되었습니다."],
  done: ["체험 완료", "체험이 종료되었습니다. 함께해 주셔서 감사합니다."],
};

const illustration = `<svg class="lookup-art" aria-hidden="true" viewBox="0 0 119 96" fill="none" stroke-linejoin="round" stroke-linecap="round">
  <ellipse cx="59" cy="87" rx="48" ry="5" fill="#e7f1d9"/>
  <path d="M33 19c2 11-4 14-14 22C4 54 13 75 29 82c12 6 37 6 49 0 16-8 24-29 9-42-9-8-15-10-13-21" fill="#f4f8ef" stroke="#397215" stroke-width="2.8"/>
  <ellipse cx="53.5" cy="19" rx="20.5" ry="5" fill="white" stroke="#397215" stroke-width="2.8"/>
  <path d="M17 46c12-3 18 12 33 8 12-3 17-12 27-11 5 0 10 3 14 5M15 57c12-3 20 12 35 8 12-3 18-12 28-11" stroke="#6bb72d" stroke-width="3"/>
  <circle cx="93" cy="63" r="21" fill="#fac500" stroke="white" stroke-width="4"/>
  <path d="m85 63 5 5 11-11" stroke="#283a17" stroke-width="3.5"/>
  <path d="M94 9v13m-6-6h12M16 22v8m-4-4h8" stroke="#6bb72d" stroke-width="2.5"/>
</svg>`;

export function mountLookup({
  main,
  request,
  makeVerification,
  sitekey,
  dayLabel,
  contact,
  escapeText,
}) {
  main.innerHTML = `<div class="lookup wrap">
    <div class="lookup-heading">
      <div><h1>내 예약 확인</h1><p id="lookup-intro">홈페이지에서 체험을 신청할 때 적은 정보를 입력해 주세요.</p></div>
      ${illustration}
    </div>
    <form id="lookup-form" autocomplete="off" method="post" class="lookup-panel">
      <div class="lookup-fields">
        <label>예약자 이름<input id="lookup-name" type="text" required maxlength="30" autocomplete="off" placeholder="홍길동" enterkeyhint="next"></label>
        <label>휴대전화 번호<input id="lookup-phone" type="tel" inputmode="tel" required maxlength="16" autocomplete="off" placeholder="010-0000-0000" enterkeyhint="search"></label>
      </div>
      <div id="challenge"></div>
      <p id="verify-status" role="status"></p>
      <button id="verify-again" type="button" hidden>보안 확인 다시 시도</button>
      <p id="lookup-message" role="alert"></p>
      <button class="btn" type="submit">
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="7.5"/><path d="m16.5 16.5 5 5"/></svg>
        <span>예약 조회하기</span>
      </button>
    </form>
    <div id="lookup-result" hidden>
      <h2 tabindex="-1"></h2>
      <ul></ul>
      <p id="lookup-more" hidden>최대 50건까지 표시합니다. 다른 일정은 센터에 문의해 주세요.</p>
      <p class="lookup-limit">개인정보 보호를 위해 3분 뒤에 결과가 사라집니다.</p>
      <div class="lookup-buttons"><button type="button" id="lookup-again">다른 예약 조회</button><a class="btn" href="#home">확인 완료</a></div>
    </div>
    <aside class="lookup-help">
      <p id="lookup-guide">예약번호 없이 조회할 수 있습니다. 체험 종료 또는 취소·거절 후 30일이 지난 예약은 표시되지 않습니다.</p>
      <p>예약 변경·취소 문의　${contact}</p>
    </aside>
  </div>`;
  const $ = (selector) => main.querySelector(selector);
  const form = $("#lookup-form"),
    name = $("#lookup-name"),
    phone = $("#lookup-phone");
  const action = $("button[type=submit]"),
    message = $("#lookup-message");
  const result = $("#lookup-result"),
    title = $("#lookup-result h2"),
    list = $("#lookup-result ul");
  const intro = $("#lookup-intro"),
    guide = $("#lookup-guide");
  const security = makeVerification("lookup", sitekey);
  let disposed = false,
    busy = false,
    timer,
    expires = 0;
  const active = () => !disposed && form.isConnected;
  function entry(reason = "") {
    clearTimeout(timer);
    expires = 0;
    form.reset();
    list.replaceChildren();
    title.textContent = "";
    result.hidden = true;
    intro.hidden = guide.hidden = form.hidden = false;
    message.textContent = reason;
    security.start();
    name.focus();
  }
  function expire() {
    if (active() && expires && Date.now() >= expires)
      entry("조회 시간이 지나 결과를 지웠습니다. 다시 조회해 주세요.");
  }
  function dispose() {
    disposed = true;
    clearTimeout(timer);
    security.clear();
    form.reset();
    list.replaceChildren();
    title.textContent = "";
    result.hidden = true;
    window.removeEventListener("pagehide", dispose);
    document.removeEventListener("visibilitychange", expire);
  }
  function card(b) {
    if (
      !b ||
      !Object.hasOwn(states, b.status) ||
      !/^\d{4}-\d\d-\d\d$/.test(b.day) ||
      !/^\d\d:\d\d$/.test(b.time) ||
      typeof b.course !== "string" ||
      !Number.isInteger(b.count)
    )
      throw Error();
    const [label, notice] = states[b.status];
    const when = b.day.slice(0, 4) + "년 " + dayLabel(b.day) + " " + b.time;
    const past = Date.parse(b.day + "T" + b.time + ":00+09:00") <= Date.now();
    const hint =
      past && ["pending", "confirmed"].includes(b.status)
        ? "예정된 시작 시간이 지났습니다. 궁금한 점은 센터에 문의해 주세요."
        : notice;
    return `<li class="lookup-panel"><div class="lookup-line">
      <h3>${escapeText(b.course)}</h3><strong class="lookup-badge ${b.status}">${label}</strong></div>
      <div class="lookup-meta"><span>${when}</span><span>참여 ${b.count}명</span></div>
      <p>${hint}</p></li>`;
  }
  function show(data) {
    const cards = data.bookings.map(card).join("");
    form.reset();
    security.clear();
    intro.hidden = guide.hidden = form.hidden = true;
    list.innerHTML = cards;
    title.textContent = "조회 결과 " + data.bookings.length + "건";
    $("#lookup-more").hidden = !data.hasMore;
    result.hidden = false;
    title.focus({ preventScroll: true });
    window.scrollTo(0, 0);
    expires = Date.now() + 180000;
    timer = setTimeout(expire, 180000);
  }
  function lock(value) {
    busy = value;
    action.disabled = name.readOnly = phone.readOnly = value;
    form.setAttribute("aria-busy", String(value));
    $("button[type=submit] span").textContent = value
      ? "조회 중…"
      : "예약 조회하기";
  }
  function invalid(field, text) {
    message.textContent = text;
    field.focus();
  }
  form.oninput = () => {
    message.textContent = "";
  };
  form.onsubmit = async (e) => {
    e.preventDefault();
    if (busy || form.hidden || !active()) return;
    const visitor = name.value.trim(),
      number = phone.value.trim();
    if (!visitor) return invalid(name, "예약자 이름을 입력해 주세요.");
    if (!/^010[- ]?[0-9]{4}[- ]?[0-9]{4}$/.test(number))
      return invalid(
        phone,
        "010으로 시작하는 휴대전화 번호 11자리를 입력해 주세요.",
      );
    message.textContent = "";
    const proof = security.read();
    if (!proof) return;
    lock(true);
    try {
      const response = await request("/api/lookup", {
        method: "POST",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ visitor, phone: number, proof }),
      });
      const data = await response.json();
      if (!active()) return;
      if (!response.ok) {
        message.textContent =
          data.error || "조회하지 못했습니다. 잠시 후 다시 시도해 주세요.";
        return;
      }
      if (!Array.isArray(data.bookings)) throw Error();
      if (!data.bookings.length) {
        message.textContent =
          "일치하는 온라인 예약이 없습니다. 신청할 때 적은 이름과 휴대전화 번호를 다시 확인해 주세요.";
        return;
      }
      show(data);
    } catch {
      if (active())
        message.textContent =
          "예약을 조회하지 못했습니다. 인터넷 연결을 확인하고 다시 시도해 주세요.";
    } finally {
      if (active()) {
        lock(false);
        if (!form.hidden) security.reset();
      }
    }
  };
  $("#lookup-again").onclick = () => entry();
  window.addEventListener("pagehide", dispose, { once: true });
  document.addEventListener("visibilitychange", expire);
  security.start();
  return dispose;
}
