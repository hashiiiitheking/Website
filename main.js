const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];

const getUsers = () => JSON.parse(localStorage.getItem("lakbayUsers") || "{}");
const saveUsers = (users) => localStorage.setItem("lakbayUsers", JSON.stringify(users));

function showPage(id) {
    $$(".page").forEach((page) => page.classList.remove("active"));
    $("#" + id).classList.add("active");
}

function say(element, text, type) {
    element.textContent = text;
    element.className = "msg " + (type || "");
}

let percent = 0;

const loadTimer = setInterval(() => {
    percent += 2;
    $("#barFill").style.width = percent + "%";
    $("#percent").textContent = percent + "%";

    if (percent >= 100) {
        clearInterval(loadTimer);
        setTimeout(() => {
            const loggedIn = sessionStorage.getItem("lakbayUser");
            showPage(loggedIn ? "site" : "signin");
        }, 500);
    }
}, 40);

$("#signupForm").addEventListener("submit", (e) => {
    e.preventDefault();

    const email = $("#suEmail").value.trim().toLowerCase();
    const pass1 = $("#suPass").value;
    const pass2 = $("#suPass2").value;
    const msg = $("#suMsg");
    const users = getUsers();

    if (pass1.length < 6) {
        return say(msg, "Password must be at least 6 characters.", "err");
    }

    if (pass1 !== pass2) {
        return say(msg, "Passwords do not match.", "err");
    }

    if (users[email]) {
        return say(msg, "This email is already registered.", "err");
    }

    users[email] = pass1;
    saveUsers(users);
    say(msg, "Account created! Please sign in.", "ok");

    setTimeout(() => {
        e.target.reset();
        say(msg, "");
        showPage("signin");
    }, 1000);
});

$("#signinForm").addEventListener("submit", (e) => {
    e.preventDefault();

    const email = $("#siEmail").value.trim().toLowerCase();
    const pass = $("#siPass").value;
    const msg = $("#siMsg");
    const users = getUsers();

    if (!(email in users)) {
        return say(msg, "No account found for this email.", "err");
    }

    if (users[email] !== pass) {
        $("#siPass").value = "";
        return say(msg, "Incorrect password. Access denied.", "err");
    }

    sessionStorage.setItem("lakbayUser", email);
    e.target.reset();
    say(msg, "");
    renderProfile();
    showPage("site");
});

$("#forgotForm").addEventListener("submit", (e) => {
    e.preventDefault();

    const email = $("#fpEmail").value.trim().toLowerCase();
    const pass1 = $("#fpPass").value;
    const pass2 = $("#fpPass2").value;
    const msg = $("#fpMsg");
    const users = getUsers();

    if (!(email in users)) {
        return say(msg, "No account found for this email.", "err");
    }

    if (pass1.length < 6) {
        return say(msg, "Password must be at least 6 characters.", "err");
    }

    if (pass1 !== pass2) {
        return say(msg, "Passwords do not match.", "err");
    }

    users[email] = pass1;
    saveUsers(users);
    say(msg, "Password updated! You can now sign in.", "ok");

    setTimeout(() => {
        e.target.reset();
        say(msg, "");
        showPage("signin");
    }, 1200);
});

$("#toSignup").onclick = (e) => {
    e.preventDefault();
    showPage("signup");
};

$("#toSignin1").onclick = (e) => {
    e.preventDefault();
    showPage("signin");
};

$("#toSignin2").onclick = (e) => {
    e.preventDefault();
    showPage("signin");
};

$("#toForgot").onclick = (e) => {
    e.preventDefault();
    showPage("forgot");
};

function logOut() {
    sessionStorage.removeItem("lakbayUser");
    showPage("loggedout");
}

document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-logout]");
    if (!btn) return;
    e.preventDefault();
    logOut();
});

function goView(name) {
    $$(".view").forEach((view) => view.classList.remove("active"));
    $("#" + name).classList.add("active");
    document.body.classList.toggle("on-account", ["account", "tickets", "favourite", "messages", "transactions"].includes(name));

    $$(".nav nav a[data-go]").forEach((link) => {
        link.classList.toggle("active", link.dataset.go === name);
    });
}

