"use strict";

const $ = selector => document.querySelector(selector);
const icons = {
  home: '<path d="m3 11 9-8 9 8v9H3zM9 20v-6h6v6"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  sparkles: '<path d="M10 3c0 5-2 7-7 7 5 0 7 2 7 7 0-5 2-7 7-7-5 0-7-2-7-7Zm8 10c0 3-1 4-4 4 3 0 4 1 4 4 0-3 1-4 4-4-3 0-4-1-4-4ZM19 3v5m-2.5-2.5h5"/>',
  shield: '<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m-14 5h2m5 0h2"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  arrow: '<path d="m9 5 7 7-7 7"/>',
  send: '<path d="m22 2-7 20-4-9-9-4 20-7ZM11 13l7-7"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>'
};
function icon(name) {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icons[name] + '</svg>';
}
document.querySelectorAll("[data-icon]").forEach(element => {
  element.innerHTML = icon(element.dataset.icon);
});

const catalog = {
  "AC Service": {
    warranty: 30, interval: 60, upkeep: "Pre-summer AC filter check",
    covered: "Cooling drops, drainage leaks or workmanship issues linked to the same servicing visit.",
    excluded: "New electrical faults, unrelated part failures and accidental damage.",
    checklist: "Check whether your selected package includes filter and coil cleaning, drain clearing and a cooling test. Clear access to the unit before the visit, then check airflow and listen for unusual noise.",
    troubleshooting: "If water is dripping indoors, switch the AC off and keep water away from electrical fittings. Note where the drip appears and when it starts. For weak cooling, check Cool mode and clear obstructions around the vents."
  },
  "Plumbing": {
    warranty: 30, interval: 60, upkeep: "Plumbing leak check",
    covered: "Repeat leakage or workmanship issues at the repaired fixture or joint.",
    excluded: "Leaks at other fixtures, new pipe damage and unrelated replacement parts.",
    checklist: "Clear the area around the fixture and show where the leak begins. Before the visit ends, run water and check the repaired joint and drainage.",
    troubleshooting: "For an active leak, close the local shutoff valve if you can reach it safely. Dry the surrounding area and note whether water returns when the tap is on or off."
  },
  "Electrical": {
    warranty: 30, interval: 90, upkeep: "Switchboard inspection",
    covered: "Workmanship faults at the repaired switch, outlet or fitting.",
    excluded: "Faults elsewhere in the circuit, power surges and unrelated components.",
    checklist: "List the affected outlets or switches and clear access to them. Ask the technician to demonstrate the repaired fitting before wrapping up.",
    troubleshooting: "Stop using a fitting that sparks, smells burnt or feels hot. Keep it isolated and ask a qualified electrician to inspect it."
  },
  "Deep Cleaning": {
    warranty: 7, interval: 60, upkeep: "Bathroom deep cleaning refresh",
    covered: "Missed accessible surfaces that were part of the original service checklist.",
    excluded: "New mess, inaccessible areas and marks or stains excluded from the package.",
    checklist: "Before cleaning, move loose items and point out problem areas. Afterwards, check the taps, grout, floor edges, drain and accessible areas around fixtures. Photograph any missed spots.",
    troubleshooting: "Compare the area against the booked checklist. Note the room and surface, and take a clear photo of any residue while it is visible."
  },
  "Pest Control": {
    warranty: 30, interval: 90, upkeep: "Pest control follow-up",
    covered: "Recurrence of the target pest in areas included in the original treatment.",
    excluded: "Other pests, untreated rooms and new entry points.",
    checklist: "Note signs of activity and where they appeared. Ask the technician about preparation, re-entry and when the treated areas can be cleaned.",
    troubleshooting: "Record the time, room and type of activity you observe. Follow the original technician’s instructions about re-entry and cleaning after treatment."
  },
  "Appliance Repair": {
    warranty: 30, interval: 60, upkeep: "Appliance performance check",
    covered: "Repeat faults linked to the original repair or its workmanship.",
    excluded: "Unrelated failures, consumables and accidental damage.",
    checklist: "Record the model, error code and when the fault occurs. Ask the technician to run a normal cycle with you after the repair.",
    troubleshooting: "Note the error code and which cycle triggers it. Stop using the appliance if there is overheating, burning smell or leaking near power."
  },
  "Salon": {
    warranty: 3, interval: 30, upkeep: "Salon upkeep check",
    covered: "Workmanship concerns with the original booked treatment.",
    excluded: "A change of preference and unrelated treatments.",
    checklist: "Confirm the treatment scope, mention known sensitivities and ask for aftercare instructions.",
    troubleshooting: "Stop using a product if it causes irritation. Record the product and when the reaction started."
  }
};

