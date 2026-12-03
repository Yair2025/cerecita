
/* =========================================
   CERECITA — THEME CONTROLLER
   js/theme.js
========================================= */

(() => {

    "use strict";

    const STORAGE_KEY = "cerecita-theme";

    const THEMES = {
        LIGHT: "light",
        DARK: "dark"
    };

    /* ---------- ICONOS SVG ---------- */

    const ICONS = {

        moon: `
            <svg xmlns="http://www.w3.org/2000/svg"
                 width="22"
                 height="22"
                 viewBox="0 0 24 24"
                 fill="none"
                 stroke="currentColor"
                 stroke-width="1.8"
                 stroke-linecap="round"
                 stroke-linejoin="round"
                 aria-hidden="true">

                <path d="M20.9 13.35A9 9 0 0 1
                         10.65 3.1
                         9 9 0 1 0 20.9 13.35Z"/>

            </svg>
        `,

        sun: `
            <svg xmlns="http://www.w3.org/2000/svg"
                 width="22"
                 height="22"
                 viewBox="0 0 24 24"
                 fill="none"
                 stroke="currentColor"
                 stroke-width="1.8"
                 stroke-linecap="round"
                 stroke-linejoin="round"
                 aria-hidden="true">

                <circle cx="12" cy="12" r="4"/>

                <path d="M12 2v2
                         M12 20v2
                         M4.93 4.93l1.42 1.42
                         M17.65 17.65l1.42 1.42
                         M2 12h2
                         M20 12h2
                         M4.93 19.07l1.42-1.42
                         M17.65 6.35l1.42-1.42"/>

            </svg>
        `

    };

    /* ---------- INICIALIZACIÓN ---------- */

    function initTheme() {

        const body = document.body;
        const themeToggle = document.getElementById("themeToggle");

        if (!themeToggle) {

            console.warn(
                "CERECITA: No se encontró el botón de tema."
            );

            return;

        }

        let currentTheme = THEMES.LIGHT;

        /* ---------- RECUPERAR TEMA ---------- */

        function getSavedTheme() {

            try {

                const savedTheme = localStorage.getItem(STORAGE_KEY);

                if (
                    savedTheme === THEMES.LIGHT ||
                    savedTheme === THEMES.DARK
                ) {

                    return savedTheme;

                }

            } catch (error) {

                console.warn(
                    "CERECITA: No se pudo recuperar el tema.",
                    error
                );

            }

            return THEMES.LIGHT;

        }

        /* ---------- GUARDAR TEMA ---------- */

        function saveTheme(theme) {

            try {

                localStorage.setItem(STORAGE_KEY, theme);

            } catch (error) {

                console.warn(
                    "CERECITA: No se pudo guardar el tema.",
                    error
                );

            }

        }

        /* ---------- COLOR DEL NAVEGADOR ---------- */

        function updateBrowserColor(isDark) {

            let themeColor = document.querySelector(
                'meta[name="theme-color"]'
            );

            if (!themeColor) {

                themeColor = document.createElement("meta");

                themeColor.setAttribute("name", "theme-color");

                document.head.appendChild(themeColor);

            }

            themeColor.setAttribute(
                "content",
                isDark ? "#1b121b" : "#fff5f8"
            );

        }

        /* ---------- ACTUALIZAR BOTÓN ---------- */

        function updateButton(isDark) {

            themeToggle.innerHTML = isDark
                ? ICONS.sun
                : ICONS.moon;

            const label = isDark
                ? "Activar modo claro"
                : "Activar modo oscuro";

            themeToggle.setAttribute("aria-label", label);

            themeToggle.setAttribute("title", label);

            themeToggle.setAttribute(
                "aria-pressed",
                String(isDark)
            );

        }

        /* ---------- APLICAR TEMA ---------- */

        function applyTheme(theme, persist = true) {

            const isDark = theme === THEMES.DARK;

            currentTheme = isDark
                ? THEMES.DARK
                : THEMES.LIGHT;

            body.classList.toggle("dark", isDark);

            document.documentElement.style.colorScheme =
                isDark ? "dark" : "light";

            updateButton(isDark);

            updateBrowserColor(isDark);

            if (persist) {

                saveTheme(currentTheme);

            }

            /* Evento para otros módulos */

            document.dispatchEvent(
                new CustomEvent("cerecita:themechange", {

                    detail: {
                        theme: currentTheme,
                        isDark: isDark
                    }

                })
            );

        }

        /* ---------- CAMBIAR TEMA ---------- */

        function toggleTheme() {

            const nextTheme =
                currentTheme === THEMES.LIGHT
                    ? THEMES.DARK
                    : THEMES.LIGHT;

            applyTheme(nextTheme);

        }

        /* ---------- TRANSICIONES ---------- */

        const transitionStyles = document.createElement("style");

        transitionStyles.textContent = `

            body,
            .topbar,
            .section,
            .note-card,
            .counter-item,
            .photo-frame,
            .reveal-card,
            .icon-button,
            footer {

                transition-property:
                    background-color,
                    color,
                    border-color,
                    box-shadow,
                    transform;

                transition-duration: 0.4s;

                transition-timing-function: ease;

            }

            @media (prefers-reduced-motion: reduce) {

                body,
                .topbar,
                .section,
                .note-card,
                .counter-item,
                .photo-frame,
                .reveal-card,
                .icon-button,
                footer {

                    transition-duration: 0.01ms;

                }

            }

        `;

        document.head.appendChild(transitionStyles);

        /* ---------- EVENTOS ---------- */

        themeToggle.addEventListener("click", toggleTheme);

        window.addEventListener("storage", (event) => {

            if (event.key === STORAGE_KEY) {

                const newTheme =
                    event.newValue === THEMES.DARK
                        ? THEMES.DARK
                        : THEMES.LIGHT;

                applyTheme(newTheme, false);

            }

        });

        /* ---------- CARGAR TEMA INICIAL ---------- */

        applyTheme(getSavedTheme(), false);

        console.info("CERECITA: Theme Controller iniciado.");

    }

    /* ---------- CARGA SEGURA ---------- */

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            initTheme,
            { once: true }
        );

    } else {

        initTheme();

    }

})();
