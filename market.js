"use strict";

const marketPaths = {
  discover:'<circle cx="12" cy="12" r="9"/><path d="m15 9-2 4-4 2 2-4 4-2z"/>',
  native:'<rect x="6" y="3" width="12" height="18" rx="3"/><path d="M6 14h12m-8 3h4"/><circle cx="12" cy="8" r="1"/>',
  rewards:'<path d="M3 8h18v4H3zM5 12v8h14v-8M12 8v12m0-12H8a3 3 0 1 1 3-3zm0 0h4a3 3 0 1 0-3-3z"/>',
  pin:'<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="2.5"/>',
  cart:'<path d="M2 3h3l3 12h11l3-8H6"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/>',
  search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>'
};
function marketIcon(name) {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + marketPaths[name] + '</svg>';
}
document.querySelectorAll("[data-market-icon]").forEach(element => {
  element.innerHTML = marketIcon(element.dataset.marketIcon);
});

const groups = [
  ["cleaning","Home cleaning","bathroom","Bathrooms, floors and furnishings"],
  ["salon","Salon for women","salon","Hair and beauty at home"],
  ["men","Massage for men","massage-men","Unwind or ease tight muscles"],
  ["women","Spa for women","massage-women","A quiet reset at home"],
  ["paint","Painting & waterproofing","painting","Walls, finishes and damp areas"],
  ["repair","Appliance repair","repair","Water purifiers and ACs"]
];
const services = [
  ["bathroom","Intense bathroom cleaning","cleaning","bathroom",499,"4.81","9.7M","60 min","Tile and grout scrubbing, fixture cleaning and a floor rinse."],
  ["sofa","Sofa cleaning","cleaning","sofa",649,"4.86","585K","45 min","Fabric vacuuming, spot treatment and upholstery extraction."],
  ["home-clean","Furnished apartment deep cleaning","cleaning","floor",3999,"4.78","1.1M","3 hr 45 min","Room-by-room surface cleaning, machine floor scrubbing and dust removal."],
  ["dining","Dining table & chairs cleaning","cleaning","dining",449,"4.83","49.6K","40 min","Clean accessible surfaces, chair frames and suitable upholstery."],
  ["kitchen","Bathroom & kitchen deep clean","cleaning","bathroom",1199,"4.82","89K","2 hr","Degrease kitchen surfaces and scrub bathroom tiles and fixtures."],
  ["hair","Hair styling & blow-dry","salon","salon",799,"4.84","26K","50 min","Hair preparation, blow-dry and styling suited to your hair type."],
  ["facial","Hydrating facial","salon","salon",1099,"4.79","18K","55 min","Consultation, gentle cleansing and hydration for a chosen skin type."],
  ["deep-men","Deep tissue massage for men","men","massage-men",1429,"4.83","207K","60 min","A focused session using pressure tailored to your comfort."],
  ["swedish-men","Swedish stress relief massage","men","massage-men",1299,"4.81","141.6K","60 min","A lighter full-body relaxation massage. Discuss pressure and any sensitive areas first."],
  ["swedish-women","Swedish relaxation massage","women","massage-women",1319,"4.81","341K","60 min","Slow strokes and gentle pressure for a relaxing spa session."],
  ["deep-women","Deep tissue massage for women","women","massage-women",1499,"4.85","105K","60 min","A focused massage session with pressure adjusted to your preference."],
  ["paint-room","Room painting consultation","paint","painting",299,"4.80","12K","45 min","Review wall condition, estimate area and discuss finish options."],
  ["damp","Waterproofing inspection","paint","painting",399,"4.79","8K","45 min","Inspect damp patches and discuss next steps based on the source of moisture."],
  ["filter","Water purifier service & installation","repair","repair",299,"4.80","350.5K","75 min","Inspect fittings and check water flow. Confirm filter compatibility before replacement."],
  ["ac-jet","AC jet-pump servicing","repair","living-room",599,"4.84","620K","60 min","Clean accessible filters and coils, check drainage and test airflow."]
];
const products = [
  ["m2","Native M2 Pro","Water purifiers","purifier-a",18699,"4.83","144.7K","RO purification","Illustrative model with battery backup and filter-status monitoring."],
  ["m1","Native M1 Pro","Water purifiers","purifier-b",16699,"4.85","17.3K","RO purification","Illustrative model with filter-status monitoring and a compact enclosure."],
  ["m1-core","Native M1","Water purifiers","purifier-b",15499,"4.86","17K","RO purification","Illustrative standard configuration for small kitchens."],
  ["ultra","Native Lock Ultra","Smart door locks","lock-a",23999,"4.66","3.1K","Fingerprint + PIN","Illustrative premium configuration with app access and multiple unlock methods."],
  ["lock-pro","Native Lock Pro","Smart door locks","lock-b",18499,"4.73","5.6K","PIN + app access","Illustrative keypad and lever configuration. Check door compatibility before installation."]
];
const entries = new Map([...services,...products].map(item => [item[0],item]));
const money = amount => "₹" + amount.toLocaleString("en-IN");
const art = name => name === "living-room" ? "living-room.webp" : "catalog/" + name + ".webp";
const cartKey = "uc-market-cart-v1";
const locationKey = "uc-market-location-v1";
function readMarket(key,fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
function saveMarket(key,value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}
const cart = new Map(Object.entries(readMarket(cartKey,{})).filter(([id,count]) => entries.has(id) && Number.isInteger(count) && count > 0));
let filter = "all";
let spotlightIndex = 0;
const spotlight = [
  ["home-clean","A fresh start for every room","Deep cleaning for lived-in homes.","living-room"],
  ["paint-room","Give your walls a new finish","Explore painting and waterproofing.","painting"],
  ["swedish-women","Take time to unwind","Explore at-home spa sessions.","massage-women"]
];
const groupName = id => groups.find(group => group[0] === id)?.[1] ?? "All services";
const getItems = ids => ids.map(id => entries.get(id));
function detailButton(item, className = "") {
  return '<button class="' + className + '" data-shop="detail" data-item="' + item[0] + '">' + escape(item[1]) + '</button>';
}
function quantities(id, count) {
  if (!count) return '<button class="button outline add" data-shop="add" data-item="' + id + '">Add ' + icon("plus") + '</button>';
  return '<div class="stepper"><button data-shop="remove" data-item="' + id + '" aria-label="Remove one ' + escape(entries.get(id)[1]) +
    '">−</button><b>' + count + '</b><button data-shop="add" data-item="' + id + '" aria-label="Add one ' + escape(entries.get(id)[1]) + '">+</button></div>';
}
function card(item) {
  return '<article class="market-card"><div class="market-image"><button class="image-button" data-shop="detail" data-item="' + item[0] +
    '" aria-label="View ' + escape(item[1]) + '"><img src="' + art(item[3]) + '" alt="" loading="lazy"></button><div class="card-quantity" data-quantity="' +
    item[0] + '">' + quantities(item[0],cart.get(item[0])) + '</div></div><h3>' + detailButton(item,"card-title") +
    '</h3><p class="metadata"><span class="star">★</span> ' + item[5] + ' (' + item[6] + ') <span>·</span> ' + item[7] +
    '</p><p class="price"><small>From</small> ' + money(item[4]) + '</p></article>';
}
function section(title,description,items,group = "") {
  return '<section class="market-section"><header class="market-section-head"><div><h2>' + title + '</h2><p>' + description +
    '</p></div><div class="section-controls">' + (group ? '<button class="text-button" data-shop="filter" data-item="' + group + '">See all ' + icon("arrow") + '</button>' : '') +
    (items.length > 3 ? '<button class="shelf-arrow" data-shop="shelf-back" aria-label="Scroll left">‹</button><button class="shelf-arrow" data-shop="shelf-next" aria-label="Scroll right">›</button>' : '') +
    '</div></header><div class="shelf">' + items.map(card).join("") + '</div></section>';
}
function renderSpotlight() {
  const target = $("#spotlight");
  if (!target) return;
  const [id,title,description,photo] = spotlight[spotlightIndex];
  target.innerHTML = '<div class="spotlight-slide" style="--spotlight-image:url(' + art(photo) +
    ')"><div class="spotlight-copy"><span>In the spotlight</span><h1>' + title + '</h1><p>' + description +
    '</p><button class="button primary" data-shop="detail" data-item="' + id + '">Explore service ' + icon("arrow") +
    '</button></div></div><div class="spotlight-controls" aria-label="Spotlight slides">' + spotlight.map((slide,index) =>
      '<button data-shop="slide" data-item="' + index + '" aria-label="Show ' + slide[1] + '" aria-pressed="' + (spotlightIndex === index) + '"></button>'
    ).join("") + '</div>';
}
function curation(title,description,ids) {
  return '<section class="market-section"><header class="market-section-head"><div><h2>' + title + '</h2><p>' + description +
    '</p></div></header><div class="curations">' + getItems(ids).map(item =>
      '<button class="curation" style="--curation-image:url(' + art(item[3]) + ')" data-shop="detail" data-item="' + item[0] +
      '"><span>' + item[1] + '</span>' + icon("arrow") + '</button>').join("") + '</div></section>';
}
function renderDiscovery() {
  const query = $("#service-search").value.trim().toLowerCase();
  const target = $("#discovery-content");
  if (query || filter !== "all") {
    const items = services.filter(item => (["all","browse"].includes(filter) || item[2] === filter) &&
      [item[1],groupName(item[2]),item[8]].some(part => part.toLowerCase().includes(query)));
    target.innerHTML = '<section class="market-section results"><header class="market-section-head"><div><h1>' +
      (query ? "Search results" : groupName(filter)) + '</h1><p>' + items.length + (items.length === 1 ? " service" : " services") +
      '</p></div><button class="text-button" data-shop="reset">Back to Discover</button></header>' +
      (items.length ? '<div class="shelf results-grid">' + items.map(card).join("") + '</div>' :
        '<p class="empty">Try a broader term like “cleaning”, “AC” or “massage”.</p>') + '</section>';
    prepareCarousels(target);
    return;
  }
  target.innerHTML = '<article id="spotlight" class="spotlight" aria-label="Service spotlight"></article>' +
    '<section class="market-section"><header class="market-section-head"><div><h2>Explore services</h2><p>Sample prices, ratings and durations</p></div><button class="text-button" data-shop="filter" data-item="browse">All services ' + icon("arrow") + '</button></header><div class="category-grid">' +
    groups.map(([id,title,image]) => '<button class="category" data-shop="filter" data-item="' + id + '"><img src="' + art(image) +
      '" alt="" loading="lazy"><span>' + title + '</span></button>').join("") + '</div></section>' +
    '<a class="native-shortcut" href="#native"><img src="' + art("purifier-a") + '" alt=""><span><strong>Native smart products</strong><small>Water purifiers and smart door locks</small></span>' + icon("arrow") + '</a>' +
    section("Most booked services","Popular choices across the catalog",getItems(["bathroom","sofa","swedish-women","home-clean","filter","dining"])) +
    curation("New and noteworthy","More ways to look after yourself and your home",["kitchen","paint-room","hair","filter"]) +
    curation("Thoughtful curations","Explore a service by what you need",["sofa","deep-men","home-clean"]) +
    curation("For a deeper clean","From machine floor scrubbing to bathroom tile care",["home-clean","bathroom","kitchen"]) +
    section("Cleaning essentials","Furnishings, fixtures and floors",services.filter(item => item[2] === "cleaning"),"cleaning") +
    section("Salon for women","Hair and beauty at home",services.filter(item => item[2] === "salon"),"salon") +
    section("Spa for women","Relax and unwind at home",services.filter(item => item[2] === "women"),"women") +
    section("Appliance repair","Keep your everyday equipment running",services.filter(item => item[2] === "repair"),"repair") +
    section("Painting & waterproofing","Plan your next wall refresh",services.filter(item => item[2] === "paint"),"paint") +
    section("Massage for men","Find a session that suits you",services.filter(item => item[2] === "men"),"men") +
    '<section class="market-banner care-banner"><div><h2>Keep track after every visit.</h2><p>See completed services, warranty coverage and reminders in your Home Tracker.</p><a class="button primary" href="#tracker">Open Home Tracker ' + icon("arrow") + '</a></div></section>';
  renderSpotlight();
  prepareCarousels(target);
}
function renderNative() {
  $("#native").innerHTML = '<section class="market-banner native-banner"><div><h1>Native smart products</h1><p>Explore water purifiers and smart door locks.</p><button class="button primary" data-shop="compare">Compare models ' + icon("arrow") +
    '</button></div><img src="' + art("purifier-a") + '" alt=""></section><div class="product-jumps"><button data-shop="jump" data-item="purifiers">Water purifiers ' + icon("arrow") +
    '</button><button data-shop="jump" data-item="locks">Smart door locks ' + icon("arrow") + '</button></div>' +
    section("Featured products","Browse purifiers and smart locks",getItems(["ultra","m2","m1"])) +
    '<div id="purifiers">' + section("Water purifiers","Compare sizes and features for your kitchen",products.filter(item => item[2] === "Water purifiers")) +
    '</div><button class="compare-row" data-shop="compare">Compare all models ' + icon("arrow") + '</button><div id="locks">' +
    section("Smart door locks","Choose how you want to unlock your door",products.filter(item => item[2] === "Smart door locks")) + '</div>';
  $("#native .product-jumps").insertAdjacentHTML("beforeend", '<button class="carousel-toggle" type="button" data-shop="toggle-carousel" aria-pressed="false">Pause slides</button>');
  prepareCarousels($("#native"));
}
function renderRewards() {
  $("#rewards").innerHTML = '<section class="market-banner rewards-banner"><div><div class="gift-mark">' + marketIcon("rewards") +
    '</div><h1>Invite a friend</h1><p>Share Home Care Companion with someone who could use it.</p><button class="button primary" data-shop="share">Share invite</button> <button class="button outline" data-shop="invite">Copy link</button> <button class="button outline" data-shop="email-invite">Invite by email</button></div></section>' +
    '<section class="market-section rewards-info"><h2>How it works</h2><ol><li>Copy or share your invite link.</li><li>Your friend can open the service catalog and Home Tracker.</li></ol>' +
    '<h2>Frequently asked questions</h2><details><summary>What can a friend try?</summary><p>Browse services and products, build a cart and explore the tracker and assistant.</p></details>' +
    '<details><summary>Does this invite earn a reward?</summary><p>Sharing the link carries no wallet credit or redeemable reward.</p></details></section>';
}

const cartDock = $("#cart-dock");
const search = $("#service-search");
const initialLocations = ["Chandigarh Airport Area","Sector 17, Chandigarh","Mohali","Panchkula","New Delhi","Bengaluru"];
$("#location-name").textContent = readMarket(locationKey,initialLocations[0]);
function updateCart() {
  const count = [...cart.values()].reduce((total,quantity) => total + quantity,0);
  $("#bag-count").textContent = count;
  $(".cart-shortcut").setAttribute("aria-label", "Open cart, " + count + (count === 1 ? " item" : " items"));
  $("#cart-copy").textContent = count + (count === 1 ? " item in your cart" : " items in your cart");
  cartDock.hidden = !count || !["discover","native"].includes(activeRoute);
  document.querySelectorAll("[data-quantity]").forEach(node => {
    const id = node.dataset.quantity;
    const focused = node.contains(document.activeElement) ? document.activeElement.dataset.shop : "";
    node.innerHTML = quantities(id,cart.get(id));
    if (node.closest("[data-carousel-copy]")) node.querySelectorAll("button").forEach(button => { button.tabIndex = -1; });
    if (focused) (node.querySelector('[data-shop="' + focused + '"]') || node.querySelector("button"))?.focus({preventScroll:true});
  });
}
function cartContents() {
  if (!cart.size) return '<p class="empty">Your cart is empty. Add services or products to review them here.</p>';
  const total = [...cart].reduce((sum,[id,count]) => sum + entries.get(id)[4] * count,0);
  return '<div class="cart-items">' + [...cart].map(([id,count]) => {
    const item = entries.get(id);
    return '<div class="cart-line"><img src="' + art(item[3]) + '" alt=""><div><strong>' + item[1] +
      '</strong><p>' + money(item[4] * count) + '</p></div>' + quantities(id,count) + '</div>';
  }).join("") + '</div><div class="cart-total"><span>Estimated total</span><strong>' + money(total) +
  '</strong></div><button class="button primary checkout-continue" data-shop="checkout">Continue to payment ' + icon("arrow") + '</button>';
}
function openCart() {
  sheet("Your cart",'<div id="cart-items-body">' + cartContents() + '</div>');
}
function changeCart(id,delta) {
  const count = (cart.get(id) ?? 0) + delta;
  if (count > 0) cart.set(id,count);
  else cart.delete(id);
  saveMarket(cartKey,Object.fromEntries(cart));
  updateCart();
  const body = $("#cart-items-body");
  if (dialog.open && body) {
    const action = delta > 0 ? "add" : "remove";
    body.innerHTML = cartContents();
    (body.querySelector('[data-item="' + id + '"][data-shop="' + action + '"]') || $("#dialog .close")).focus();
  }
  toast(delta > 0 ? "Added to cart" : "Cart updated");
}
function openDetail(item) {
  const product = products.includes(item);
  sheet(item[1],'<img class="detail-image" src="' + art(item[3]) + '" alt=""><div class="detail-meta"><strong>' + money(item[4]) +
    '</strong><span>★ ' + item[5] + ' (' + item[6] + ') · ' + item[7] + '</span></div><h3 class="sheet-subtitle">' +
    (product ? "Model overview" : "Service checklist") + '</h3><p>' + item[8] +
    '</p><p class="detail-note">Illustrative pricing, ratings and details.</p><div class="dialog-actions"><div data-quantity="' + item[0] +
    '">' + quantities(item[0],cart.get(item[0])) + '</div></div>');
}
function compare() {
  sheet("Compare Native models",'<div class="compare-table"><table><thead><tr><th>Model</th><th>Key feature</th><th>Price</th></tr></thead><tbody>' +
    products.map(item => '<tr><th scope="row">' + item[1] + '</th><td>' + item[7] + '</td><td>' + money(item[4]) +
      '</td></tr>').join("") + '</tbody></table></div><p class="detail-note">Illustrative specs and prices.</p>');
}
function openLocation() {
  const selected = $("#location-name").textContent;
  sheet("Choose your service area",'<div class="location-options">' + initialLocations.map((name,index) =>
    '<button class="button ' + (selected === name ? "primary" : "outline") + '" data-shop="set-location" data-item="' + index + '">' + name +
    '</button>').join("") + '</div><p class="detail-note">Your service area is saved on this device.</p>');
}
function emailInvite() {
  sheet("Invite by email", '<form id="email-invite-form" class="log-form"><label>Friend’s email address<input name="recipient" type="email" placeholder="name@example.com" required maxlength="254" autofocus></label><p class="detail-note">Review your invite in your email app before sending.</p><div class="dialog-actions"><button type="button" class="button outline" data-action="close">Cancel</button><button class="button primary">Open email draft</button></div></form>');
}
dialog.addEventListener("submit", event => {
  if (event.target.id !== "email-invite-form") return;
  event.preventDefault();
  const email = new FormData(event.target).get("recipient");
  const subject = encodeURIComponent("Explore Home Care Companion");
  const link = inviteUrl();
  const publiclyAddressable = /^https?:$/.test(location.protocol) && !["localhost","127.0.0.1","[::1]"].includes(location.hostname);
  const message = publiclyAddressable ? "Hey! Take a look at Home Care Companion: " + link :
    "Hey! I wanted to share Home Care Companion with you.";
  window.location.href = "mailto:" + encodeURIComponent(email) + "?subject=" + subject + "&body=" + encodeURIComponent(message);
});
function inviteUrl() {
  const url = new URL(location.href);
  url.hash = "discover";
  return url.href;
}
async function shareInvite() {
  const url = inviteUrl();
  if (navigator.share && url.startsWith("http")) {
    try { await navigator.share({title:"Home Care Companion",url}); return; }
    catch (error) { if (error.name === "AbortError") return; }
  }
  copySummary(url,"Invite link copied!");
}
function setFilter(value) {
  filter = value;
  search.value = "";
  renderDiscovery();
  window.scrollTo({top:0,behavior:motion.matches ? "instant" : "smooth"});
}
let focusSearchOnDiscover = false;
function focusServiceSearch() {
  search.scrollIntoView({block:"nearest",behavior:"instant"});
  search.focus({preventScroll:true});
}
function openServiceSearch() {
  if (activeRoute === "discover" && requestedRoute() === "discover") {
    focusServiceSearch();
    return;
  }
  focusSearchOnDiscover = true;
  location.hash = "discover";
}
const shortcutHint = $('[data-shop="global-search"] kbd');
if (/Mac|iPhone|iPad/.test(navigator.platform)) shortcutHint.textContent = "⌘ K";
document.addEventListener("keydown",event => {
  if (!(event.ctrlKey || event.metaKey) || event.altKey || event.key.toLowerCase() !== "k" || dialog.open) return;
  event.preventDefault();
  openServiceSearch();
});
search.addEventListener("input",renderDiscovery);
document.addEventListener("app-route",event => {
  updateCart();
  if (event.detail === "payment") renderPayment();
  if (focusSearchOnDiscover) {
    focusSearchOnDiscover = false;
    if (event.detail === "discover") focusServiceSearch();
  }
});
document.addEventListener("click",event => {
  const button = event.target.closest("[data-shop]");
  if (!button) return;
  const id = button.dataset.item;
  switch (button.dataset.shop) {
    case "toggle-carousel":
      autoplayPaused = !autoplayPaused;
      syncPlaybackControls();
      break;
    case "slide": spotlightIndex = Number(id); renderSpotlight(); $('#spotlight [aria-pressed="true"]').focus({preventScroll:true}); break;
    case "reset": setFilter("all"); search.focus({preventScroll:true}); break;
    case "filter": setFilter(id); search.focus({preventScroll:true}); break;
    case "detail": openDetail(entries.get(id)); break;
    case "global-search": openServiceSearch(); break;
    case "cart": openCart(); break;
    case "checkout":
      if (!cart.size) return;
      checkoutReturn = activeRoute === "native" ? "native" : "discover";
      completedOrder = undefined;
      if (dialog.open) dialog.close();
      location.hash = "payment";
      break;
    case "add": changeCart(id,1); break;
    case "remove": changeCart(id,-1); break;
    case "compare": compare(); break;
    case "location": openLocation(); break;
    case "set-location": $("#location-name").textContent = initialLocations[Number(id)]; saveMarket(locationKey,initialLocations[Number(id)]); closeSheet(); break;
    case "email-invite": emailInvite(); break;
    case "invite": copySummary(inviteUrl(),"Invite link copied!"); break;
    case "share": shareInvite(); break;
    case "shelf-back":
    case "shelf-next": {
      const shelf = button.closest(".market-section").querySelector(".shelf");
      const direction = button.dataset.shop === "shelf-back" ? -1 : 1;
      const carousel = loopingRows.get(shelf);
      if (carousel?.period) {
        holdCarousel(carousel);
        if (direction < 0 && shelf.scrollLeft < shelf.clientWidth * .8) shelf.scrollLeft += carousel.period * Math.ceil(shelf.clientWidth / carousel.period);
      }
      shelf.scrollBy({left:direction * shelf.clientWidth * .8,behavior:motion.matches ? "instant" : "smooth"});
      break;
    }
    case "jump": document.getElementById(id).scrollIntoView({behavior:motion.matches ? "instant" : "smooth"}); break;
  }
});
let checkoutReturn = "discover";
let completedOrder;
const paymentMethods = [
  ["upi","UPI","Google Pay, PhonePe or another UPI app","sparkles"],
  ["card","Credit or debit card","Visa, Mastercard or RuPay","shield"],
  ["visit","Pay after service","Review your order before the visit","calendar"]
];
function renderPayment() {
  const target = $("#payment");
  const back = '<a class="checkout-back" href="#' + checkoutReturn + '">' + icon("arrow") + ' Back to browsing</a>';
  if (completedOrder) {
    target.innerHTML = back + '<section class="panel payment-result" role="status"><span class="tile sage">' + icon("check") +
      '</span><h1>Checkout complete</h1><p>' + completedOrder.method + ' selected for ' + money(completedOrder.total) +
      '. No payment was taken or booking placed.</p><a class="button primary" href="#' + checkoutReturn + '">Continue browsing</a></section>';
    return;
  }
  if (!cart.size) {
    target.innerHTML = back + '<div class="intro"><h1>Payment</h1></div><p class="empty">Your cart is empty. Add an item to continue.</p>';
    return;
  }
  const rows = [...cart].map(([id,count]) => {
    const item = entries.get(id);
    return '<div class="cart-line"><img src="' + art(item[3]) + '" alt=""><div><strong>' + escape(item[1]) +
      '</strong><p>Quantity ' + count + '</p></div><strong>' + money(item[4] * count) + '</strong></div>';
  }).join("");
  const total = [...cart].reduce((sum,[id,count]) => sum + entries.get(id)[4] * count,0);
  target.innerHTML = back + '<div class="intro"><div><h1>Payment</h1><p>Review your order and choose a payment method.</p></div></div>' +
    '<div class="checkout-grid"><form id="payment-form" class="panel"><header class="panel-head"><span class="tile sage">' +
    icon("shield") + '</span><div><h2>Payment method</h2><p>Choose how you’d like to pay</p></div></header>' +
    '<fieldset class="payment-options"><legend class="sr">Payment method</legend>' +
    paymentMethods.map(([id,name,description,symbol],index) => '<label class="pay-method"><span class="tile pay-symbol">' +
      icon(symbol) + '</span><span><strong>' + name + '</strong><small>' + description +
      '</small></span><input type="radio" name="method" value="' + id + '"' + (index === 0 ? ' checked' : '') + '></label>').join("") +
    '</fieldset><div class="pay-foot"><button class="button primary checkout-continue" type="submit">Confirm checkout ' + icon("arrow") +
    '</button><p class="pay-note">No payment details are required. You won’t be charged.</p></div></form>' +
    '<section class="panel"><header class="panel-head"><span class="tile sand">' + marketIcon("cart") +
    '</span><div><h2>Order summary</h2><p>' + escape($("#location-name").textContent) + '</p></div></header><div class="order-summary">' +
    rows + '<div class="cart-total"><span>Order total</span><strong>' + money(total) + '</strong></div></div></section></div>';
}
$("#payment").addEventListener("submit",event => {
  if (event.target.id !== "payment-form") return;
  event.preventDefault();
  const selected = new FormData(event.target).get("method");
  const method = paymentMethods.find(item => item[0] === selected);
  if (!method || !cart.size) return;
  completedOrder = {
    method:method[1],
    total:[...cart].reduce((sum,[id,count]) => sum + entries.get(id)[4] * count,0)
  };
  cart.clear();
  saveMarket(cartKey,{});
  updateCart();
  renderPayment();
  $("#payment .payment-result h1").setAttribute("tabindex","-1");
  $("#payment .payment-result h1").focus();
});
let autoplayPaused = false;
const loopingRows = new Map();
let previousFrame;
let animationFrame;
const viewObserver = new IntersectionObserver(entries => {
  for (const entry of entries) {
    const state = loopingRows.get(entry.target);
    if (state) state.visible = entry.isIntersecting;
  }
});
const resizeObserver = new ResizeObserver(entries => {
  for (const {target} of entries) {
    const state = loopingRows.get(target);
    if (state && target.clientWidth) measureCarousel(state);
  }
});
function holdCarousel(state) {
  state.resumeAt = performance.now() + 1800;
  state.offset = undefined;
}
function measureCarousel(state) {
  const {row, originals} = state;
  const period = row.children[originals.length].getBoundingClientRect().left - originals[0].getBoundingClientRect().left;
  if (period <= 0) return;
  state.period = period;
  // Keep enough copies beyond the first loop to fill the viewport and support the arrow controls.
  const copies = Math.ceil(2 * row.clientWidth / period) + 1;
  while (row.children.length < originals.length * (copies + 1)) appendCarouselCopy(state);
}
function appendCarouselCopy({row, originals}) {
  const copy = document.createDocumentFragment();
  for (const item of originals) {
    const clone = item.cloneNode(true);
    clone.setAttribute("aria-hidden","true");
    clone.dataset.carouselCopy = "";
    for (const button of clone.matches("button") ? [clone] : clone.querySelectorAll("button")) button.tabIndex = -1;
    copy.append(clone);
  }
  row.append(copy);
}
function prepareCarousels(root) {
  for (const [row, state] of loopingRows) {
    if (row.isConnected && !root.contains(row)) continue;
    viewObserver.unobserve(row);
    resizeObserver.unobserve(row);
    if (row.isConnected) {
      row.querySelectorAll("[data-carousel-copy]").forEach(copy => copy.remove());
      row.classList.remove("loop-row");
      row.scrollLeft = 0;
      state.events.abort();
    }
    loopingRows.delete(row);
  }
  if (!motion.matches) {
    root.querySelectorAll(".shelf:not(.results-grid), .curations, .category-grid").forEach(row => {
      if (row.children.length < 2) return;
      const state = {row, originals:[...row.children], period:0, visible:false, resumeAt:0, events:new AbortController()};
      row.classList.add("loop-row");
      appendCarouselCopy(state);
      loopingRows.set(row,state);
      resizeObserver.observe(row);
      viewObserver.observe(row);
      for (const event of ["wheel","pointerdown","pointerup","pointercancel"]) {
        row.addEventListener(event,() => holdCarousel(state),{passive:true,signal:state.events.signal});
      }
    });
  }
  syncPlaybackControls();
}
function syncPlaybackControls() {
  document.querySelectorAll('[data-shop="toggle-carousel"]').forEach(button => {
    button.hidden = motion.matches;
    button.setAttribute("aria-pressed",String(autoplayPaused));
    button.textContent = autoplayPaused ? "Resume slides" : "Pause slides";
  });
  if (autoplayPaused || motion.matches || document.hidden) {
    cancelAnimationFrame(animationFrame);
    animationFrame = undefined;
    previousFrame = undefined;
  } else if (animationFrame === undefined) {
    animationFrame = requestAnimationFrame(moveCarousels);
  }
}
function moveCarousels(now) {
  const elapsed = Math.min(now - (previousFrame ?? now),35);
  previousFrame = now;
  for (const state of loopingRows.values()) {
    const {row, period, visible, resumeAt} = state;
    if (!visible || !period || now < resumeAt || dialog.open || row.matches(":hover") || row.querySelector(":focus-visible")) {
      state.offset = undefined;
      continue;
    }
    const current = row.scrollLeft;
    if (state.offset === undefined || Math.abs(state.offset - current) > 1.5) state.offset = current;
    state.offset = (state.offset + elapsed * .028) % period;
    row.scrollLeft = state.offset;
  }
  animationFrame = requestAnimationFrame(moveCarousels);
}
motion.addEventListener("change",() => {
  prepareCarousels($("#discover"));
  prepareCarousels($("#native"));
});
document.addEventListener("visibilitychange",syncPlaybackControls);

renderDiscovery();
renderNative();
renderRewards();
updateCart();
if (activeRoute === "payment") renderPayment();

