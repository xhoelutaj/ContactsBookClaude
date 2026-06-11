/* ============================================================
   fx.js — ambient visual effects (presentation only)
   Particles, reveal-on-view, 3D tilt, split-text, ripples.
   ============================================================ */
(function () {
    "use strict";

    document.documentElement.classList.add("js");

    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* ---------------- floating particle dust ---------------- */
    function initParticles() {
        if (reduceMotion) return;
        var canvas = document.getElementById("fx-particles");
        if (!canvas) return;

        var ctx = canvas.getContext("2d");
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        var particles = [];
        var mouseX = 0.5;
        var mouseY = 0.5;
        var running = true;

        var PALETTE = [
            [239, 135, 52],
            [255, 179, 107],
            [124, 92, 255],
            [233, 236, 248]
        ];

        function resize() {
            canvas.width = window.innerWidth * dpr;
            canvas.height = window.innerHeight * dpr;
        }

        function spawn(count) {
            for (var i = 0; i < count; i++) {
                var depth = 0.25 + Math.random() * 0.75;
                particles.push({
                    x: Math.random(),
                    y: Math.random(),
                    r: (0.6 + Math.random() * 1.8) * depth,
                    depth: depth,
                    vy: (0.008 + Math.random() * 0.02) * depth,
                    vx: (Math.random() - 0.5) * 0.008,
                    phase: Math.random() * Math.PI * 2,
                    twinkle: 1.5 + Math.random() * 2.5,
                    color: PALETTE[(Math.random() * PALETTE.length) | 0]
                });
            }
        }

        function tick(t) {
            if (!running) return;
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            var w = canvas.width;
            var h = canvas.height;
            var px = (mouseX - 0.5) * 36 * dpr;
            var py = (mouseY - 0.5) * 24 * dpr;

            for (var i = 0; i < particles.length; i++) {
                var p = particles[i];
                p.y -= p.vy / 100;
                p.x += p.vx / 100;
                if (p.y < -0.05) { p.y = 1.05; p.x = Math.random(); }
                if (p.x < -0.05) p.x = 1.05;
                if (p.x > 1.05) p.x = -0.05;

                var alpha = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(t / 1000 * p.twinkle + p.phase));
                var c = p.color;
                ctx.beginPath();
                ctx.arc(
                    p.x * w + px * p.depth,
                    p.y * h + py * p.depth,
                    p.r * dpr,
                    0,
                    Math.PI * 2
                );
                ctx.fillStyle = "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + (alpha * p.depth).toFixed(3) + ")";
                ctx.fill();
            }
            requestAnimationFrame(tick);
        }

        window.addEventListener("resize", resize);
        window.addEventListener("mousemove", function (e) {
            mouseX = e.clientX / window.innerWidth;
            mouseY = e.clientY / window.innerHeight;
        });
        document.addEventListener("visibilitychange", function () {
            running = !document.hidden;
            if (running) requestAnimationFrame(tick);
        });

        resize();
        spawn(Math.min(90, Math.floor(window.innerWidth / 16)));
        requestAnimationFrame(tick);
    }

    /* ---------------- reveal on view ---------------- */
    function initReveals() {
        var targets = document.querySelectorAll("[data-reveal]");
        if (!targets.length) return;

        if (reduceMotion || !("IntersectionObserver" in window)) {
            targets.forEach(function (el) { el.classList.add("is-in"); });
            return;
        }

        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                var el = entry.target;
                el.classList.add("is-in");
                var kids = el.querySelectorAll("[data-rv]");
                kids.forEach(function (kid, i) {
                    kid.style.transitionDelay = (120 + i * 90) + "ms";
                });
                io.unobserve(el);
            });
        }, { threshold: 0.12 });

        targets.forEach(function (el) { io.observe(el); });
    }

    /* ---------------- split-text headline ---------------- */
    function initSplitText() {
        document.querySelectorAll("[data-split]").forEach(function (el) {
            var text = el.textContent;
            el.textContent = "";
            el.setAttribute("aria-label", text.trim());
            var idx = 0;
            text.split("").forEach(function (ch) {
                if (ch.trim() === "") {
                    el.appendChild(document.createTextNode(ch));
                    return;
                }
                var span = document.createElement("span");
                span.className = "split-ch";
                span.setAttribute("aria-hidden", "true");
                span.style.setProperty("--i", idx++);
                span.textContent = ch;
                el.appendChild(span);
            });
        });
    }

    /* ---------------- 3D tilt cards ---------------- */
    function initTilt() {
        if (reduceMotion) return;
        document.querySelectorAll("[data-tilt]").forEach(function (el) {
            var glare = document.createElement("div");
            glare.className = "tilt-glare";
            el.appendChild(glare);

            el.addEventListener("mousemove", function (e) {
                var rect = el.getBoundingClientRect();
                var rx = (e.clientX - rect.left) / rect.width;
                var ry = (e.clientY - rect.top) / rect.height;
                var tiltX = (0.5 - ry) * 10;
                var tiltY = (rx - 0.5) * 12;
                el.style.transform =
                    "perspective(900px) rotateX(" + tiltX.toFixed(2) + "deg) rotateY(" + tiltY.toFixed(2) + "deg) translateY(-4px)";
                el.style.setProperty("--glare-x", (rx * 100).toFixed(1) + "%");
                el.style.setProperty("--glare-y", (ry * 100).toFixed(1) + "%");
            });

            el.addEventListener("mouseleave", function () {
                el.style.transform = "";
            });
        });
    }

    /* ---------------- button ripples ---------------- */
    function initRipples() {
        if (reduceMotion) return;
        document.addEventListener("click", function (e) {
            var btn = e.target.closest(".btn");
            if (!btn) return;
            var rect = btn.getBoundingClientRect();
            var d = Math.max(rect.width, rect.height);
            var ripple = document.createElement("span");
            ripple.className = "ripple";
            ripple.style.width = ripple.style.height = d + "px";
            ripple.style.left = (e.clientX - rect.left - d / 2) + "px";
            ripple.style.top = (e.clientY - rect.top - d / 2) + "px";
            btn.appendChild(ripple);
            setTimeout(function () { ripple.remove(); }, 650);
        });
    }

    function boot() {
        initSplitText();
        initReveals();
        initTilt();
        initRipples();
        initParticles();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", boot);
    } else {
        boot();
    }
})();