const day = 86_400_000;
const storageKey = "uc-home-care-companion-v1";
const motion = matchMedia("(prefers-reduced-motion: reduce)");
function dateKey(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
}
function shiftDate(key, offset) {
  return new Date(Date.parse(key) + offset * day).toISOString().slice(0, 10);
}
function daysUntil(key) {
  return Math.round((Date.parse(key) - Date.parse(dateKey())) / day);
}
function dateLabel(key) {
  return new Intl.DateTimeFormat("en-IN", {dateStyle:"medium", timeZone:"UTC"}).format(new Date(key));
}
function seed() {
  return [
    {id:"ac-demo", name:"AC Jet-Pump Servicing", category:"AC Service", date:shiftDate(dateKey(),-7), status:"Check-in pending"},
    {id:"clean-demo", name:"Bathroom Deep Cleaning", category:"Deep Cleaning", date:shiftDate(dateKey(),-38), status:"Healthy"}
  ];
}
function loadRecords() {
  try {
    const data = JSON.parse(localStorage.getItem(storageKey));
    if (Array.isArray(data) && data.some(record => record.id === "ac-demo")) return data;
  } catch {}
  return seed();
}
let records = loadRecords();
function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(records));
    return true;
  } catch {
    return false;
  }
}
function escape(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  })[character]);
}
function warranty(record) {
  const expires = shiftDate(record.date, catalog[record.category].warranty);
  const left = Math.max(0, daysUntil(expires));
  return {expires, left, label:left ? left + (left === 1 ? " day left" : " days left") : "Warranty ended"};
}
function upkeepDate(record) {
  return shiftDate(record.date, catalog[record.category].interval);
}
function dueLabel(date) {
  const due = daysUntil(date);
  if (due === 0) return "Due today";
  if (due < 0) return Math.abs(due) + (due === -1 ? " day overdue" : " days overdue");
  return "In " + due + (due === 1 ? " day" : " days");
}
const ideas = [
  {name:"Refrigerator & Microwave Check", category:"Appliance Repair", why:"Check cooling and heating performance before small issues get worse.", checklist:"Note temperature changes, damaged door seals, error codes or unusual noises. Record the model so you can describe the issue during the visit."},
  {name:"Electrical Switchboard Inspection", category:"Electrical", why:"Spot loose sockets and worn switches during routine upkeep.", checklist:"List switches that are loose, intermittent or warm and clear access around the board. Keep affected outlets unused until inspected."},
  {name:"Kitchen Deep Cleaning", category:"Deep Cleaning", why:"Clear buildup around cooking surfaces and frequently used fixtures.", checklist:"Check which counters, exterior appliance surfaces and accessible cabinets are included. Clear the worktops and point out heavy buildup."},
  {name:"AC Performance Check", category:"AC Service", why:"Catch airflow or drainage issues before heavy use.", checklist:catalog["AC Service"].checklist}
];
const expanded = new Set();
let contextRecord;
function renderCheckin() {
  const record = records.find(item => item.id === "ac-demo");
  const healthy = record.status === "Verified healthy";
  const age = -daysUntil(record.date);
  $("#checkin").innerHTML = '<div class="hero-copy"><div class="hero-label">' + icon(healthy ? "check" : "clock") +
    (healthy ? "Check-in complete" : "7-day service check-in") + '</div><h2>' +
    (healthy ? "Glad your AC is cooling well." : "Is your AC cooling smoothly?") + '</h2><p>' +
    (healthy ? "AC Jet-Pump Servicing is marked verified healthy." :
      "It’s been " + age + " days since your AC Jet-Pump Servicing.") +
    '</p><div class="hero-actions">' +
    (healthy ? "" : '<button class="button primary" data-action="healthy">' + icon("check") + ' Yes, working great</button>') +
    '<button class="button outline" data-action="issue">Facing an issue ' + icon("arrow") + '</button></div></div>';
}
function renderMetrics() {
  const items = [
    [records.length,"Completed services","grid","peach"],
    [records.filter(record => warranty(record).left).length,"Active warranties","shield","sage"],
    [records.filter(record => record.remind).length,"Reminders set","calendar","sand"]
  ];
  $("#metrics").innerHTML = items.map(([count,label,symbol,color]) =>
    '<div class="metric"><span class="tile ' + color + '">' + icon(symbol) + '</span><div><b>' + count + '</b><small>' + label + '</small></div></div>'
  ).join("");
}
function render() {
  renderCheckin();
  renderMetrics();
  $("#vault").innerHTML = [...records].sort((a,b) => b.date.localeCompare(a.date)).map(record => {
    const terms = catalog[record.category];
    const coverage = warranty(record);
    const open = expanded.has(record.id);
    return '<article class="record"><div class="record-top"><div class="record-copy"><h3>' + escape(record.name) +
      '</h3><p>' + dateLabel(record.date) + ' · ' + escape(record.status) + '</p></div><span class="pill ' +
      (coverage.left ? "active" : "") + '">' + coverage.label + '</span></div>' +
      '<button class="coverage-toggle" data-action="coverage" data-id="' + record.id +
      '" aria-controls="coverage-' + record.id + '" aria-expanded="' + open + '">' + icon("arrow") + ' What’s covered</button>' +
      '<div id="coverage-' + record.id + '" class="coverage' + (open ? " open" : "") +
      '" aria-hidden="' + !open + '"><div><p><strong>' + terms.warranty + '-day service warranty.</strong> ' +
      terms.covered + '</p><p><strong>Exclusions.</strong> ' + terms.excluded + '</p>' +
      (record.notes ? '<p><strong>Visit notes.</strong> ' + escape(record.notes) + '</p>' : "") + '</div></div></article>';
  }).join("");
  $("#timeline").innerHTML = [...records].sort((a,b) => upkeepDate(a).localeCompare(upkeepDate(b))).map(record =>
    '<div class="timeline-row"><div class="due-copy"><h3>' + catalog[record.category].upkeep + '</h3><p><strong>' +
    dueLabel(upkeepDate(record)) + '</strong> · ' + dateLabel(upkeepDate(record)) + '</p></div><label class="switch">' +
    '<input type="checkbox" role="switch" aria-label="Remind me about ' + escape(record.name) +
    '" data-remind="' + record.id + '"' + (record.remind ? " checked" : "") + '><span>Remind me</span></label></div>'
  ).join("");
  const booked = new Set(records.map(record => record.category));
  const suggestions = [...ideas.filter(item => !booked.has(item.category)), ...ideas.filter(item => booked.has(item.category))].slice(0,2);
  $("#suggestions").innerHTML = suggestions.map(item => '<button class="panel suggestion" data-action="suggest" data-id="' +
    ideas.indexOf(item) + '"><span class="tile peach">' + icon("sparkles") + '</span><span class="suggestion-copy"><strong>' +
    item.name + '</strong><span>' + item.why + '</span></span>' + icon("arrow") + '</button>').join("");
  renderContext();
}