$$("[data-go]").forEach((link) => {
    link.addEventListener("click", (e) => {
        e.preventDefault();
        if (link.hasAttribute("data-logout")) return;
        if (link.closest("#loggedout")) {
            showPage("signin");
            return;
        }

        goView(link.dataset.go);
    });
});

const slides = $$(".slide");
const thumbs = $$(".thumbs img");
let current = 0;
let autoTimer;

function showSlide(index) {
    current = (index + slides.length) % slides.length;

    slides.forEach((slide, n) => {
        slide.classList.toggle("active", n === current);
        slide.classList.remove("show-detail");
    });

    thumbs.forEach((thumb, n) => {
        thumb.classList.toggle("on", n === current);
    });

    document.body.classList.remove("detail-open");
}

function nextSlide() {
    showSlide(current + 1);
}

function stopAuto() {
    clearInterval(autoTimer);
}

function startAuto() {
    stopAuto();
    autoTimer = setInterval(nextSlide, 6000);
}

$("#nextBtn").onclick = () => {
    nextSlide();
    startAuto();
};

thumbs.forEach((thumb) => {
    thumb.onclick = () => {
        showSlide(Number(thumb.dataset.i));
        startAuto();
    };
});

slides.forEach((slide) => {
    $(".btn-learn", slide).onclick = () => {
        slide.classList.add("show-detail");
        document.body.classList.add("detail-open");
        stopAuto();
    };

    $(".btn-back", slide).onclick = () => {
        slide.classList.remove("show-detail");
        document.body.classList.remove("detail-open");
        startAuto();
    };
    
    $(".btn-book", slide).onclick = (e) => {
        startHomeBooking(e.target.dataset.dest);
    };
});

showSlide(0);
startAuto();

const destInfo = {
    Palawan: {
        airport: "PUERTO PRINCESA AIRPORT (PPS)",
        city: "Puerto Princesa",
        base: [1956, 2959],
        area: "El Nido"
    },
    Albay: {
        airport: "BICOL INTERNATIONAL AIRPORT (DRP)",
        city: "Legazpi",
        base: [1650, 2450],
        area: "Legazpi"
    },
    Baguio: {
        airport: "CLARK INTERNATIONAL AIRPORT (CRK)",
        city: "Clark",
        base: [1450, 2200],
        area: "Baguio"
    }
};

function peso(amount) {
    return "₱" + amount.toLocaleString("en-PH", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

function longDate(dateString) {
    return new Date(dateString + "T00:00")
        .toLocaleDateString("en-US", {
            weekday: "short",
            month: "short",
            day: "2-digit",
            year: "numeric"
        })
        .toUpperCase();
}

function shortDate(dateString) {
    return new Date(dateString + "T00:00")
        .toLocaleDateString("en-US", {
            month: "short",
            day: "2-digit"
        })
        .toUpperCase();
}

$("#today").textContent = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric"
});

let chosen = null;

function renderFlights() {
    const info = destInfo[$("#dest").value];
    const pax = Number($("#pax").value);
    const checkIn = $("#checkin").value;
    const checkOut = $("#checkout").value;
    const day = longDate(checkIn);

    const times = [
        ["6:45 AM", "10:00 AM", "1h 15m"],
        ["12:30 PM", "1:00 PM", "1h 20m"]
    ];

    $("#flightList").innerHTML = times.map((t, i) => `
        <div class="flight">
            <div><b>${day}</b><br>${t[0]}<br><small>MANILA NINOY AQUINO (MNL)</small></div>
            <div class="mid">${t[2]}<br>NON - STOP</div>
            <div>${t[1]}<br><small>${info.airport}</small></div>
            <div>
                <b class="price">${peso(info.base[i])}</b>
                <button data-i="${i}">SELECT</button>
            </div>
        </div>
    `).join("");

    $("#packageList").innerHTML = ["Morning", "Afternoon"].map((name, i) => {
        const full = info.base[i] * pax;
        const plural = pax > 1 ? "s" : "";

        return `
            <div class="flight">
                <div>
                    <b>${name} Flight - ${pax} person${plural}</b><br>
                    <small>Manila - ${info.city} (${times[i][0]})</small>
                </div>
                <div class="mid"><b>15% OFF</b></div>
                <div>
                    <span class="old">${peso(full)}</span>
                    <b class="price">${peso(full * 0.85)}</b>
                    <button>SELECT</button>
                </div>
            </div>
        `;
    }).join("");

    $("#paxInc").textContent = `${pax} Passenger${pax > 1 ? "s" : ""}`;

    $("#itin").innerHTML = `
        <li>${shortDate(checkIn)} - ARRIVAL IN ${info.city.toUpperCase()}<br><small>${info.airport}</small></li>
        <li>${shortDate(checkIn)} - ACCOMMODATION CHECK-IN</li>
        <li>${shortDate(checkIn)} - FREE DAY<br><small>EXPLORE ${info.area.toUpperCase()}</small></li>
        <li>${shortDate(checkOut)} - DEPARTURE</li>
    `;

    chosen = null;

    const pickable = [
        { list: "#flightList", kind: "flight" },
        { list: "#packageList", kind: "package" }
    ];

    pickable.forEach(({ list, kind }) => {
        $$(`${list} .flight`).forEach((row, i) => {
            const button = $("button", row);

            button.onclick = () => {
                $$(`${list} button`).forEach((b) => b.classList.remove("sel"));
                button.classList.add("sel");

                const total = kind === "package"
                    ? info.base[i] * pax * 0.85
                    : info.base[i] * pax;

                chosen = {
                    kind: kind,
                    dest: $("#dest").value,
                    city: info.city,
                    depart: times[i][0],
                    arrive: times[i][1],
                    pax: pax,
                    checkIn: checkIn,
                    checkOut: checkOut,
                    total: total,
                    img: $("#dest").value.toLowerCase() + ".jpg"
                };
            };
        });
    });
}

