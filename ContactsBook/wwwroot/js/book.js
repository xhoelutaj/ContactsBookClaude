/* ============================================================
   book.js — turns the server-rendered contact list into a real
   3D address book with flipping pages and A–Z thumb tabs.

   Presentation only: it clones the markup rendered by Razor
   (including the role-gated action buttons) and never talks to
   the server. The flat list in #contact-source remains the
   no-JS / small-screen fallback.
   ============================================================ */
(function () {
    "use strict";

    var ENTRIES_PER_PAGE = 4;
    var LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

    var book = document.getElementById("contactsBook");
    if (!book) return;

    var pageLeftEl = document.getElementById("pageLeft");
    var pageRightEl = document.getElementById("pageRight");
    var sheet = document.getElementById("flipSheet");
    var sheetFrontEl = sheet.querySelector(".sheet-front .page-inner");
    var sheetBackEl = sheet.querySelector(".sheet-back .page-inner");
    var tabsEl = document.getElementById("bookTabs");
    var prevBtn = document.getElementById("bkPrev");
    var nextBtn = document.getElementById("bkNext");
    var indicator = document.getElementById("bkIndicator");
    var cover = book.querySelector(".book-cover");

    /* ---------- collect + sort source entries (display order only) ---------- */
    var sourceEntries = Array.prototype.slice.call(
        document.querySelectorAll("#contact-source .contact-entry")
    );

    sourceEntries.sort(function (a, b) {
        var al = (a.dataset.last || "") + " " + (a.dataset.first || "");
        var bl = (b.dataset.last || "") + " " + (b.dataset.first || "");
        return al.localeCompare(bl, undefined, { sensitivity: "base" });
    });

    function letterOf(entry) {
        var key = (entry.dataset.last || entry.dataset.first || "").trim().charAt(0).toUpperCase();
        return LETTERS.indexOf(key) >= 0 ? key : "#";
    }

    /* ---------- build the page model ---------- */
    function buildBookEntry(source, indexOnPage) {
        var wrap = document.createElement("div");
        wrap.className = "bk-entry";
        wrap.style.setProperty("--ei", indexOnPage);

        var head = document.createElement("div");
        head.className = "bk-entry-head";

        var initial = document.createElement("span");
        initial.className = "bk-initial";
        initial.textContent = letterOf(source);

        var name = document.createElement("span");
        name.className = "bk-name";
        var sourceName = source.querySelector(".entry-name");
        name.textContent = sourceName ? sourceName.textContent.trim() : "";

        head.appendChild(initial);
        head.appendChild(name);
        wrap.appendChild(head);

        var sourceMeta = source.querySelector(".entry-meta");
        var meta = document.createElement("div");
        meta.className = "bk-meta";
        if (sourceMeta) meta.innerHTML = sourceMeta.innerHTML;
        wrap.appendChild(meta);

        var sourceActions = source.querySelector(".entry-actions");
        if (sourceActions) wrap.appendChild(sourceActions.cloneNode(true));

        return wrap;
    }

    var pages = []; // each: { entries: [sourceEl...], letters: Set }
    for (var i = 0; i < sourceEntries.length; i += ENTRIES_PER_PAGE) {
        var slice = sourceEntries.slice(i, i + ENTRIES_PER_PAGE);
        var letters = [];
        slice.forEach(function (s) {
            var L = letterOf(s);
            if (letters.indexOf(L) < 0) letters.push(L);
        });
        pages.push({ entries: slice, letters: letters });
    }
    if (pages.length === 0) pages.push({ entries: [], letters: [] });
    if (pages.length % 2 === 1) pages.push({ entries: [], letters: [] });

    var spreadCount = pages.length / 2;
    var current = 0;
    var animating = false;

    /* ---------- rendering ---------- */
    function renderInto(innerEl, pageIndex, side) {
        innerEl.innerHTML = "";
        var page = pages[pageIndex];

        var head = document.createElement("div");
        head.className = "page-head";

        var title = document.createElement("span");
        title.className = "page-head-title";
        title.textContent = "Contacts";

        var range = document.createElement("span");
        range.className = "page-head-range";
        if (page && page.letters.length) {
            range.textContent =
                page.letters.length > 1
                    ? page.letters[0] + " – " + page.letters[page.letters.length - 1]
                    : page.letters[0];
        } else {
            range.textContent = "·";
        }

        head.appendChild(title);
        head.appendChild(range);
        innerEl.appendChild(head);

        var list = document.createElement("div");
        list.className = "bk-entries";

        if (!page || page.entries.length === 0) {
            var empty = document.createElement("div");
            empty.className = "bk-empty";
            if (sourceEntries.length === 0 && pageIndex === 0) {
                empty.innerHTML =
                    "<span>Your book is empty…</span>" +
                    '<span class="bk-empty-sub">add your first contact</span>';
            } else {
                empty.innerHTML =
                    "<span>~</span>" +
                    '<span class="bk-empty-sub">this page is blank</span>';
            }
            list.appendChild(empty);
        } else {
            page.entries.forEach(function (src, idx) {
                list.appendChild(buildBookEntry(src, idx));
            });
        }

        innerEl.appendChild(list);

        var num = document.createElement("span");
        num.className = "page-num";
        num.textContent = pageIndex + 1;
        innerEl.appendChild(num);
    }

    function renderSpread(spread) {
        renderInto(pageLeftEl, spread * 2, "left");
        renderInto(pageRightEl, spread * 2 + 1, "right");
    }

    /* ---------- UI state ---------- */
    function updateUI() {
        indicator.textContent = (current + 1) + " / " + spreadCount;
        prevBtn.disabled = current === 0 || animating;
        nextBtn.disabled = current === spreadCount - 1 || animating;

        var activeLetters = pages[current * 2].letters.concat(pages[current * 2 + 1].letters);
        tabsEl.querySelectorAll(".book-tab").forEach(function (tab) {
            tab.classList.toggle("active", activeLetters.indexOf(tab.dataset.letter) >= 0);
        });
    }

    /* ---------- flipping ---------- */
    function setSheetState(state) {
        sheet.classList.remove("at-right", "at-left");
        sheet.classList.add(state);
    }

    function goTo(target) {
        if (animating || target === current || target < 0 || target > spreadCount - 1) return;
        animating = true;
        updateUI();

        var forward = target > current;
        var done = false;

        if (forward) {
            renderInto(sheetFrontEl, current * 2 + 1);
            renderInto(sheetBackEl, target * 2);
            renderInto(pageRightEl, target * 2 + 1);
            sheet.classList.remove("animating");
            setSheetState("at-right");
        } else {
            renderInto(sheetFrontEl, target * 2 + 1);
            renderInto(sheetBackEl, current * 2);
            renderInto(pageLeftEl, target * 2);
            sheet.classList.remove("animating");
            setSheetState("at-left");
        }

        // force reflow so the start state commits before transitioning
        void sheet.offsetWidth;
        sheet.classList.add("animating");
        setSheetState(forward ? "at-left" : "at-right");

        function finish() {
            if (done) return;
            done = true;
            sheet.removeEventListener("transitionend", finish);
            if (forward) {
                renderInto(pageLeftEl, target * 2);
            } else {
                renderInto(pageRightEl, target * 2 + 1);
            }
            sheet.classList.remove("animating");
            current = target;
            animating = false;
            updateUI();
        }

        sheet.addEventListener("transitionend", finish);
        setTimeout(finish, 1250); // safety net if transitionend is missed
    }

    /* ---------- A–Z tabs ---------- */
    var letterSpread = {};
    pages.forEach(function (page, pi) {
        page.letters.forEach(function (L) {
            if (letterSpread[L] === undefined) letterSpread[L] = Math.floor(pi / 2);
        });
    });

    LETTERS.forEach(function (L) {
        var tab = document.createElement("button");
        tab.type = "button";
        tab.className = "book-tab";
        tab.dataset.letter = L;
        tab.textContent = L;
        if (letterSpread[L] !== undefined) {
            tab.classList.add("has-contacts");
            tab.addEventListener("click", function () {
                goTo(letterSpread[L]);
            });
        } else {
            tab.disabled = true;
        }
        tabsEl.appendChild(tab);
    });

    /* ---------- controls ---------- */
    prevBtn.addEventListener("click", function () { goTo(current - 1); });
    nextBtn.addEventListener("click", function () { goTo(current + 1); });

    var cornerNext = document.getElementById("cornerNext");
    var cornerPrev = document.getElementById("cornerPrev");
    if (cornerNext) cornerNext.addEventListener("click", function () { goTo(current + 1); });
    if (cornerPrev) cornerPrev.addEventListener("click", function () { goTo(current - 1); });

    document.addEventListener("keydown", function (e) {
        if (e.target.matches("input, select, textarea")) return;
        if (book.offsetParent === null) return;
        if (e.key === "ArrowRight") goTo(current + 1);
        if (e.key === "ArrowLeft") goTo(current - 1);
    });

    /* ---------- opening ceremony ---------- */
    var opened = false;
    function openBook() {
        if (opened) return;
        opened = true;
        book.classList.add("is-open");
        setTimeout(function () {
            book.classList.add("pages-ready");
        }, 1050);
    }

    renderSpread(0);
    updateUI();

    if (cover) {
        cover.addEventListener("click", openBook);
    }
    setTimeout(openBook, 700);
})();
