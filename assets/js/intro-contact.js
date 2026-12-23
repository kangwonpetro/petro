"use strict";
(() => {
const copy = {
  "unavailable": "문의 전송 서비스를 사용할 수 없습니다. / Inquiry service unavailable.",
  "sending": "문의 내용을 전송하고 있습니다. / Sending your inquiry…",
  "limit": "전송 한도에 도달했습니다. 잠시 후 다시 시도해 주세요. / Submission limit reached. Please try again later.",
  "failed": "문의 전송이 완료되지 않았습니다. 입력 내용을 확인해 주세요. / Submission failed. Please check your information.",
  "success": "문의가 접수되었습니다. 담당자의 답변을 기다려 주세요. / Your inquiry has been received.",
  "unknown": "전송 결과를 확인하지 못했습니다. 중복 전송을 피하려면 연구실에 접수 여부를 확인해 주세요. / Submission could not be confirmed. Please contact the lab before resending."
};
const form = document.querySelector("#lab-inquiry-form");
const status = document.querySelector("#lab-inquiry-status");
const submit = form?.querySelector("button[type=submit]");
if (!form || !status || !submit) return;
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
  submit.textContent = "Sending…";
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

})();
