
/* ==========================================
   CERECITA 2.0
   CONTROLADOR PRINCIPAL
   js/app.js
========================================== */

(() => {

    "use strict";


    /* ======================================
       01. CONFIGURACIÓN GENERAL
    ====================================== */

    const CONFIG = {

        relationshipStart: "2026-07-17T00:00:00-06:00",

        birthday: "2026-12-03T00:00:00-06:00",

        counterInterval: 1000,

        backToTopThreshold: 700

    };

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    const scrollBehavior = () =>
        reducedMotion.matches ? "auto" : "smooth";


    /* ======================================
       02. CONTADOR DE NUESTRA HISTORIA
    ====================================== */

    function initRelationshipCounter() {

        const elements = {

            days: document.getElementById("daysTogether"),

            hours: document.getElementById("hoursTogether"),

            minutes: document.getElementById("minutesTogether"),

            seconds: document.getElementById("secondsTogether")

        };

        const start = Date.parse(CONFIG.relationshipStart);

        if (
            !Object.values(elements).some(Boolean) ||
            !Number.isFinite(start)
        ) return;

        function update() {

            const total = Math.floor(
                Math.max(0, Date.now() - start) / 1000
            );

            const values = {

                days: Math.floor(total / 86400),

                hours: Math.floor(total % 86400 / 3600),

                minutes: Math.floor(total % 3600 / 60),

                seconds: total % 60

            };

            Object.entries(elements).forEach(([key, element]) => {

                if (!element) return;

                const value = String(values[key]).padStart(
                    key === "days" ? 1 : 2,
                    "0"
                );

                if (element.textContent !== value) {
                    element.textContent = value;
                }

            });

        }

        update();

        setInterval(update, CONFIG.counterInterval);

        document.addEventListener("visibilitychange", () => {

            if (!document.hidden) update();

        });

        window.addEventListener("pageshow", update);

    }


    /* ======================================
       03. BOTÓN DE BIENVENIDA
    ====================================== */

    function initBeginButton() {

        const button = document.getElementById("beginButton");

        const story = document.getElementById("historia");

        if (!button || !story) return;

        button.addEventListener("click", event => {

            event.preventDefault();

            story.scrollIntoView({

                behavior: scrollBehavior(),

                block: "start"

            });

            document.dispatchEvent(
                new CustomEvent("cerecita:started")
            );

        });

    }


    /* ======================================
       04. ANIMACIONES AL DESPLAZARSE
    ====================================== */

    function initScrollAnimations() {

        const selectors = [

            /* TÍTULOS */

            ".section:not(.hero) .section-heading",

            /* NOSOTROS */

            "#historia .story-content > p",

            ".story-quote",

            ".relationship-counter",

            /* RECUERDOS */

            ".photo-item",

            ".photo-frame",

            ".photo-message",

            ".gallery-footer",

            /* GABY */

            ".love-note",

            ".note-card",

            ".gaby-ending",

            /* CERECITA */

            ".cerecita-content > p",

            ".cerecita-photo",

            ".cerecita-promise",

            /* ELA */

            ".ela-content",

            /* CARTA */

            ".letter-paper",

            ".letter-promise",

            /* REGALO */

            ".gift-section .envelope",

            "#envelopeHint",

            /* DESPEDIDA */

            ".footer h2",

            ".footer-signature",

            /* ELEMENTOS ADICIONALES */

            ".animate-on-scroll"

        ];

        const elements = document.querySelectorAll(
            selectors.join(",")
        );

        /*
           Si el navegador no soporta IntersectionObserver
           o el usuario prefiere movimiento reducido,
           el contenido permanece visible.
        */

        if (
            reducedMotion.matches ||
            !("IntersectionObserver" in window)
        ) return;

        const observer = new IntersectionObserver(entries => {

            entries.forEach(entry => {

                if (!entry.isIntersecting) return;

                entry.target.classList.add("visible");

                observer.unobserve(entry.target);

            });

        }, {

            threshold: 0,

            rootMargin: "0px 0px -20px 0px"

        });

        elements.forEach(element => {

            element.classList.add("animate-on-scroll");

            observer.observe(element);

        });

    }


    /* ======================================
       05. BARRA DE PROGRESO
    ====================================== */

    function initScrollProgress() {

        const progress = document.createElement("div");

        progress.className = "page-scroll-progress";

        progress.setAttribute("aria-hidden", "true");

        document.body.appendChild(progress);

        let scheduled = false;

        function update() {

            const root =
                document.scrollingElement ||
                document.documentElement;

            const available =
                root.scrollHeight - root.clientHeight;

            const ratio =
                available > 0
                    ? root.scrollTop / available
                    : 0;

            progress.style.transform =
                `scaleX(${Math.max(0, Math.min(1, ratio))})`;

            scheduled = false;

        }

        function schedule() {

            if (scheduled) return;

            scheduled = true;

            requestAnimationFrame(update);

        }

        window.addEventListener(
            "scroll",
            schedule,
            { passive: true }
        );

        window.addEventListener("resize", schedule);

        window.addEventListener("load", schedule);

        window.addEventListener("pageshow", schedule);

        document.addEventListener("load", schedule, true);

        document.addEventListener(
            "cerecita:giftrevealed",
            schedule
        );

        /*
           Recalcular el progreso cuando cambie
           la altura del contenido.
        */

        if ("ResizeObserver" in window) {

            const observer = new ResizeObserver(schedule);

            observer.observe(document.body);

        }

        update();

    }


    /* ======================================
       06. BOTÓN VOLVER AL INICIO
    ====================================== */

    function initBackToTop() {

        const button = document.createElement("button");

        button.type = "button";

        button.className = "back-to-top";

        button.setAttribute(
            "aria-label",
            "Volver al inicio"
        );

        button.title = "Volver al inicio";

        button.innerHTML = `

            <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true">

                <path d="M12 19V5"/>

                <path d="m5 12 7-7 7 7"/>

            </svg>

        `;

        document.body.appendChild(button);

        function update() {

            const show =
                window.scrollY > CONFIG.backToTopThreshold;

            button.classList.toggle("visible", show);

            button.tabIndex = show ? 0 : -1;

        }

        button.addEventListener("click", () => {

            window.scrollTo({

                top: 0,

                behavior: scrollBehavior()

            });

        });

        window.addEventListener(
            "scroll",
            update,
            { passive: true }
        );

        window.addEventListener("pageshow", update);

        update();

    }


    /* ======================================
       07. CUMPLEAÑOS DE MI CERECITA
    ====================================== */

    function initBirthday() {

        const birthday = Date.parse(CONFIG.birthday);

        function update() {

            const now = Date.now();

            document.body.classList.toggle(

                "birthday-active",

                now >= birthday &&
                now < birthday + 86400000

            );

        }

        update();

        setInterval(update, 30000);

        document.addEventListener(
            "visibilitychange",
            update
        );

        window.addEventListener("pageshow", update);

    }


    /* ======================================
       08. ESTILOS COMPLEMENTARIOS
    ====================================== */

    function initAdditionalStyles() {

        const styles = document.createElement("style");

        styles.id = "cerecita-app-styles";

        styles.textContent = `

            /* BARRA DE PROGRESO */

            .page-scroll-progress {

                position: fixed;

                top: 0;

                left: 0;

                width: 100%;

                height: 3px;

                background: linear-gradient(
                    90deg,
                    #f5c2d5,
                    #dc82a6,
                    #b74d76
                );

                transform: scaleX(0);

                transform-origin: left center;

                z-index: 10000;

                pointer-events: none;

            }


            body.dark .page-scroll-progress {

                background: linear-gradient(
                    90deg,
                    #722b49,
                    #b74d76,
                    #efb2ca
                );

            }


            /* BOTÓN VOLVER AL INICIO */

            .back-to-top {

                position: fixed;

                right: calc(
                    18px + env(safe-area-inset-right, 0px)
                );

                bottom: calc(
                    18px + env(safe-area-inset-bottom, 0px)
                );

                width: 48px;

                height: 48px;

                display: flex;

                align-items: center;

                justify-content: center;

                border: 1px solid var(--border, #edc5d5);

                border-radius: 50%;

                background: var(--glass, #fff);

                color: var(--pink-dark, #b74d76);

                box-shadow:
                    0 8px 25px rgba(183,77,118,.15);

                backdrop-filter: blur(12px);

                -webkit-backdrop-filter: blur(12px);

                opacity: 0;

                visibility: hidden;

                pointer-events: none;

                transform: translateY(15px);

                transition:

                    opacity .35s ease,

                    transform .35s ease,

                    visibility .35s ease;

                z-index: 900;

            }


            .back-to-top.visible {

                opacity: 1;

                visibility: visible;

                pointer-events: auto;

                transform: translateY(0);

            }


            .back-to-top:active {

                transform: scale(.92);

            }


            body.dark .back-to-top {

                background: rgba(40,23,37,.9);

                color: #efb2ca;

            }


            /* DETALLE ESPECIAL DE CUMPLEAÑOS */

            body.birthday-active .hero-date {

                border-color: var(--pink-medium);

                box-shadow:
                    0 0 24px rgba(233,141,178,.28);

            }


            body.birthday-active .hero-date::after {

                content: " ♡";

                color: var(--pink-dark);

            }


            /* RESPONSIVE */

            @media (max-width: 480px) {

                .back-to-top {

                    width: 44px;

                    height: 44px;

                }

            }


            /* ACCESIBILIDAD */

            @media (prefers-reduced-motion: reduce) {

                .back-to-top {

                    transition: none !important;

                }

            }

        `;

        document.head.appendChild(styles);

    }


    /* ======================================
       09. INICIALIZACIÓN GENERAL
    ====================================== */

    function initApp() {

        if (
            document.body.classList.contains("app-ready")
        ) return;

        initAdditionalStyles();

        initRelationshipCounter();

        initBeginButton();

        initScrollAnimations();

        initScrollProgress();

        initBackToTop();

        initBirthday();

        document.body.classList.add("app-ready");

        console.info(
            "CERECITA 2.0 — Hecho con amor para Gaby. ♡"
        );

    }


    /* ======================================
       10. CARGA SEGURA
    ====================================== */

    if (document.readyState === "loading") {

        document.addEventListener(

            "DOMContentLoaded",

            initApp,

            { once: true }

        );

    } else {

        initApp();

    }

})();


/* ==========================================
   FIN — CERECITA 2.0

   PARA MI MAMI.
   PARA MI GABY.
   PARA MI ELA.
   PARA MI CERECITA.

   CON TODO MI AMOR,
   TU YAYI.
========================================== */