function renderContext() {
  const shown = contextRecord ? [contextRecord] : records.slice(0,2);
  $("#context").innerHTML = '<div class="context-items">' + shown.map(record => '<strong>' + escape(record.name) +
    '</strong><p>' + dateLabel(record.date) + ' · ' + warranty(record).label + '</p>').join("") + '</div>';
}
const routes = {
  discover:"Discover", native:"Native", rewards:"Rewards", tracker:"Home Tracker", care:"UC Care AI", payment:"Payment"
};
let activeRoute;
let transition;
function requestedRoute() {
  const hash = location.hash.slice(1);
  return Object.hasOwn(routes,hash) ? hash : "discover";
}
function applyRoute(route) {
  activeRoute = route;
  Object.keys(routes).forEach(name => { $("#" + name).hidden = name !== route; });
  $(".nav").style.setProperty("--route-index", Object.keys(routes).indexOf(route));
  $(".nav").classList.toggle("checkout-active", route === "payment");
  document.querySelectorAll("[data-route]").forEach(link => {
    if (link.dataset.route === route) link.setAttribute("aria-current","page");
    else link.removeAttribute("aria-current");
  });
  $("#breadcrumb").innerHTML = "My home <span class='chevron'>/</span> " + routes[route];
  window.scrollTo(0,0);
  if (route === "care") scrollMessages();
  document.dispatchEvent(new CustomEvent("app-route", {detail:route}));
}
function route() {
  const next = requestedRoute();
  if (next === activeRoute && !transition) return;
  transition?.skipTransition();
  const order = Object.keys(routes);
  document.documentElement.classList.toggle("to-tracker", order.indexOf(next) < order.indexOf(activeRoute));
  const apply = () => { if (requestedRoute() === next) applyRoute(next); };
  if (activeRoute && document.startViewTransition && !motion.matches) {
    const current = document.startViewTransition(apply);
    transition = current;
    const cleanup = () => { if (transition === current) transition = undefined; };
    current.finished.then(cleanup, cleanup);
  } else {
    const view = $("#" + next);
    apply();
    if (!motion.matches) {
      view.classList.remove("fallback-enter");
      void view.offsetWidth;
      view.classList.add("fallback-enter");
    }
  }
}
window.addEventListener("hashchange", route);
function openCare() {
  if (location.hash !== "#care") location.hash = "care";
}
let toastTimer;
function toast(message) {
  $("#toast").textContent = message;
  $("#toast").classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("#toast").classList.remove("show"),2700);
}

