// One login with Smart ERP. Smart ERP opens this app with a one-time code after the #, which we swap for a normal login.
// The app's own login screen keeps working as before.
const KEY = "smartErpHome";

// Read the code once, as the page loads, and take it out of the address bar straight away.
const code = (/^#sso=([\w-]+\.[\w-]+)$/.exec(window.location.hash) || [])[1] || null;
if (code) window.history.replaceState(null, "", window.location.pathname + window.location.search);

export const erpPending = !!code;

let once = null; // the code works only once, so never send it twice
export function erpLogin() {
  if (!once) once = (async () => {
    let from = "";
    try { from = new URL(document.referrer).origin; } catch { /* opened some other way */ }
    let d;
    try {
      const r = await fetch("/api/auth/erp", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code, from }) });
      d = await r.json();
    } catch { d = { error: "Connection problem. Please try again." }; }
    if (d.home) { try { sessionStorage.setItem(KEY, d.home); } catch { /* storage may be blocked */ } }
    return d;
  })();
  return once;
}

// Address of Smart ERP if this tab was opened from it, otherwise "".
export function erpHome() {
  try { const v = sessionStorage.getItem(KEY) || ""; return /^https:\/\/[a-z0-9.-]+$/.test(v) ? v : ""; } catch { return ""; }
}