["dest", "pax", "checkin", "checkout"].forEach((id) => {
    $("#" + id).addEventListener("change", renderFlights);
});

$("#searchBtn").onclick = renderFlights;

function startBooking(kind) {
    if (!chosen || chosen.kind !== kind) {
        return alert("Please select a package first (press SELECT), then press BOOK NOW.");
    }

    if (!chosen.checkIn || !chosen.checkOut || chosen.checkOut <= chosen.checkIn) {
        return alert("Check-out must be after check-in. Please fix the dates and search again.");
    }

    openPayment();
}

$("#packBook").onclick = () => startBooking("package");

function startHomeBooking(dest) {
    const info = destInfo[dest];
    const checkIn = $("#checkin").value || "2026-12-22";
    let checkOut = $("#checkout").value || "2026-12-26";

    if (checkOut <= checkIn) {
        checkOut = checkIn;
    }

    chosen = {
        kind: "flight",
        dest: dest,
        city: info.city,
        depart: "6:45 AM",
        arrive: "10:00 AM",
        pax: 1,
        checkIn: checkIn,
        checkOut: checkOut,
        total: info.base[0],
        img: dest.toLowerCase() + ".jpg"
    };

    openPayment(true);
}

renderFlights();

$$(".tab").forEach((tab) => {
    tab.onclick = () => {
        $$(".tab").forEach((t) => t.classList.toggle("active", t === tab));
        $$(".tabpane").forEach((pane) => {
            pane.classList.toggle("active", pane.id === tab.dataset.tab);
        });
    };
});

function renderExplore(query = "") {
    const q = query.trim().toLowerCase();

    ["#popular", "#deals"].forEach((id) => {
        const cards = $$(".dest-card", $(id));
        let visible = 0;

        cards.forEach((card) => {
            const show = card.dataset.name.toLowerCase().includes(q);
            card.classList.toggle("hidden", !show);
            visible += show ? 1 : 0;
        });

        $(".no-results", $(id)).classList.toggle("hidden", visible > 0);
    });
}

let pickedDeal = null;

