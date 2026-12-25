// For the pages at /erp. A password never leaves this device: it is turned into a one-way "proof" with 600,000
// rounds of PBKDF2, and only that is sent. The server hashes it once more (worker/erp/auth.ts).
async function proofOf(email, password) {
  const text = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", text.encode(password), "PBKDF2", false, ["deriveBits"]);
  const salt = text.encode("metros-erp:" + email.trim().toLowerCase());
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: 600000 }, key, 256);
  return Array.from(new Uint8Array(bits), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

document.addEventListener("submit", async (event) => {
  const form = event.target;
  if (form.dataset.confirm && !window.confirm(form.dataset.confirm)) return event.preventDefault();
  if (!form.hasAttribute("data-proof")) return;
  event.preventDefault();

  const repeat = form.querySelector("[data-repeat]");
  if (repeat) {
    const first = form.querySelector(`[data-secret="${repeat.dataset.repeat}"]`);
    repeat.setCustomValidity(repeat.value === first.value ? "" : "The two passwords are not the same.");
    if (!repeat.reportValidity()) return;
  }
  form.querySelector("button").disabled = true;
  const email = form.dataset.email || form.elements.email.value;
  for (const input of form.querySelectorAll("[data-secret]")) {
    form.elements[input.dataset.secret].value = await proofOf(email, input.value);
  }
  form.submit(); // does not raise "submit" again
});

document.addEventListener("input", (event) => {
  if (event.target.matches("[data-repeat]")) event.target.setCustomValidity("");
});

// A page brought back with the Back button has working buttons again.
window.addEventListener("pageshow", () => document.querySelectorAll("button").forEach((button) => (button.disabled = false)));
