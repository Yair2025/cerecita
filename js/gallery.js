
/* ==========================================
   CERECITA 2.0
   GALERÍA DE RECUERDOS
   js/gallery.js
========================================== */

(() => {

    "use strict";

    function initGallery() {

        const gallery = document.querySelector(".photo-gallery");

        if (!gallery) return;

        if (document.getElementById("galleryLightbox")) return;


        /* ======================================
           01. VARIABLES
        ====================================== */

        let photos = [];
        let currentIndex = 0;
        let isOpen = false;

        let previousFocus = null;
        let previousBodyOverflow = "";
        let previousRootOverflow = "";

        let touchStart = null;


        /* ======================================
           02. CREAR VISOR
        ====================================== */

        const lightbox = document.createElement("dialog");

        lightbox.id = "galleryLightbox";
        lightbox.className = "gallery-lightbox";

        lightbox.setAttribute(
            "aria-label",
            "Nuestros recuerdos"
        );

        lightbox.innerHTML = `

            <div class="lightbox-header">

                <span class="lightbox-brand">
                    CERECITA ♡
                </span>

                <button
                    type="button"
                    class="lightbox-close"
                    aria-label="Cerrar fotografía">

                    &times;

                </button>

            </div>

            <div class="lightbox-content">

                <button
                    type="button"
                    class="lightbox-arrow lightbox-prev"
                    aria-label="Fotografía anterior">

                    &#10094;

                </button>

                <img
                    class="lightbox-image"
                    alt=""
                    draggable="false">

                <p class="lightbox-error" hidden>

                    No pudimos cargar este recuerdo.

                    <br>

                    Pero sigue siendo especial. ♡

                </p>

                <button
                    type="button"
                    class="lightbox-arrow lightbox-next"
                    aria-label="Fotografía siguiente">

                    &#10095;

                </button>

            </div>

            <div class="lightbox-footer">

                <p class="lightbox-caption"></p>

                <div
                    class="lightbox-dots"
                    aria-hidden="true">
                </div>

                <span
                    class="lightbox-counter"
                    aria-live="polite">
                </span>

                <span class="lightbox-hint">

                    Desliza para recorrer nuestros recuerdos

                </span>

                <span class="lightbox-close-hint">

                    Desliza hacia abajo para cerrar

                </span>

            </div>

        `;

        document.body.appendChild(lightbox);


        /* ======================================
           03. ELEMENTOS
        ====================================== */

        const image = lightbox.querySelector(".lightbox-image");

        const caption = lightbox.querySelector(".lightbox-caption");

        const counter = lightbox.querySelector(".lightbox-counter");

        const dots = lightbox.querySelector(".lightbox-dots");

        const errorMessage = lightbox.querySelector(".lightbox-error");

        const closeButton = lightbox.querySelector(".lightbox-close");

        const prevButton = lightbox.querySelector(".lightbox-prev");

        const nextButton = lightbox.querySelector(".lightbox-next");

        const content = lightbox.querySelector(".lightbox-content");


        /* ======================================
           04. RECUPERAR FOTOGRAFÍAS
        ====================================== */

        function collectPhotos() {

            photos = Array.from(
                gallery.querySelectorAll("img")
            ).map(img => {

                const frame = img.closest(
                    ".photo-item, .photo-frame, figure"
                );

                const photoCaption = frame?.querySelector(
                    "figcaption, .photo-caption"
                );

                return {

                    element: img,

                    src:
                        img.dataset.full ||
                        img.currentSrc ||
                        img.src,

                    alt:
                        img.alt ||
                        "Nuestro recuerdo",

                    caption:
                        img.dataset.caption ||
                        photoCaption?.textContent.trim() ||
                        img.alt ||
                        "Un momento contigo ♡"

                };

            });

        }


        /* ======================================
           05. PREPARAR FOTOGRAFÍAS
        ====================================== */

        function preparePhotos() {

            collectPhotos();

            photos.forEach(photo => {

                const img = photo.element;

                img.classList.add("gallery-clickable");

                img.tabIndex = 0;

                img.setAttribute("role", "button");

                img.setAttribute(
                    "aria-label",
                    `Ver fotografía: ${photo.alt}`
                );

            });

        }


        /* ======================================
           06. INDICADORES DEL ÁLBUM
        ====================================== */

        function updateDots() {

            dots.replaceChildren();

            /*
               Evitamos saturar el visor cuando
               existan muchos recuerdos.
            */

            if (photos.length > 12) {

                dots.hidden = true;

                return;

            }

            dots.hidden = photos.length < 2;

            photos.forEach((photo, index) => {

                const dot = document.createElement("span");

                dot.className = "lightbox-dot";

                dot.classList.toggle(
                    "active",
                    index === currentIndex
                );

                dots.appendChild(dot);

            });

        }


        /* ======================================
           07. MOSTRAR FOTOGRAFÍA
        ====================================== */

        function showPhoto(index) {

            if (!photos.length) return;

            currentIndex =

                (index + photos.length) % photos.length;

            const photo = photos[currentIndex];

            errorMessage.hidden = true;

            image.hidden = false;

            image.alt = photo.alt;

            caption.textContent = photo.caption;

            counter.textContent =

                `${String(currentIndex + 1).padStart(2, "0")}` +

                ` / ${String(photos.length).padStart(2, "0")}`;

            prevButton.hidden = photos.length < 2;

            nextButton.hidden = photos.length < 2;

            updateDots();

            image.src = photo.src;

            if (image.complete && image.naturalWidth === 0) {

                image.hidden = true;

                errorMessage.hidden = false;

            }

            /* Reiniciar transición */

            image.classList.remove("photo-enter");

            void image.offsetWidth;

            image.classList.add("photo-enter");

        }


        image.addEventListener("error", () => {

            if (!isOpen) return;

            image.hidden = true;

            errorMessage.hidden = false;

        });


        image.addEventListener("load", () => {

            image.hidden = false;

            errorMessage.hidden = true;

        });


        /* ======================================
           08. ABRIR GALERÍA
        ====================================== */

        function openGallery(index) {

            if (!photos.length || isOpen) return;

            previousFocus = photos[index]?.element ||
                document.activeElement;

            previousBodyOverflow =
                document.body.style.overflow;

            previousRootOverflow =
                document.documentElement.style.overflow;

            lightbox.showModal();

            isOpen = true;

            lightbox.classList.add("active");

            document.body.style.overflow = "hidden";

            document.documentElement.style.overflow = "hidden";

            showPhoto(index);

            closeButton.focus({

                preventScroll: true

            });

        }


        /* ======================================
           09. CERRAR GALERÍA
        ====================================== */

        function closeGallery() {

            if (!isOpen) return;

            isOpen = false;

            touchStart = null;

            lightbox.classList.remove("active");

            if (lightbox.open) {

                lightbox.close();

            }

            document.body.style.overflow =
                previousBodyOverflow;

            document.documentElement.style.overflow =
                previousRootOverflow;

            previousFocus?.focus({

                preventScroll: true

            });

        }


        lightbox.addEventListener("cancel", event => {

            event.preventDefault();

            closeGallery();

        });


        lightbox.addEventListener("close", closeGallery);


        /* ======================================
           10. NAVEGACIÓN
        ====================================== */

        function nextPhoto() {

            if (photos.length < 2) return;

            showPhoto(currentIndex + 1);

        }


        function previousPhoto() {

            if (photos.length < 2) return;

            showPhoto(currentIndex - 1);

        }


        /* ======================================
           11. EVENTOS DE LA GALERÍA
        ====================================== */

        gallery.addEventListener("click", event => {

            const selectedImage = event.target.closest("img");

            if (!selectedImage) return;

            collectPhotos();

            const index = photos.findIndex(

                photo => photo.element === selectedImage

            );

            if (index !== -1) {

                openGallery(index);

            }

        });


        gallery.addEventListener("keydown", event => {

            if (

                event.key !== "Enter" &&

                event.key !== " "

            ) return;

            const img = event.target.closest("img");

            if (!img) return;

            event.preventDefault();

            img.click();

        });


        /* ======================================
           12. BOTONES DEL VISOR
        ====================================== */

        closeButton.addEventListener(

            "click",

            closeGallery

        );

        prevButton.addEventListener(

            "click",

            previousPhoto

        );

        nextButton.addEventListener(

            "click",

            nextPhoto

        );


        content.addEventListener("click", event => {

            if (event.target === content) {

                closeGallery();

            }

        });


        /* ======================================
           13. NAVEGACIÓN CON TECLADO
        ====================================== */

        lightbox.addEventListener("keydown", event => {

            if (!isOpen) return;

            switch (event.key) {

                case "ArrowRight":

                    event.preventDefault();

                    nextPhoto();

                    break;

                case "ArrowLeft":

                    event.preventDefault();

                    previousPhoto();

                    break;

            }

        });


        /* ======================================
           14. GESTOS TÁCTILES
        ====================================== */

        content.addEventListener("touchstart", event => {

            touchStart = null;

            if (event.touches.length !== 1) return;

            if (event.target.closest("button")) return;

            const touch = event.touches[0];

            touchStart = {

                x: touch.clientX,

                y: touch.clientY

            };

        }, { passive: true });


        content.addEventListener("touchend", event => {

            if (!isOpen || !touchStart) return;

            const touch = event.changedTouches[0];

            const deltaX = touch.clientX - touchStart.x;

            const deltaY = touch.clientY - touchStart.y;

            touchStart = null;


            /* Deslizamiento horizontal */

            if (

                Math.abs(deltaX) > 50 &&

                Math.abs(deltaX) > Math.abs(deltaY)

            ) {

                if (deltaX < 0) {

                    nextPhoto();

                } else {

                    previousPhoto();

                }

            }


            /* Deslizamiento hacia abajo */

            else if (

                deltaY > 100 &&

                Math.abs(deltaY) > Math.abs(deltaX)

            ) {

                closeGallery();

            }

        }, { passive: true });


        content.addEventListener("touchcancel", () => {

            touchStart = null;

        });


        /* ======================================
           15. NUEVOS RECUERDOS
        ====================================== */

        const observer = new MutationObserver(() => {

            const selectedPhoto = photos[currentIndex]?.element;

            preparePhotos();

            if (!isOpen) return;

            if (!photos.length) {

                closeGallery();

                return;

            }

            const index = photos.findIndex(

                photo => photo.element === selectedPhoto

            );

            showPhoto(

                index !== -1

                    ? index

                    : Math.min(currentIndex, photos.length - 1)

            );

        });


        observer.observe(gallery, {

            childList: true,

            subtree: true,

            characterData: true,

            attributes: true,

            attributeFilter: [

                "src",

                "srcset",

                "alt",

                "data-full",

                "data-caption"

            ]

        });


        /* ======================================
           16. ESTILOS DEL VISOR
        ====================================== */

        const styles = document.createElement("style");

        styles.id = "cerecita-gallery-styles";

        styles.textContent = `

            .gallery-clickable {

                cursor: zoom-in;

                -webkit-tap-highlight-color: transparent;

            }


            /* CONTENEDOR PRINCIPAL */

            .gallery-lightbox {

                position: fixed;

                inset: 0;

                width: 100%;

                height: 100%;

                height: 100dvh;

                max-width: none;

                max-height: none;

                margin: 0;

                padding: 0;

                border: none;

                color: #ffffff;

                background: radial-gradient(

                    ellipse at 50% 20%,

                    #351d2d,

                    #180f17 75%

                );

                overflow: hidden;

                overscroll-behavior: contain;

            }

            .gallery-lightbox:not([open]) {

                display: none;

            }

            .gallery-lightbox[open] {

                display: flex;

                flex-direction: column;

                animation: cerecitaGalleryOpen .3s ease;

            }

            .gallery-lightbox::backdrop {

                background: #180f17;

            }


            /* ENCABEZADO */

            .lightbox-header {

                display: flex;

                align-items: center;

                justify-content: space-between;

                flex-shrink: 0;

                padding: 18px;

                padding-top: calc(

                    12px + env(safe-area-inset-top, 0px)

                );

                padding-left: max(

                    18px, env(safe-area-inset-left, 0px)

                );

                padding-right: max(

                    18px, env(safe-area-inset-right, 0px)

                );

            }

            .lightbox-brand {

                color: #efb2ca;

                font-size: 12px;

                font-weight: 600;

                letter-spacing: 3px;

            }


            /* BOTONES */

            .lightbox-close,

            .lightbox-arrow {

                display: flex;

                align-items: center;

                justify-content: center;

                width: 46px;

                height: 46px;

                flex-shrink: 0;

                border: 1px solid rgba(255,255,255,.2);

                border-radius: 50%;

                background: rgba(73,42,61,.75);

                color: #ffffff;

                font-size: 19px;

                cursor: pointer;

                backdrop-filter: blur(12px);

                -webkit-backdrop-filter: blur(12px);

                transition:

                    background .25s ease,

                    transform .25s ease;

            }

            .lightbox-close {

                font-size: 30px;

            }

            .gallery-lightbox [hidden] {

                display: none !important;

            }

            .lightbox-close:active {

                transform: scale(.92);

            }


            /* FOTOGRAFÍA */

            .lightbox-content {

                position: relative;

                display: flex;

                flex: 1;

                min-height: 0;

                align-items: center;

                justify-content: center;

                padding: 10px 65px;

                overflow: hidden;

                touch-action: none;

            }

            .lightbox-image {

                display: block;

                width: auto;

                height: auto;

                max-width: 100%;

                max-height: 100%;

                object-fit: contain;

                border-radius: 16px;

                box-shadow:

                    0 15px 60px rgba(0,0,0,.4);

                user-select: none;

                -webkit-user-select: none;

                -webkit-user-drag: none;

            }

            .lightbox-error {

                padding: 24px;

                color: #efb2ca;

                font-size: 14px;

                text-align: center;

                line-height: 1.8;

            }


            /* FLECHAS */

            .lightbox-arrow {

                position: absolute;

                z-index: 2;

                top: 50%;

                transform: translateY(-50%);

            }

            .lightbox-arrow:active {

                transform:

                    translateY(-50%) scale(.92);

            }

            .lightbox-prev {

                left: max(

                    12px, env(safe-area-inset-left, 0px)

                );

            }

            .lightbox-next {

                right: max(

                    12px, env(safe-area-inset-right, 0px)

                );

            }


            /* INFORMACIÓN DEL RECUERDO */

            .lightbox-footer {

                display: flex;

                flex-direction: column;

                flex-shrink: 0;

                align-items: center;

                gap: 10px;

                padding: 18px;

                padding-bottom: calc(

                    18px + env(safe-area-inset-bottom, 0px)

                );

                text-align: center;

            }

            .lightbox-caption {

                max-width: 500px;

                font-family: var(--font-title, Georgia, serif);

                font-size: 19px;

                font-style: italic;

                line-height: 1.5;

                color: #f4d2df;

            }

            .lightbox-counter {

                color: #ffffff;

                font-size: 12px;

                letter-spacing: 3px;

                font-variant-numeric: tabular-nums;

            }

            .lightbox-hint {

                color: #c5a6b8;

                font-size: 11px;

                line-height: 1.5;

            }

            .lightbox-close-hint {

                color: #b99aab;

                font-size: 10px;

            }


            /* INDICADORES */

            .lightbox-dots {

                display: flex;

                justify-content: center;

                flex-wrap: wrap;

                gap: 7px;

            }

            .lightbox-dot {

                width: 6px;

                height: 6px;

                border-radius: 50%;

                background: rgba(239,178,202,.30);

                transition:

                    background .3s ease,

                    transform .3s ease;

            }

            .lightbox-dot.active {

                background: #efb2ca;

                transform: scale(1.3);

            }


            /* ANIMACIONES */

            @keyframes cerecitaGalleryOpen {

                from { opacity: 0; }

                to { opacity: 1; }

            }

            @keyframes cerecitaPhotoEnter {

                from {

                    opacity: 0;

                    transform: scale(.97);

                }

                to {

                    opacity: 1;

                    transform: scale(1);

                }

            }

            .photo-enter {

                animation: cerecitaPhotoEnter .4s ease;

            }


            /* TELÉFONOS */

            @media (max-width: 600px) {

                .lightbox-content {

                    padding: 8px 12px;

                }

                .lightbox-image {

                    border-radius: 12px;

                }

                .lightbox-caption {

                    font-size: 17px;

                }

                .lightbox-arrow,

                .lightbox-close {

                    width: 44px;

                    height: 44px;

                }

            }


            /* ORIENTACIÓN HORIZONTAL */

            @media (max-height: 500px) {

                .lightbox-header {

                    padding-top: 8px;

                    padding-bottom: 5px;

                }

                .lightbox-footer {

                    padding-top: 5px;

                    gap: 5px;

                }

                .lightbox-close-hint,

                .lightbox-hint {

                    display: none;

                }

            }


            /* COMPUTADORAS */

            @media (hover: hover) and (pointer: fine) {

                .lightbox-close:hover,

                .lightbox-arrow:hover {

                    background: rgba(183,77,118,.55);

                }

                .lightbox-close-hint {

                    display: none;

                }

            }


            /* ACCESIBILIDAD */

            @media (prefers-reduced-motion: reduce) {

                .gallery-lightbox,

                .photo-enter {

                    animation: none !important;

                }

                .lightbox-arrow,

                .lightbox-close,

                .lightbox-dot {

                    transition: none !important;

                }

            }

        `;

        document.head.appendChild(styles);


        /* ======================================
           17. INICIALIZACIÓN
        ====================================== */

        preparePhotos();

        console.info(

            `CERECITA 2.0: Álbum iniciado con ` +

            `${photos.length} fotografías. ♡`

        );

    }


    /* ======================================
       CARGA SEGURA
    ====================================== */

    if (document.readyState === "loading") {

        document.addEventListener(

            "DOMContentLoaded",

            initGallery,

            { once: true }

        );

    } else {

        initGallery();

    }

})();


/* ==========================================
   NUESTROS RECUERDOS

   POR TODOS LOS MOMENTOS QUE HEMOS VIVIDO
   Y TODOS LOS QUE TODAVÍA NOS ESPERAN.

   CON AMOR, TU YAYI.
========================================== */
