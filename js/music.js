
/* =========================================
   CERECITA — MUSIC CONTROLLER
   js/music.js

   Song: Lonely Day
   Artist: System of a Down
========================================= */

(() => {

    "use strict";

    /* ---------- CONFIGURACIÓN ---------- */

    const CONFIG = {

        volume: 0.35,
        fadeDuration: 1800,
        loop: true,
        playOnBegin: true

    };

    /* ---------- ICONOS ---------- */

    const ICONS = {

        play: `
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

                <path d="M9 18V5l12-2v13"/>

                <ellipse cx="6" cy="18" rx="3" ry="3"/>

                <ellipse cx="18" cy="16" rx="3" ry="3"/>

            </svg>
        `,

        pause: `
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

                <rect x="6" y="4" width="4" height="16" rx="1"/>

                <rect x="14" y="4" width="4" height="16" rx="1"/>

            </svg>
        `

    };

    /* ---------- INICIALIZACIÓN ---------- */

    function initMusic() {

        const audio = document.getElementById(
            "backgroundMusic"
        );

        const musicToggle = document.getElementById(
            "musicToggle"
        );

        const beginButton = document.getElementById(
            "beginButton"
        );

        if (!audio || !musicToggle) {

            console.warn(
                "CERECITA: No se encontró el reproductor."
            );

            return;

        }

        let fadeFrame = null;
        let pendingPlay = false;
        let playRequest = 0;

        audio.loop = CONFIG.loop;
        audio.preload = "metadata";
        audio.autoplay = false;

        /* ---------- CONTROL DE VOLUMEN ---------- */

        function setVolume(value) {

            try {

                audio.volume = Math.max(
                    0,
                    Math.min(1, value)
                );

            } catch (error) {

                // Algunos dispositivos móviles
                // controlan el volumen desde el sistema.

            }

        }

        function stopFade() {

            if (fadeFrame !== null) {

                cancelAnimationFrame(fadeFrame);

                fadeFrame = null;

            }

        }

        function fadeVolume(target, duration) {

            stopFade();

            const initialVolume = audio.volume;

            const startTime = performance.now();

            function animate(currentTime) {

                if (audio.paused) {

                    fadeFrame = null;

                    return;

                }

                const elapsed = currentTime - startTime;

                const progress = Math.min(
                    elapsed / duration,
                    1
                );

                const volume =
                    initialVolume +
                    (target - initialVolume) * progress;

                setVolume(volume);

                if (progress < 1) {

                    fadeFrame =
                        requestAnimationFrame(animate);

                } else {

                    fadeFrame = null;

                }

            }

            fadeFrame = requestAnimationFrame(animate);

        }

        /* ---------- ACTUALIZAR BOTÓN ---------- */

        function updateButton() {

            const isPlaying =
                !audio.paused && !audio.ended;

            musicToggle.innerHTML = isPlaying
                ? ICONS.pause
                : ICONS.play;

            musicToggle.classList.toggle(
                "music-playing",
                isPlaying
            );

            const label = isPlaying
                ? "Pausar música"
                : "Reproducir música";

            musicToggle.setAttribute(
                "aria-label",
                label
            );

            musicToggle.setAttribute(
                "title",
                label
            );

            musicToggle.setAttribute(
                "aria-pressed",
                String(isPlaying)
            );

            document.body.classList.toggle(
                "music-active",
                isPlaying
            );

        }

        /* ---------- REPRODUCIR ---------- */

        async function playMusic() {

            if (!audio.paused || pendingPlay) {

                return;

            }

            pendingPlay = true;

            const request = ++playRequest;

            stopFade();

            setVolume(0);

            try {

                // Debe ejecutarse directamente
                // después de una interacción del usuario.

                await audio.play();

                if (
                    request !== playRequest ||
                    audio.paused
                ) {

                    return;

                }

                fadeVolume(
                    CONFIG.volume,
                    CONFIG.fadeDuration
                );

                console.info(
                    "CERECITA: Reproduciendo Lonely Day."
                );

            } catch (error) {

                if (request === playRequest) {

                    console.warn(
                        "CERECITA: No se pudo reproducir la música.",
                        error
                    );

                }

            } finally {

                if (request === playRequest) {

                    pendingPlay = false;

                    updateButton();

                }

            }

        }

        /* ---------- PAUSAR ---------- */

        function pauseMusic() {

            playRequest++;

            pendingPlay = false;

            stopFade();

            audio.pause();

            updateButton();

        }

        /* ---------- ALTERNAR REPRODUCCIÓN ---------- */

        function toggleMusic() {

            if (pendingPlay || !audio.paused) {

                pauseMusic();

            } else {

                playMusic();

            }

        }

        /* ---------- BOTÓN DE MÚSICA ---------- */

        musicToggle.addEventListener(
            "click",
            toggleMusic
        );

        /* ---------- BOTÓN DE BIENVENIDA ---------- */

        if (beginButton && CONFIG.playOnBegin) {

            beginButton.addEventListener(

                "click",

                () => {

                    if (audio.paused) {

                        playMusic();

                    }

                },

                { once: true }

            );

        }

        /* ---------- EVENTOS DEL AUDIO ---------- */

        audio.addEventListener(
            "play",
            updateButton
        );

        audio.addEventListener(
            "playing",
            updateButton
        );

        audio.addEventListener(
            "pause",
            updateButton
        );

        audio.addEventListener(
            "ended",
            updateButton
        );

        audio.addEventListener("error", () => {

            playRequest++;

            pendingPlay = false;

            stopFade();

            updateButton();

            console.error(

                "CERECITA: Error al cargar la canción. " +
                "Verifica la ruta assets/music/lonely-day.m4a.",

                audio.error

            );

        });

        /* ---------- MEDIA SESSION ---------- */

        if (
            "mediaSession" in navigator &&
            "MediaMetadata" in window
        ) {

            try {

                navigator.mediaSession.metadata =
                    new MediaMetadata({

                        title: "Lonely Day",

                        artist: "System of a Down",

                        album: "Hypnotize"

                    });

                navigator.mediaSession.setActionHandler(
                    "play",
                    playMusic
                );

                navigator.mediaSession.setActionHandler(
                    "pause",
                    pauseMusic
                );

            } catch (error) {

                console.info(
                    "CERECITA: Media Session limitada."
                );

            }

        }

        /* ---------- ANIMACIÓN DEL BOTÓN ---------- */

        const musicStyles = document.createElement(
            "style"
        );

        musicStyles.textContent = `

            #musicToggle {
                position: relative;
                isolation: isolate;
            }

            #musicToggle.music-playing {
                background: #e99cba;
                color: #ffffff;
            }

            #musicToggle.music-playing::after {

                content: "";

                position: absolute;

                inset: -3px;

                border: 1.5px solid #e99cba;

                border-radius: inherit;

                pointer-events: none;

                animation:
                    cerecitaMusicPulse
                    2s
                    ease-out
                    infinite;

            }

            body.dark #musicToggle.music-playing {

                background: #722b49;

                color: #ffffff;

            }

            body.dark #musicToggle.music-playing::after {

                border-color: #b65c83;

            }

            @keyframes cerecitaMusicPulse {

                0% {
                    transform: scale(1);
                    opacity: 0.8;
                }

                100% {
                    transform: scale(1.4);
                    opacity: 0;
                }

            }

            @media (prefers-reduced-motion: reduce) {

                #musicToggle.music-playing::after {

                    animation: none;

                }

            }

        `;

        document.head.appendChild(musicStyles);

        /* ---------- ESTADO INICIAL ---------- */

        updateButton();

        console.info(
            "CERECITA: Music Controller iniciado."
        );

    }

    /* ---------- CARGA SEGURA ---------- */

    if (document.readyState === "loading") {

        document.addEventListener(

            "DOMContentLoaded",

            initMusic,

            { once: true }

        );

    } else {

        initMusic();

    }

})();
