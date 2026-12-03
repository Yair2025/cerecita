
/* =========================================
   CERECITA — ENVELOPE CONTROLLER
   js/envelope.js
========================================= */

(() => {

    "use strict";

    const CONFIG = {

        openingDuration: 1400,

        transitionDuration: 450,

        birthday: "03 · 12 · 2026"

    };

    function initEnvelope() {

        const envelope = document.getElementById(
            "openEnvelope"
        );

        const revealCard = document.getElementById(
            "revealCard"
        );

        const envelopeHint = document.getElementById(
            "envelopeHint"
        );

        if (!envelope || !revealCard) {

            console.warn(
                "CERECITA: No se encontró el sobre del regalo."
            );

            return;

        }

        let opened = false;
        let active = false;
        let currentStage = 0;
        let previousFocus = null;
        let previousOverflow = "";
        let transitionTimer = null;

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        );

        /* ---------- MENSAJES DE LA EXPERIENCIA ---------- */

        const stages = [

            {
                theme: "sweet",

                label: "PARA MI CERECITA",

                title: "Hay algo que quiero decirte...",

                message:
                    "Desde que llegaste a mi vida, " +
                    "hay momentos que quisiera guardar para siempre.",

                symbol: "♡",

                button: "Continuar"
            },

            {
                theme: "dark",

                label: "LONELY DAY",

                title: "Hay canciones que se escuchan.",

                message:
                    "Y otras que se quedan en la piel.",

                symbol: "∞",

                button: "Siguiente"
            },

            {
                theme: "wine",

                label: "TÚ Y YO",

                title: "Una canción. Dos personas.",

                message:
                    "Algo que represente lo nuestro, " +
                    "algo que podamos llevar siempre con nosotros.",

                symbol: "♡",

                button: "Descubrir mi regalo"
            },

            {
                theme: "sweet",

                label: CONFIG.birthday,

                title: "Nuestro primer tatuaje juntos.",

                message:
                    "Quiero que elijamos juntos el diseño " +
                    "de algo que llevaremos siempre con nosotros.",

                symbol: "∞",

                button: "Ver mi regalo"
            }

        ];

        /* ---------- CREAR EXPERIENCIA ---------- */

        const experience = document.createElement("div");

        experience.id = "giftExperience";

        experience.className = "gift-experience";

        experience.setAttribute("role", "dialog");

        experience.setAttribute("aria-modal", "true");

        experience.setAttribute("aria-label", "Tu regalo");

        experience.setAttribute("aria-hidden", "true");

        experience.inert = true;

        experience.innerHTML = `

            <div class="gift-progress"></div>

            <button
                type="button"
                class="gift-close"
                aria-label="Cerrar sorpresa">
                &times;
            </button>

            <div class="gift-stage">

                <span class="gift-label"></span>

                <div
                    class="gift-symbol"
                    aria-hidden="true">
                </div>

                <h2 class="gift-title"></h2>

                <p class="gift-message"></p>

                <button
                    type="button"
                    class="gift-next">
                </button>

            </div>

            <div class="gift-brand">
                C E R E C I T A
            </div>

            <div
                class="gift-particles"
                aria-hidden="true">
            </div>

        `;

        document.body.appendChild(experience);

        /* ---------- ELEMENTOS ---------- */

        const stage = experience.querySelector(
            ".gift-stage"
        );

        const label = experience.querySelector(
            ".gift-label"
        );

        const symbol = experience.querySelector(
            ".gift-symbol"
        );

        const title = experience.querySelector(
            ".gift-title"
        );

        const message = experience.querySelector(
            ".gift-message"
        );

        const nextButton = experience.querySelector(
            ".gift-next"
        );

        const closeButton = experience.querySelector(
            ".gift-close"
        );

        const progress = experience.querySelector(
            ".gift-progress"
        );

        const particles = experience.querySelector(
            ".gift-particles"
        );

        /* ---------- INDICADORES ---------- */

        stages.forEach(() => {

            const indicator = document.createElement("span");

            indicator.className = "gift-progress-item";

            progress.appendChild(indicator);

        });

        function updateProgress() {

            const indicators = progress.querySelectorAll(
                ".gift-progress-item"
            );

            indicators.forEach((indicator, index) => {

                indicator.classList.toggle(
                    "completed",
                    index <= currentStage
                );

            });

        }

        /* ---------- PARTÍCULAS DECORATIVAS ---------- */

        function createParticles() {

            particles.replaceChildren();

            if (reducedMotion.matches) return;

            const symbols = ["♡", "✦", "♥", "·"];

            for (let i = 0; i < 18; i++) {

                const particle = document.createElement(
                    "span"
                );

                particle.textContent =
                    symbols[i % symbols.length];

                particle.style.left =
                    `${Math.random() * 100}%`;

                particle.style.fontSize =
                    `${12 + Math.random() * 20}px`;

                particle.style.animationDelay =
                    `${Math.random() * 6}s`;

                particle.style.animationDuration =
                    `${7 + Math.random() * 6}s`;

                particles.appendChild(particle);

            }

        }

        /* ---------- MOSTRAR ETAPA ---------- */

        function renderStage() {

            const data = stages[currentStage];

            experience.dataset.theme = data.theme;

            label.textContent = data.label;

            symbol.textContent = data.symbol;

            title.textContent = data.title;

            message.textContent = data.message;

            nextButton.textContent = data.button;

            updateProgress();

            stage.classList.remove("stage-enter");

            void stage.offsetWidth;

            stage.classList.add("stage-enter");

        }

        /* ---------- ABRIR EXPERIENCIA ---------- */

        function openExperience() {

            if (active) return;

            active = true;

            currentStage = 0;

            previousFocus = document.activeElement;

            previousOverflow =
                document.body.style.overflow;

            document.body.style.overflow = "hidden";

            experience.inert = false;

            experience.setAttribute(
                "aria-hidden",
                "false"
            );

            renderStage();

            createParticles();

            experience.classList.add("active");

            nextButton.focus({
                preventScroll: true
            });

        }

        /* ---------- CERRAR EXPERIENCIA ---------- */

        function closeExperience() {

            if (!active) return;

            active = false;

            clearTimeout(transitionTimer);

            stage.classList.remove("stage-exit");

            nextButton.disabled = false;

            experience.classList.remove("active");

            experience.inert = true;

            experience.setAttribute(
                "aria-hidden",
                "true"
            );

            document.body.style.overflow =
                previousOverflow;

            previousFocus?.focus({
                preventScroll: true
            });

        }

        /* ---------- MOSTRAR REGALO FINAL ---------- */

        function revealGift() {

            closeExperience();

            revealCard.hidden = false;

            revealCard.inert = false;

            revealCard.setAttribute(
                "aria-hidden",
                "false"
            );

            revealCard.classList.add("show");

            envelope.setAttribute(
                "aria-expanded",
                "true"
            );

            if (envelopeHint) {

                envelopeHint.textContent =
                    "Feliz cumpleaños, mi Cerecita ♡";

            }

            requestAnimationFrame(() => {

                revealCard.scrollIntoView({

                    behavior: reducedMotion.matches
                        ? "instant"
                        : "smooth",

                    block: "center"

                });

            });

            document.dispatchEvent(
                new CustomEvent("cerecita:giftrevealed")
            );

        }

        /* ---------- SIGUIENTE ETAPA ---------- */

        function nextStage() {

            if (!active || nextButton.disabled) return;

            if (currentStage === stages.length - 1) {

                revealGift();

                return;

            }

            nextButton.disabled = true;

            stage.classList.remove("stage-enter");

            stage.classList.add("stage-exit");

            transitionTimer = setTimeout(() => {

                if (!active) return;

                currentStage++;

                stage.classList.remove("stage-exit");

                renderStage();

                nextButton.disabled = false;

                nextButton.focus({
                    preventScroll: true
                });

            }, reducedMotion.matches
                ? 0
                : CONFIG.transitionDuration
            );

        }

        /* ---------- ABRIR SOBRE ---------- */

        function openEnvelope() {

            if (active) return;

            if (opened) {

                openExperience();

                return;

            }

            opened = true;

            envelope.classList.add("open");

            if (envelopeHint) {

                envelopeHint.textContent =
                    "Una última sorpresa para ti...";

            }

            setTimeout(() => {

                openExperience();

            }, reducedMotion.matches
                ? 0
                : CONFIG.openingDuration
            );

        }

        /* ---------- EVENTOS ---------- */

        envelope.addEventListener(
            "click",
            openEnvelope
        );

        if (envelope.tagName !== "BUTTON") {

            envelope.setAttribute("role", "button");

            envelope.setAttribute("tabindex", "0");

            envelope.addEventListener(
                "keydown",
                (event) => {

                    if (
                        event.key === "Enter" ||
                        event.key === " "
                    ) {

                        event.preventDefault();

                        openEnvelope();

                    }

                }
            );

        }

        envelope.setAttribute(
            "aria-controls",
            "revealCard"
        );

        envelope.setAttribute(
            "aria-expanded",
            "false"
        );

        nextButton.addEventListener(
            "click",
            nextStage
        );

        closeButton.addEventListener(
            "click",
            closeExperience
        );

        document.addEventListener(
            "keydown",
            (event) => {

                if (!active) return;

                if (event.key === "Escape") {

                    closeExperience();

                }

                if (event.key === "Tab") {

                    const buttons = [
                        closeButton,
                        nextButton
                    ].filter(button => !button.disabled);

                    const first = buttons[0];

                    const last =
                        buttons[buttons.length - 1];

                    if (
                        event.shiftKey &&
                        document.activeElement === first
                    ) {

                        event.preventDefault();

                        last.focus();

                    } else if (
                        !event.shiftKey &&
                        document.activeElement === last
                    ) {

                        event.preventDefault();

                        first.focus();

                    }

                }

            }
        );

        /* ---------- ESTILOS DE LA EXPERIENCIA ---------- */

        const styles = document.createElement("style");

        styles.textContent = `

            .gift-experience {

                --gift-text: #963d61;
                --gift-accent: #bd557e;
                --gift-button: #b74d76;

                position: fixed;

                inset: 0;

                z-index: 100000;

                display: flex;

                flex-direction: column;

                align-items: center;

                justify-content: center;

                padding: 30px;

                background: linear-gradient(
                    145deg,
                    #fff8fb,
                    #f9d8e6,
                    #fff1f6
                );

                color: var(--gift-text);

                opacity: 0;

                visibility: hidden;

                pointer-events: none;

                overflow: hidden;

                transition:
                    opacity 0.5s ease,
                    visibility 0.5s ease,
                    background 0.5s ease;

            }

            .gift-experience.active {

                opacity: 1;

                visibility: visible;

                pointer-events: auto;

            }

            /* ---------- PALETAS ---------- */

            .gift-experience[data-theme="dark"] {

                --gift-text: #ffffff;
                --gift-accent: #e6a0bc;
                --gift-button: #722b49;

                background: radial-gradient(
                    ellipse at center,
                    #392035,
                    #140e16 75%
                );

            }

            .gift-experience[data-theme="wine"] {

                --gift-text: #fff0f5;
                --gift-accent: #f4b8cd;
                --gift-button: #a13f64;

                background: linear-gradient(
                    145deg,
                    #260b18,
                    #681c38,
                    #32101f
                );

            }

            /* ---------- PROGRESO ---------- */

            .gift-progress {

                position: absolute;

                top: max(
                    20px,
                    calc(env(safe-area-inset-top) + 12px)
                );

                left: 20px;

                right: 20px;

                display: flex;

                gap: 6px;

                z-index: 5;

            }

            .gift-progress-item {

                flex: 1;

                height: 4px;

                border-radius: 20px;

                background: var(--gift-accent);

                opacity: 0.2;

                transition: opacity 0.4s ease;

            }

            .gift-progress-item.completed {

                opacity: 1;

            }

            /* ---------- BOTÓN CERRAR ---------- */

            .gift-close {

                position: absolute;

                top: max(
                    40px,
                    calc(env(safe-area-inset-top) + 30px)
                );

                right: 20px;

                width: 44px;

                height: 44px;

                border: 1px solid currentColor;

                border-radius: 50%;

                background: transparent;

                color: var(--gift-text);

                font-size: 1.8rem;

                cursor: pointer;

                z-index: 10;

            }

            /* ---------- CONTENIDO ---------- */

            .gift-stage {

                position: relative;

                z-index: 2;

                width: 100%;

                max-width: 650px;

                max-height: 75vh;

                max-height: 75dvh;

                overflow-y: auto;

                display: flex;

                flex-direction: column;

                align-items: center;

                gap: 24px;

                text-align: center;

            }

            .gift-label {

                color: var(--gift-accent);

                font-size: 0.75rem;

                font-weight: 600;

                letter-spacing: 5px;

            }

            .gift-symbol {

                color: var(--gift-accent);

                font-size: clamp(4rem, 18vw, 8rem);

                line-height: 1;

                animation:
                    cerecitaGiftHeartbeat
                    3s
                    ease-in-out
                    infinite;

            }

            .gift-title {

                font-family:
                    "Playfair Display",
                    Georgia,
                    serif;

                font-size:
                    clamp(2.3rem, 8vw, 4.5rem);

                line-height: 1.12;

                color: var(--gift-text);

                margin: 0;

            }

            .gift-message {

                max-width: 440px;

                font-size:
                    clamp(1rem, 3.5vw, 1.2rem);

                line-height: 1.8;

                color: var(--gift-text);

                opacity: 0.85;

                margin: 0;

            }

            /* ---------- BOTÓN CONTINUAR ---------- */

            .gift-next {

                margin-top: 15px;

                padding: 16px 32px;

                min-height: 48px;

                border: none;

                border-radius: 100px;

                background: var(--gift-button);

                color: #ffffff;

                font-size: 0.95rem;

                font-weight: 600;

                cursor: pointer;

                box-shadow:
                    0 10px 30px rgba(0,0,0,0.12);

                transition:
                    transform 0.3s ease,
                    opacity 0.3s ease;

            }

            .gift-next:active {

                transform: scale(0.96);

            }

            .gift-next:disabled {

                opacity: 0.5;

                cursor: default;

            }

            /* ---------- MARCA ---------- */

            .gift-brand {

                position: absolute;

                bottom: max(
                    25px,
                    calc(env(safe-area-inset-bottom) + 15px)
                );

                color: var(--gift-accent);

                font-size: 0.65rem;

                letter-spacing: 5px;

                opacity: 0.7;

            }

            /* ---------- PARTÍCULAS ---------- */

            .gift-particles {

                position: absolute;

                inset: 0;

                pointer-events: none;

                overflow: hidden;

            }

            .gift-particles span {

                position: absolute;

                bottom: -40px;

                color: var(--gift-accent);

                opacity: 0;

                animation-name: cerecitaGiftFloat;

                animation-timing-function: linear;

                animation-iteration-count: infinite;

            }

            /* ---------- ANIMACIONES ---------- */

            .stage-enter {

                animation:
                    cerecitaGiftEnter
                    0.8s
                    ease
                    both;

            }

            .stage-exit {

                animation:
                    cerecitaGiftExit
                    0.45s
                    ease
                    both;

            }

            @keyframes cerecitaGiftEnter {

                from {

                    opacity: 0;

                    transform:
                        translateY(35px) scale(0.95);

                }

                to {

                    opacity: 1;

                    transform:
                        translateY(0) scale(1);

                }

            }

            @keyframes cerecitaGiftExit {

                from {

                    opacity: 1;

                    transform: translateY(0);

                }

                to {

                    opacity: 0;

                    transform: translateY(-25px);

                }

            }

            @keyframes cerecitaGiftHeartbeat {

                0%, 100% {

                    transform: scale(1);

                }

                50% {

                    transform: scale(1.12);

                }

            }

            @keyframes cerecitaGiftFloat {

                0% {

                    transform: translateY(0);

                    opacity: 0;

                }

                20% {

                    opacity: 0.35;

                }

                80% {

                    opacity: 0.2;

                }

                100% {

                    transform:
                        translateY(-115vh) rotate(45deg);

                    opacity: 0;

                }

            }

            /* ---------- RESPONSIVE ---------- */

            @media (max-width: 480px) {

                .gift-experience {

                    padding: 25px;

                }

                .gift-stage {

                    gap: 20px;

                }

                .gift-label {

                    letter-spacing: 3px;

                }

                .gift-title {

                    font-size: clamp(
                        2rem,
                        9vw,
                        3rem
                    );

                }

                .gift-next {

                    width: 100%;

                    max-width: 280px;

                }

            }

            /* ---------- ACCESIBILIDAD ---------- */

            @media (prefers-reduced-motion: reduce) {

                .gift-experience {

                    transition: none;

                }

                .gift-symbol,
                .stage-enter,
                .stage-exit {

                    animation: none;

                }

                .gift-particles {

                    display: none;

                }

            }

        `;

        document.head.appendChild(styles);

        /* ---------- ESTADO INICIAL ---------- */

        revealCard.classList.remove("show");

        revealCard.hidden = true;

        revealCard.inert = true;

        revealCard.setAttribute(
            "aria-hidden",
            "true"
        );

        console.info(
            "CERECITA: Envelope Controller iniciado."
        );

    }

    /* ---------- CARGA SEGURA ---------- */

    if (document.readyState === "loading") {

        document.addEventListener(

            "DOMContentLoaded",

            initEnvelope,

            { once: true }

        );

    } else {

        initEnvelope();

    }

})();