function todayISO() {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${now.getFullYear()}-${month}-${day}`;
}

function selectDeal(card) {
    const image = $("img", card);
    const amount = Number($(".meta b", card).textContent.replace(/[^\d.]/g, ""));
    const isDeal = Boolean($(".select-deal", card));
    const place = isDeal
        ? $(".meta span", card).textContent.replace(/[^\w. ]/g, "").trim()
        : "Philippines";
    const tag = $(".tag", card);

    pickedDeal = {
        kind: "deal",
        label: isDeal ? "Top Deal" : "Popular Destination",
        dest: card.dataset.name,
        city: place,
        pax: 1,
        checkIn: todayISO(),
        checkOut: "",
        total: amount,
        img: image.getAttribute("src")
    };

    $$(".dest-card").forEach((c) => c.classList.toggle("picked", c === card));

    $("#dealImg").src = pickedDeal.img;
    $("#dealImg").alt = pickedDeal.dest;
    $("#dealName").textContent = pickedDeal.dest;
    $("#dealLoc").textContent = "📍 " + place + (tag ? " • " + tag.textContent + " OFF" : "");
    $("#dealPrice").textContent = peso(amount);
    $("#dealPick").classList.remove("hidden");
    $("#dealPick").scrollIntoView({ behavior: "smooth", block: "nearest" });
}

$$("#popular .dest-card, #deals .dest-card").forEach((card) => {
    card.addEventListener("click", () => selectDeal(card));
});

function openLightbox(img) {
    $("#lbImg").src = img.getAttribute("src");
    $("#lbImg").alt = img.alt;
    $("#lbCap").textContent = img.alt;
    $("#lightbox").classList.remove("hidden");
}

function closeLightbox() {
    $("#lightbox").classList.add("hidden");
}

document.addEventListener("click", (e) => {
    const hit = e.target.closest(".booking, .mem-row figure, .gallery-grid figure, .avatar");
    const img = hit && (hit.matches("img") ? hit : $("img", hit));

    if (img) {
        openLightbox(img);
    }
});

$("#lightbox").onclick = closeLightbox;

document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") {
        return;
    }
    if (!$("#lightbox").classList.contains("hidden")) {
        closeLightbox();
    } else {
        closeMemories();
    }
});

$("#dealBook").onclick = () => {
    if (!pickedDeal) {
        return;
    }

    chosen = pickedDeal;
    openPayment(true);
};

$("#dealClose").onclick = () => {
    pickedDeal = null;
    $("#dealPick").classList.add("hidden");
    $$(".dest-card").forEach((c) => c.classList.remove("picked"));
};

function renderBookings() {
    const trips = [...getSavedTrips()].sort((a, b) => b.year - a.year);
    let html = "";
    let lastYear = null;

    trips.forEach((trip) => {
        if (trip.year !== lastYear) {
            html += `<p class="year">${trip.year}</p>`;
            lastYear = trip.year;
        }

        html += `
            <div class="booking">
                <img src="${trip.img}" alt="${trip.name}">
                <div><b>${trip.name}</b><small>${trip.dates}</small></div>
            </div>
        `;
    });

    $("#savedTrips").innerHTML = html;
}

let calDate = new Date();
let pickedDay = null;

function renderCalendar() {
    const year = calDate.getFullYear();
    const month = calDate.getMonth();
    const first = new Date(year, month, 1).getDay();
    const total = new Date(year, month + 1, 0).getDate();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    $("#calTitle").textContent = calDate
        .toLocaleDateString("en-US", { month: "long", year: "numeric" })
        .toUpperCase();

    let html = ["S", "M", "T", "W", "T", "F", "S"].map((d) => `<span class="dow">${d}</span>`).join("");
    html += "<span></span>".repeat(first);

    for (let day = 1; day <= total; day++) {
        const date = new Date(year, month, day);
        const key = `${year}-${month}-${day}`;
        const classes = ["day"];

        if (date < today) {
            classes.push("past");
        }

        if (key === pickedDay) {
            classes.push("picked");
        }

        html += `<span class="${classes.join(" ")}" data-key="${key}">${day}</span>`;
    }

    $("#calGrid").innerHTML = html;

    $$("#calGrid .day:not(.past)").forEach((cell) => {
        cell.onclick = () => {
            pickedDay = cell.dataset.key;
            renderCalendar();
        };
    });
}

$("#calPrev").onclick = () => {
    calDate = new Date(calDate.getFullYear(), calDate.getMonth() - 1, 1);
    renderCalendar();
};

$("#calNext").onclick = () => {
    calDate = new Date(calDate.getFullYear(), calDate.getMonth() + 1, 1);
    renderCalendar();
};

$("#exSearch").addEventListener("input", (e) => renderExplore(e.target.value));
$("#exSearchBtn").onclick = () => renderExplore($("#exSearch").value);

$$(".view-all").forEach((link) => {
    link.onclick = (e) => e.preventDefault();
});

renderExplore();
renderBookings();
renderCalendar();

const defaultProfile = {
    name: "John Brix D. Lugasan",
    phone: "09678934511",
    since: "Aug 2025"
};

function getProfile() {
    try {
        return Object.assign({}, defaultProfile, JSON.parse(localStorage.getItem("lakbayProfile") || "{}"));
    } catch (error) {
        return Object.assign({}, defaultProfile);
    }
}

function renderProfile() {
    const profile = getProfile();
    const email = sessionStorage.getItem("lakbayUser") || "jlugasan581@gmail.com";

    $("#accName").textContent = profile.name;
    $("#accEmail").textContent = email;
    $("#inName").value = profile.name;
    $("#inEmail").value = email;
    $("#inPhone").value = profile.phone;
    $("#inSince").textContent = profile.since;
    $("#helloName").textContent = profile.name.split(" ").slice(0, 2).join(" ");
}

let editing = false;

$("#editProfile").onclick = () => {
    editing = !editing;
    $("#inName").readOnly = !editing;
    $("#inPhone").readOnly = !editing;
    $("#editProfile").innerHTML = editing ? "&#10004; Save Profile" : "&#9998; Edit Profile";

    if (!editing) {
        const profile = getProfile();
        profile.name = $("#inName").value.trim() || profile.name;
        profile.phone = $("#inPhone").value.trim() || profile.phone;
        localStorage.setItem("lakbayProfile", JSON.stringify(profile));
        renderProfile();
    }
};

$("#changePass").onclick = () => {
    const email = sessionStorage.getItem("lakbayUser");
    const users = getUsers();

    if (!email || !(email in users)) {
        return alert("Please sign in with your account first.");
    }

    const oldPass = prompt("Enter your current password:");

    if (oldPass === null) {
        return;
    }

    if (oldPass !== users[email]) {
        return alert("Incorrect password.");
    }

    const newPass = prompt("Enter your new password (at least 6 characters):");

    if (newPass === null) {
        return;
    }

    if (newPass.length < 6) {
        return alert("Password must be at least 6 characters.");
    }

    users[email] = newPass;
    saveUsers(users);
    alert("Password changed!");
};

$("#notifToggle").onchange = (e) => {
    localStorage.setItem("lakbayNotif", e.target.checked ? "1" : "0");
};

$("#themeSelect").onchange = (e) => {
    document.body.dataset.theme = e.target.value;
    localStorage.setItem("lakbayTheme", e.target.value);
};

$("#notifToggle").checked = localStorage.getItem("lakbayNotif") !== "0";
$("#themeSelect").value = localStorage.getItem("lakbayTheme") || "light";
document.body.dataset.theme = $("#themeSelect").value;

renderProfile();

function getSavedTrips() {
    try {
        return JSON.parse(localStorage.getItem("lakbayTrips") || "[]");
    } catch (error) {
        return [];
    }
}

const shortDay = (dateString) => new Date(dateString + "T00:00")
    .toLocaleDateString("en-GB", { day: "numeric", month: "short" });

function tripDates(c) {
    return c.checkOut
        ? `${shortDay(c.checkIn)} - ${shortDay(c.checkOut)}`
        : shortDay(c.checkIn);
}

function summaryRows(c) {
    if (c.kind === "deal") {
        return `
            <ul class="sum">
                <li><span>Destination</span><b>${c.dest}</b></li>
                <li><span>Type</span><b>${c.label || "Top Deal"}</b></li>
                <li><span>Location</span><b>${c.city}</b></li>
                <li><span>Date</span><b>${tripDates(c)}</b></li>
                <li><span>Passengers</span><b>${c.pax}</b></li>
                <li class="total"><span>Total</span><b>${peso(c.total)}</b></li>
            </ul>
        `;
    }

    const type = c.kind === "package" ? "Flight Package (15% off)" : "Flight";

    return `
        <ul class="sum">
            <li><span>Destination</span><b>${c.dest}</b></li>
            <li><span>Type</span><b>${type}</b></li>
            <li><span>Route</span><b>Manila → ${c.city}</b></li>
            <li><span>Departure</span><b>${c.depart}</b></li>
            <li><span>Dates</span><b>${tripDates(c)}</b></li>
            <li><span>Passengers</span><b>${c.pax}</b></li>
            <li class="total"><span>Total</span><b>${peso(c.total)}</b></li>
        </ul>
    `;
}

function showMethodFields() {
    const method = $('input[name="method"]:checked').value;
    $("#walletFields").classList.toggle("hidden", !(method === "gcash" || method === "maya"));
    $("#cardFields").classList.toggle("hidden", method !== "card");
}

let payModal = false;

function closePayment() {
    $("#payment").classList.remove("active", "modal");
    payModal = false;
}

function openPayment(asModal = false) {
    payModal = asModal;
    $("#paySummary").innerHTML = summaryRows(chosen);
    $("#payForm").reset();
    $("#payEmail").value = sessionStorage.getItem("lakbayUser") || "";
    $("#payName").value = getProfile().name;
    $("#payMsg").textContent = "";
    $("#payGrid").classList.remove("hidden");
    $("#payDone").classList.add("hidden");
    showMethodFields();

    if (asModal) {
        $("#payment").classList.add("modal", "active");
        $("#payment").scrollTop = 0;
    } else {
        $("#payment").classList.remove("modal");
        goView("payment");
    }
}

$$('input[name="method"]').forEach((radio) => radio.addEventListener("change", showMethodFields));

$("#cardNumber").addEventListener("input", (e) => {
    const digits = e.target.value.replace(/\D/g, "").slice(0, 16);
    e.target.value = digits.replace(/(.{4})/g, "$1 ").trim();
});

$("#cardExp").addEventListener("input", (e) => {
    const digits = e.target.value.replace(/\D/g, "").slice(0, 4);
    e.target.value = digits.length > 2 ? digits.slice(0, 2) + "/" + digits.slice(2) : digits;
});

function validCardExpiry(value) {
    const match = /^(\d{2})\/(\d{2})$/.exec(value);

    if (!match) {
        return false;
    }

    const month = Number(match[1]);
    const year = 2000 + Number(match[2]);
    const now = new Date();

    return month >= 1 && month <= 12 && new Date(year, month, 1) > now;
}

$("#payForm").addEventListener("submit", (e) => {
    e.preventDefault();

    const msg = $("#payMsg");
    const method = $('input[name="method"]:checked').value;

    if (method === "gcash" || method === "maya") {
        if (!/^(09|\+639)\d{9}$/.test($("#payMobile").value.trim())) {
            return say(msg, "Enter a valid mobile number (e.g. 09171234567).", "err");
        }
    }

    if (method === "card") {
        if ($("#cardNumber").value.replace(/\D/g, "").length !== 16) {
            return say(msg, "Card number must be 16 digits.", "err");
        }

        if (!validCardExpiry($("#cardExp").value)) {
            return say(msg, "Enter a valid card expiry (MM/YY).", "err");
        }

        if (!/^\d{3,4}$/.test($("#cardCvv").value)) {
            return say(msg, "Enter a valid CVV.", "err");
        }
    }

    const trips = getSavedTrips();
    trips.push({
        year: Number(chosen.checkIn.slice(0, 4)),
        name: chosen.dest,
        img: chosen.img || chosen.dest.toLowerCase() + ".jpg",
        dates: tripDates(chosen)
    });
    localStorage.setItem("lakbayTrips", JSON.stringify(trips));
    renderBookings();

    $("#payRef").textContent = "LKB-" + Math.random().toString(36).slice(2, 8).toUpperCase();
    $("#doneSummary").innerHTML = summaryRows(chosen);
    $("#cardNumber").value = "";
    $("#cardExp").value = "";
    $("#cardCvv").value = "";
    $("#payGrid").classList.add("hidden");
    $("#payDone").classList.remove("hidden");
});

$("#payCancel").onclick = () => {
    if (payModal) {
        closePayment();
    } else {
        goView("flights");
    }
};

$("#payHome").onclick = () => {
    if (payModal) {
        closePayment();
    } else {
        goView("home");
    }
};

const memories = [
    { name: "Boracay", img: "boracay.jpg" },
    { name: "Iloilo", img: "iloilo.jpg" },
    { name: "Dlangopo", img: "dlangopo.jpg" },
    { name: "Basilan", img: "basilan.jpg" }

];

function openMemories() {
    $("#memGrid").innerHTML = memories.map((m) => `
        <figure>
            <img src="${m.img}" alt="${m.name}">
            <figcaption><b>${m.name}</b><span>&#128205; Philippines</span></figcaption>
        </figure>
    `).join("");

    $("#memGallery").classList.remove("hidden");
}

function closeMemories() {
    $("#memGallery").classList.add("hidden");
}

$("#seeAllMemories").addEventListener("click", (e) => {
    e.preventDefault();
    openMemories();
});

$("#memClose").onclick = closeMemories;

// Click the dark background (outside the white box) to close.
$("#memGallery").addEventListener("click", (e) => {
    if (e.target.id === "memGallery") {
        closeMemories();
    }
});

$$(".tk-tab").forEach((tab) => {
    tab.onclick = () => {
        $$(".tk-tab").forEach((t) => t.classList.toggle("active", t === tab));
        $$(".tk-pane").forEach((pane) => {
            pane.classList.toggle("active", pane.id === tab.dataset.pane);
        });
    };
});

$$(".btn-details").forEach((button) => {
    button.onclick = () => {
        const ticket = button.closest(".ticket");

        alert(
            ticket.dataset.name + "\n" +
            ticket.dataset.type + "\n" +
            ticket.dataset.dates + "\n" +
            "Booking Ref. No.: " + ticket.dataset.ref
        );
    };
});

$("#tkFilter").onchange = (e) => {
    $$("#tkPast .tk-row").forEach((row) => {
        const hide = e.target.value !== "all" && row.dataset.year !== e.target.value;
        row.classList.toggle("hidden", hide);
    });
};

const defaultFavs = [
    "Igorot Stone Kingdom",
    "Botanical Garden",
    "Daraga Church",
    "Mayon Volcano",
    "Whale Shark (Butanding)"
];

function getFavs() {
    try {
        const saved = localStorage.getItem("lakbayFavs");
        return saved ? JSON.parse(saved) : [...defaultFavs];
    } catch (error) {
        return [...defaultFavs];
    }
}

function renderFavs() {
    const favs = getFavs();

    $$(".fav").forEach((card) => {
        const on = favs.includes(card.dataset.name);
        const heart = $(".heart", card);

        heart.classList.toggle("on", on);
        heart.innerHTML = on ? "&#9829;" : "&#9825;";
        heart.setAttribute("aria-pressed", on);
    });
}

$$(".heart").forEach((heart) => {
    heart.onclick = () => {
        const name = heart.closest(".fav").dataset.name;
        const favs = getFavs();
        const index = favs.indexOf(name);

        if (index >= 0) {
            favs.splice(index, 1);
        } else {
            favs.push(name);
        }

        localStorage.setItem("lakbayFavs", JSON.stringify(favs));
        renderFavs();
    };
});

renderFavs();

let msgFilter = "all";
function filterConvs() {
    const q = $("#msgSearch").value.trim().toLowerCase();
    let visible = 0;

    $$(".conv").forEach((conv) => {
        const inTab = msgFilter === "all" || conv.dataset.cat === msgFilter;
        const text = conv.textContent.toLowerCase();
        const show = inTab && text.includes(q);

        conv.classList.toggle("hidden", !show);
        visible += show ? 1 : 0;
    });

    $("#convEmpty").classList.toggle("hidden", visible > 0);

    $$(".msg-tab").forEach((tab) => {
        const key = tab.dataset.filter;
        const count = $$(".conv").filter((c) => key === "all" || c.dataset.cat === key).length;
        const label = key === "all" ? "All" : key === "support" ? "Support" : "Notifications";
        tab.textContent = `${label} (${count})`;
    });
}

$$(".msg-tab").forEach((tab) => {
    tab.onclick = () => {
        msgFilter = tab.dataset.filter;
        $$(".msg-tab").forEach((t) => t.classList.toggle("active", t === tab));
        filterConvs();
    };
});

$("#msgSearch").addEventListener("input", filterConvs);

function openChat(conv) {
    $$(".conv").forEach((c) => c.classList.toggle("active", c === conv));
    $$(".chat").forEach((chat) => chat.classList.toggle("active", chat.id === conv.dataset.chat));

    $("#chatName").innerHTML = $(".conv-name", conv).innerHTML;
    $("#chatAvatar").src = $("img", conv).getAttribute("src");
    $("#chatAvatar").alt = $("img", conv).alt;

    const unread = $(".badge-unread", conv);

    if (unread) {
        unread.remove();
    }

    $("#chatBody").scrollTop = $("#chatBody").scrollHeight;
}

$$(".conv").forEach((conv) => {
    conv.onclick = () => openChat(conv);
});

$("#msgCompose").onclick = () => {
    openChat($('.conv[data-chat="c3"]'));
    $("#msgInput").focus();
};

function sendMessage() {
    const input = $("#msgInput");
    const text = input.value.trim();

    if (!text) {
        return;
    }

    const time = new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    const row = document.createElement("div");
    row.className = "bubble-row sent";
    row.innerHTML = `
        <div class="bubble"><p></p><small class="time">${time}</small></div>
        <img class="chat-avatar" src="avatar.jpg" alt="You">
    `;
    $("p", row).textContent = text;

    $(".chat.active").appendChild(row);
    $(".conv.active .conv-prev").textContent = text;
    $(".conv.active .conv-time").textContent = time;

    input.value = "";
    $("#chatBody").scrollTop = $("#chatBody").scrollHeight;
}

$("#msgSend").onclick = sendMessage;

$("#msgInput").addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        e.preventDefault();
        sendMessage();
    }
});

$("#msgEmoji").onclick = () => {
    $("#msgInput").value += "😊";
    $("#msgInput").focus();
};

$("#msgAttach").onclick = () => alert("Attachments are coming soon!");

filterConvs();

function showPayView(id) {
    $$(".pay-view").forEach((view) => view.classList.toggle("active", view.id === id));
}

$$(".tx-tab").forEach((tab) => {
    tab.onclick = () => {
        $$(".tx-tab").forEach((t) => t.classList.toggle("active", t === tab));
        $$(".tx-pane").forEach((pane) => {
            pane.classList.toggle("active", pane.id === tab.dataset.pane);
        });

        if (tab.dataset.pane === "txPayments") {
            showPayView("payQr");
        }
    };
});

$("#bkFilter").onchange = (e) => {
    $$("#txBookings tbody tr").forEach((row) => {
        const hide = e.target.value !== "all" && row.dataset.status !== e.target.value;
        row.classList.toggle("hidden", hide);
    });
};

$("#rfFilter").onchange = (e) => {
    $$(".refund").forEach((refund) => {
        const hide = e.target.value !== "all" && refund.dataset.status !== e.target.value;
        refund.classList.toggle("hidden", hide);
    });
};

let payBank = "MariBank";

$$(".bank").forEach((button) => {
    button.onclick = () => {
        $$(".bank").forEach((b) => b.classList.toggle("on", b === button));
        payBank = button.dataset.bank;
    };
});

$("#qrPaid").onclick = () => {
    $("#rcMethod").textContent = payBank;
    $("#rcName").textContent = getProfile().name;
    $("#rcEmail").textContent = sessionStorage.getItem("lakbayUser") || "jlugasan581@gmail.com";
    showPayView("payReceipt");
};

$("#rcDownload").onclick = () => {
    const lines = [
        "LAKBAY PH - RECEIPT",
        "Your booking has been successfully confirmed",
        "",
        "Destination: El Nido, Palawan",
        "Trip: Round Trip - 2 Adults",
        "Dates: Jun 20 - Jun 24, 2026 (4 Days and 3 Nights)",
        "Booking Reference No.: LBP-2026-06789",
        "Passenger: " + $("#rcName").textContent,
        "Email: " + $("#rcEmail").textContent,
        "",
        "Base Fare: PHP 3,000.00",
        "Taxes & Fees: PHP 500.00",
        "Total Paid: PHP 3,500.00",
        "Payment Method: " + $("#rcMethod").textContent,
        "",
        "Thank you for choosing LAKBAY PH!"
    ];

    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/plain" }));
    link.download = "lakbay-receipt-LBP-2026-06789.txt";
    link.click();
    URL.revokeObjectURL(link.href);
};

$("#loHome").onclick = () => {
    showPage("site");
    goView("home");
};

$("#loLogin").onclick = () => showPage("signin");

$("#contactForm").addEventListener("submit", (e) => {
    e.preventDefault();

    const msg = $("#ctMsg");
    say(msg, "Thank you! We'll get back to you as soon as possible.", "ok");
    e.target.reset();

    setTimeout(() => say(msg, ""), 4000);
});

$("#privacyLink").onclick = (e) => {
    e.preventDefault();
    alert("Privacy Policy coming soon!");
};