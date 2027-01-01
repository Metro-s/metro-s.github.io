// For the pages at /erp: signing in, the menu on a small screen, and the totals of a new invoice or receipt.
// A password never leaves this device: it is turned into a one-way "proof" with 600,000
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
  // A second press while the first is on its way does nothing, so nothing is made twice.
  if (form.dataset.busy) return event.preventDefault();
  if (form.dataset.confirm && !window.confirm(form.dataset.confirm)) return event.preventDefault();
  if (!form.hasAttribute("data-proof")) {
    form.dataset.busy = "1";
    return;
  }
  event.preventDefault();

  const repeat = form.querySelector("[data-repeat]");
  if (repeat) {
    const first = form.querySelector(`[data-secret="${repeat.dataset.repeat}"]`);
    repeat.setCustomValidity(repeat.value === first.value ? "" : "The two passwords are not the same.");
    if (!repeat.reportValidity()) return;
  }
  const button = form.querySelector("button");
  button.disabled = true;
  button.dataset.busy = "1";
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
window.addEventListener("pageshow", () => {
  for (const form of document.forms) delete form.dataset.busy;
  for (const button of document.querySelectorAll("button[data-busy]")) button.disabled = false;
});

// The menu on a small screen: its button opens it; the button, the shade beside it and Escape close it.
function menu(open) {
  document.body.classList.toggle("menu-open", open);
  document.querySelector("button[data-menu]")?.setAttribute("aria-expanded", String(open));
}
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") menu(false);
});

// The lines of a new invoice or receipt, and a client's monthly fees, totalled as they are typed. The server adds
// them up again when it saves; these figures are only there to check before pressing the button.
const senOf = (text) => {
  const typed = text.trim().replace(/^rm\s*/i, "");
  if (!/^(\d+|\d{1,3}(,\d{3})+)(\.\d{1,2})?$/.test(typed)) return null;
  const [ringgit, sen = ""] = typed.replaceAll(",", "").split(".");
  return Number(ringgit) * 100 + Number(sen.padEnd(2, "0"));
};
const rmOf = (sen) => `RM ${Math.floor(sen / 100).toLocaleString("en-US")}.${String(sen % 100).padStart(2, "0")}`;

function addUp(form) {
  let total = 0;
  for (const line of form.querySelectorAll("[data-line]")) {
    // A monthly fee has no quantity and no amount of its own to show.
    const typed = line.querySelector('[name="qty"]')?.value.trim() ?? "";
    const quantity = typed === "" ? 1 : /^[1-9]\d{0,3}$/.test(typed) ? Number(typed) : null;
    const price = senOf(line.querySelector('[name="price"], [name="fee_amount"]').value);
    const amount = quantity === null || price === null ? null : quantity * price;
    const shown = line.querySelector("[data-amount]");
    if (shown) shown.textContent = amount === null ? "–" : rmOf(amount);
    total += amount ?? 0;
  }
  form.querySelector("[data-total]").textContent = rmOf(total);
}

document.addEventListener("click", (event) => {
  if (event.target.closest("[data-menu]")) return menu(!document.body.classList.contains("menu-open"));

  const form = event.target.closest("form[data-lines]");
  if (!form) return;
  const body = form.querySelector("[data-lines-body]");
  if (event.target.closest("[data-add-line]")) {
    body.append(form.querySelector("[data-line-template]").content.cloneNode(true));
    body.lastElementChild.querySelector("input").focus();
  }
  const remove = event.target.closest("[data-remove-line]");
  if (remove) {
    const line = remove.closest("[data-line]");
    if (body.children.length > 1) line.remove();
    else line.querySelectorAll("input, select").forEach((input) => (input.value = input.dataset.blank ?? ""));
  }
  addUp(form);
});

document.addEventListener("input", (event) => {
  const form = event.target.closest("form[data-lines]");
  if (!form) return;
  if (event.target.closest("[data-lines-body], textarea")) form.dataset.typed = "1";
  addUp(form);
});

// Choosing who is paying fills in their monthly fee, unless something has been typed already.
document.addEventListener("change", (event) => {
  const pick = event.target.closest("select[data-client-pick]");
  if (pick && pick.value && !pick.form.dataset.typed) location.assign(`/erp/receipts/new?client=${encodeURIComponent(pick.value)}`);
});
document.querySelectorAll("form[data-lines]").forEach(addUp);
