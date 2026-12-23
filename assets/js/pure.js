"use strict";
const navToggle = document.querySelector(".nav-toggle");
const nav = document.querySelector("#site-nav");
function closeNav() {
  nav.classList.remove("is-open");
  navToggle.setAttribute("aria-expanded", "false");
}
navToggle.addEventListener("click", () => {
  const opened = nav.classList.toggle("is-open");
  navToggle.setAttribute("aria-expanded", String(opened));
});
nav.addEventListener("click", (event) => { if (event.target.closest("a")) closeNav(); });
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && nav.classList.contains("is-open")) { closeNav(); navToggle.focus(); }
});
document.querySelector("#hide-preview")?.addEventListener("click", () => {
  document.querySelector(".preview-note").hidden = true;
});

// Links work without JavaScript; when possible, retain the currently visible section.
document.querySelectorAll("[data-language-target]").forEach((link) => {
  link.addEventListener("click", () => {
    const header = document.querySelector(".site-header");
    const top = header?.getBoundingClientRect().bottom || 0;
    const bottom = window.innerHeight;
    const sections = [...document.querySelectorAll("main > section[id]")];
    let best = null;
    let maxVisible = 0;
    for (const section of sections) {
      const rect = section.getBoundingClientRect();
      const visible = Math.max(0, Math.min(rect.bottom, bottom) - Math.max(rect.top, top));
      if (visible > maxVisible) { best = section; maxVisible = visible; }
    }
    const target = new URL(link.getAttribute("href"), window.location.href);
    if (best && best.id !== "home") target.hash = best.id;
    else target.hash = "";
    link.href = target.href;
  });
});
const english = document.documentElement.lang === "en";
const copy = english ? {
  unavailable: "The inquiry service is unavailable. Please contact the lab directly.",
  sending: "Sending your inquiry…",
  button: "Sending…",
  limit: "The submission limit has been reached. Please try again later or contact the lab by email.",
  failed: "Your inquiry could not be submitted. Please review your information or contact the lab by email.",
  success: "Your inquiry has been received. Please wait for a response from our team.",
  unknown: "We could not confirm submission. To avoid sending duplicates, please contact the lab to confirm receipt."
} : {
  unavailable: "문의 전송 서비스를 사용할 수 없습니다. 연구실 연락처로 직접 문의해 주세요.",
  sending: "문의 내용을 전송하고 있습니다.",
  button: "전송 중…",
  limit: "전송 한도에 도달했습니다. 잠시 후 다시 시도하거나 담당 이메일로 문의해 주세요.",
  failed: "문의 전송이 완료되지 않았습니다. 입력 내용을 확인하거나 담당 이메일로 직접 문의해 주세요.",
  success: "문의가 접수되었습니다. 담당자의 답변을 기다려 주세요.",
  unknown: "전송 결과를 확인하지 못했습니다. 중복 전송을 피하려면 담당 이메일로 접수 여부를 확인해 주세요."
};

const form = document.querySelector("#qc-form");
const status = document.querySelector("#qc-status");
const submit = form.querySelector("button[type=submit]");
const endpoint = form.dataset.endpoint.trim();
const allowedEndpoint = /^https:\/\/formspree\.io\/f\/[a-zA-Z0-9]+$/.test(endpoint);
let sending = false;
function showStatus(message, kind = "") {
  status.textContent = message;
  status.className = "form-status" + (kind ? " " + kind : "");
}
if (allowedEndpoint && form.getAttribute("action") === endpoint) {
  submit.disabled = false;
  showStatus("");
} else {
  showStatus(copy.unavailable, "error");
}
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!allowedEndpoint || form.getAttribute("action") !== endpoint || sending) return;
  const name = form.elements.name;
  const message = form.elements.message;
  name.value = name.value.trim();
  message.value = message.value.trim();
  if (!form.reportValidity()) return;
  if (form.elements._gotcha?.value) return;
  sending = true;
  submit.disabled = true;
  showStatus(copy.sending);
  const previousText = submit.textContent;
  submit.textContent = copy.button;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      body: new FormData(form),
      headers: { Accept: "application/json" },
      signal: controller.signal,
      credentials: "omit",
      redirect: "error"
    });
    let result;
    try { result = await response.json(); } catch (_) { result = null; }
    if (!response.ok || !result || result.ok === false || Boolean(result.errors?.length)) {
      if (response.status === 429) showStatus(copy.limit, "error");
      else showStatus(copy.failed, "error");
      return;
    }
    form.reset();
    showStatus(copy.success, "success");
  } catch (_) {
    showStatus(copy.unknown, "error");
  } finally {
    clearTimeout(timeout);
    sending = false;
    submit.disabled = false;
    submit.textContent = previousText;
  }
});