const dialog = $("#dialog");
function sheet(title, contents) {
  $("#dialog-body").innerHTML = '<div class="dialog-head"><h2 id="dialog-title">' + title +
    '</h2><button type="button" class="button close" data-action="close" aria-label="Close">' + icon("close") + '</button></div>' + contents;
  dialog.showModal();
}
function closeSheet() {
  if (dialog.classList.contains("closing")) return;
  if (motion.matches) { dialog.close(); return; }
  dialog.classList.add("closing");
  setTimeout(() => { dialog.close(); dialog.classList.remove("closing"); }, 200);
}
dialog.addEventListener("cancel", event => { event.preventDefault(); closeSheet(); });
dialog.addEventListener("click", event => { if (event.target === dialog) closeSheet(); });
function logSheet() {
  sheet("Log completed service", '<form id="log-form" class="log-form"><label>Category<select name="category">' +
    Object.keys(catalog).map(name => '<option>' + name + '</option>').join("") +
    '</select></label><label>Service name (optional)<input name="name" maxlength="75" placeholder="Kitchen tap repair"></label>' +
    '<label>Completion date<input name="date" type="date" value="' + dateKey() + '" max="' + dateKey() + '" required></label>' +
    '<label>Notes (optional)<textarea name="notes" maxlength="320" rows="2" placeholder="Add anything worth remembering"></textarea></label>' +
    '<div class="dialog-actions"><button class="button outline" type="button" data-action="close">Cancel</button>' +
    '<button class="button primary">Save service</button></div></form>');
}
dialog.addEventListener("submit", event => {
  if (event.target.id !== "log-form") return;
  event.preventDefault();
  if (dialog.classList.contains("closing")) return;
  const fields = new FormData(event.target);
  const category = fields.get("category");
  records.push({
    id:crypto.randomUUID?.() ?? String(Date.now()), category,
    name:fields.get("name").trim() || category, date:fields.get("date"),
    notes:fields.get("notes").trim(), status:"Logged"
  });
  const saved = save();
  render();
  closeSheet();
  toast(saved ? "Service logged. Warranty and timeline updated." : "Service added for this session.");
});

const shownReminders = new Set();
function showDueReminder() {
  const due = records.filter(record => record.remind && daysUntil(upkeepDate(record)) <= 0 && !shownReminders.has(record.id));
  if (!due.length) return;
  due.forEach(record => shownReminders.add(record.id));
  toast(due.length === 1 ? "Upkeep due: " + catalog[due[0].category].upkeep : due.length + " maintenance reminders are due.");
}
$("#timeline").addEventListener("change", event => {
  const record = records.find(item => item.id === event.target.dataset.remind);
  if (!record) return;
  record.remind = event.target.checked;
  shownReminders.delete(record.id);
  const saved = save();
  renderMetrics();
  toast(record.remind ? (saved ? "In-app reminder set for " + dateLabel(upkeepDate(record)) : "Reminder set for this session.") : "Reminder turned off.");
  if (record.remind && daysUntil(upkeepDate(record)) <= 0) showDueReminder();
});
document.addEventListener("visibilitychange", () => { if (!document.hidden) showDueReminder(); });

const starterTexts = [
  "Check my AC warranty coverage",
  "My AC is leaking after service",
  "What should I check after deep cleaning?",
  "Help me prepare a UC complaint summary"
];
$("#prompts").innerHTML = starterTexts.map((text,index) =>
  '<button type="button" class="button outline" data-action="prompt" data-id="' + index + '">' + text + '</button>').join("");
const messages = $("#messages");
function scrollMessages() {
  messages.scrollTo({top:messages.scrollHeight,behavior:"instant"});
}
async function copySummary(summary, success = "Copied!") {
  try {
    await navigator.clipboard.writeText(summary);
  } catch {
    const field = document.createElement("textarea");
    field.value = summary;
    field.style.position = "fixed";
    field.style.opacity = "0";
    document.body.append(field);
    field.select();
    let copied = false;
    try { copied = document.execCommand("copy"); } catch {}
    field.remove();
    if (!copied) { toast("Select the summary text to copy it."); return; }
  }
  toast(success);
}
function message(text, user = false, issue = false) {
  const bubble = document.createElement("div");
  bubble.className = user ? "bubble mine" : "bubble";
  bubble.textContent = text;
  if (issue) {
    const copy = document.createElement("button");
    copy.className = "button outline";
    copy.textContent = "Copy Summary for UC Help Center";
    copy.addEventListener("click", () => copySummary(text));
    bubble.append(copy);
  }
  messages.append(bubble);
  scrollMessages();
}
function detect(text) {
  if (/\b(ac|air condition\w*|cooling)\b/.test(text)) return "AC Service";
  if (/cleaning|grout|deep clean/.test(text)) return "Deep Cleaning";
  if (/plumb|faucet|\btap\b|pipe|drain|toilet/.test(text)) return "Plumbing";
  if (/electric|switchboard|socket|outlet|wiring/.test(text)) return "Electrical";
  if (/pest|roach|termite|ant infestation/.test(text)) return "Pest Control";
  if (/appliance|fridge|refrigerator|microwave|dishwasher|washing machine/.test(text)) return "Appliance Repair";
  if (/salon|haircut|facial/.test(text)) return "Salon";
}
function lookup(text, category) {
  return records.find(record => text.includes(record.name.toLowerCase())) ||
    records.filter(record => record.category === category).sort((a,b) => b.date.localeCompare(a.date))[0];
}
function coverageText(record) {
  const status = warranty(record);
  return record.name + " · " + status.label +
    (status.left ? " (through " + dateLabel(status.expires) + ")" : " (" + dateLabel(status.expires) + ")") + " in your Home Tracker.";
}
let issueDraft;
function answer(input) {
  message(input,true);
  const text = input.toLowerCase();
  const category = detect(text);
  const found = lookup(text,category);
  if (issueDraft) {
    if (text === "cancel") {
      issueDraft = undefined;
      message("Draft cleared. What would you like help with?");
    } else if (!issueDraft.service) {
      issueDraft.record = found;
      issueDraft.service = found?.name || input;
      message("What went wrong? Include what you noticed after the visit.");
    } else if (!issueDraft.description) {
      issueDraft.description = input;
      message("When did the issue first start?");
    } else {
      const status = issueDraft.record ? warranty(issueDraft.record).label + " (Home Tracker)" : "Unknown. Check the service receipt.";
      message("UC Help Center Issue Card\n\nService: " + issueDraft.service + "\nWarranty: " + status +
        "\nIssue: " + issueDraft.description + "\nStarted: " + input,false,true);
      issueDraft = undefined;
    }
    return;
  }
  if (/complaint|summary|ticket|unresolved|still (leak|broken|not |happening)/.test(text)) {
    const record = found || (!category ? contextRecord : undefined);
    issueDraft = {record, service:record?.name};
    message(record ? "I can draft this for " + record.name + ". What went wrong? Type “cancel” to stop." :
      "Which service is the issue about? Type “cancel” to stop.");
    return;
  }
  if (found) { contextRecord = found; renderContext(); }
  const record = found || (!category ? contextRecord : undefined);
  const topic = category || record?.category;
  const details = catalog[topic];
  if (/warranty|coverage|covered/.test(text)) {
    message(details ? (record ? coverageText(record) + "\n\n" : "I couldn’t find a logged " + topic + " visit.\n\n") +
      "Service coverage: " + details.covered + "\nExclusions: " + details.excluded + "\nCheck your receipt for the actual terms." :
      "Which service should I look up in your Home Tracker?");
  } else if (details && /leak|drip|facing an issue|not (cool|work|drain)|spark|burnt|issue|problem/.test(text)) {
    message((record ? coverageText(record) + "\n\n" : "") + details.troubleshooting +
      "\n\nIf the issue continues, ask me to prepare a complaint summary.");
  } else if (details && (category || /check|before|after|during|included|prepare/.test(text))) {
    message(topic + " checklist\n\n" + details.checklist);
  } else if (/book|pay|appointment/.test(text)) {
    message("I can help you choose a service or prepare a checklist. Which home issue are you trying to solve?");
  } else {
    message("I can help with Urban Company service checklists, tracker warranties and support summaries. Tell me which home service you need help with.");
  }
}
$("#composer").addEventListener("submit", event => {
  event.preventDefault();
  const input = $("#message");
  const text = input.value.trim();
  if (!text) return;
  input.value = "";
  answer(text);
});

document.addEventListener("pointerdown", event => {
  const button = event.target.closest(".button");
  if (!button || motion.matches || event.button !== 0) return;
  const bounds = button.getBoundingClientRect();
  const ripple = document.createElement("span");
  ripple.className = "ripple";
  ripple.style.left = event.clientX - bounds.left + "px";
  ripple.style.top = event.clientY - bounds.top + "px";
  ripple.style.setProperty("--spread", Math.ceil(Math.hypot(bounds.width,bounds.height) / 5));
  button.append(ripple);
  ripple.addEventListener("animationend", () => ripple.remove(),{once:true});
});
document.addEventListener("click", event => {
  const control = event.target.closest("[data-action]");
  if (!control) return;
  const id = control.dataset.id;
  switch (control.dataset.action) {
    case "log": logSheet(); break;
    case "close": closeSheet(); break;
    case "healthy": {
      records.find(record => record.id === "ac-demo").status = "Verified healthy";
      save();
      render();
      $("#checkin [data-action=issue]").focus({preventScroll:true});
      toast("AC check-in saved. Glad it’s working well.");
      break;
    }
    case "coverage": {
      const open = !expanded.has(id);
      if (open) expanded.add(id);
      else expanded.delete(id);
      control.setAttribute("aria-expanded",open);
      const panel = document.getElementById("coverage-" + id);
      panel.classList.toggle("open", open);
      panel.setAttribute("aria-hidden", !open);
      break;
    }
    case "issue": {
      issueDraft = undefined;
      contextRecord = records.find(record => record.id === "ac-demo");
      renderContext();
      message("I’m facing an issue after AC Jet-Pump Servicing.",true);
      message(coverageText(contextRecord) + "\n\nService coverage includes repeat cooling or drainage issues linked to the original visit. What are you noticing: weak cooling, a water leak, or something else?");
      openCare();
      break;
    }
    case "prompt": answer(starterTexts[Number(id)]); break;
    case "suggest": {
      const suggestion = ideas[Number(id)];
      sheet(suggestion.name, '<p>' + suggestion.why + '</p><h3 class="sheet-subtitle">Service checklist</h3><p>' +
        suggestion.checklist + '</p><div class="dialog-actions"><button class="button primary" data-action="ask-idea" data-id="' +
        id + '">Ask UC Care AI</button></div>');
      break;
    }
    case "ask-idea": {
      const suggestion = ideas[Number(id)];
      issueDraft = undefined;
      contextRecord = lookup("",suggestion.category);
      renderContext();
      message("What’s included in " + suggestion.name + "?",true);
      message(suggestion.checklist);
      closeSheet();
      openCare();
      break;
    }
  }
});

const hero = $("#checkin");
hero.addEventListener("pointermove", event => {
  if (event.pointerType !== "mouse" || motion.matches) return;
  const box = hero.getBoundingClientRect();
  hero.style.setProperty("--px",((event.clientX - box.left) / box.width - .5) * 12 + "px");
  hero.style.setProperty("--py",((event.clientY - box.top) / box.height - .5) * 10 + "px");
});
hero.addEventListener("pointerleave", () => { hero.style.removeProperty("--px"); hero.style.removeProperty("--py"); });
$("#today").textContent = dateLabel(dateKey());
render();
message("Hi, I’m UC Care AI. I can look up a logged warranty, help you troubleshoot or turn an unresolved issue into a summary for the Help Center.");
route();
showDueReminder();

