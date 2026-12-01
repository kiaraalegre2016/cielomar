/* ==========================================
   CIELOMAR — JAVASCRIPT
   Sitio web institucional
========================================== */

document.addEventListener("DOMContentLoaded", () => {

  /* ==========================================
     0. EXTENSIONES ALTERNATIVAS DE IMÁGENES
  ========================================== */

  document.querySelectorAll("img[data-image-fallback]").forEach(img => {

    const alternatives = img.dataset.imageFallback.split(",");

    const tryNext = () => {
      if (!alternatives.length) return;
      img.src = alternatives.shift().trim();
    };

    img.addEventListener("error", tryNext);

    if (img.complete && img.naturalWidth === 0) {
      tryNext();
    }

  });


  /* ==========================================
     1. HEADER Y NAVEGACIÓN
  ========================================== */

  const header = document.getElementById("header");
  const nav = document.getElementById("nav");
  const menuBtn = document.getElementById("menuBtn");

  const navLinks = nav.querySelectorAll('a[href^="#"]');

  // Cambiar apariencia del header al hacer scroll

  function updateHeader() {
    header.classList.toggle("scrolled", window.scrollY > 50);
  }

  window.addEventListener("scroll", updateHeader, {
    passive: true
  });

  updateHeader();


  // Abrir y cerrar menú móvil

  function closeMenu() {

    header.classList.remove("open");

    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.setAttribute("aria-label", "Abrir menú");

  }

  menuBtn.addEventListener("click", () => {

    const isOpen = header.classList.toggle("open");

    menuBtn.setAttribute("aria-expanded", String(isOpen));

    menuBtn.setAttribute(
      "aria-label",
      isOpen ? "Cerrar menú" : "Abrir menú"
    );

  });


  // Marcar enlace activo

  function setActiveLink(activeLink) {

    navLinks.forEach(link => {

      const isActive = link === activeLink;

      link.classList.toggle("active", isActive);

      if (isActive) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }

    });

  }


  // Navegar entre secciones

  navLinks.forEach(link => {

    link.addEventListener("click", () => {

      setActiveLink(link);
      closeMenu();

    });

  });


  // Cerrar menú con tecla Escape

  document.addEventListener("keydown", event => {

    if (event.key === "Escape") {
      closeMenu();
    }

  });


  // Cerrar menú si se hace clic fuera

  document.addEventListener("click", event => {

    if (
      header.classList.contains("open") &&
      !header.contains(event.target)
    ) {
      closeMenu();
    }

  });


  // Cerrar menú al pasar a escritorio

  const desktopQuery = window.matchMedia("(min-width: 1051px)");

  desktopQuery.addEventListener("change", event => {

    if (event.matches) {
      closeMenu();
    }

  });


  /* ==========================================
     2. NAVEGACIÓN ACTIVA AL HACER SCROLL
  ========================================== */

  const sections = [...navLinks]
    .map(link => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  function updateActiveSection() {

    const scrollPosition = window.scrollY + 160;

    let currentSection = sections[0];

    sections.forEach(section => {

      if (section.offsetTop <= scrollPosition) {
        currentSection = section;
      }

    });

    if (currentSection) {

      const activeLink = [...navLinks].find(
        link => link.getAttribute("href") === `#${currentSection.id}`
      );

      if (activeLink) {
        setActiveLink(activeLink);
      }

    }

  }

  window.addEventListener("scroll", updateActiveSection, {
    passive: true
  });

  updateActiveSection();


  /* ==========================================
     3. AÑO AUTOMÁTICO DEL FOOTER
  ========================================== */

  const yearElement = document.getElementById("year");

  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }


  /* ==========================================
     4. ANIMACIONES AL HACER SCROLL
  ========================================== */

  const revealElements = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {

    const revealObserver = new IntersectionObserver(

      entries => {

        entries.forEach(entry => {

          if (entry.isIntersecting) {

            entry.target.classList.add("visible");
            revealObserver.unobserve(entry.target);

          }

        });

      },

      {
        threshold: 0.12
      }

    );

    revealElements.forEach(element => {
      revealObserver.observe(element);
    });

  } else {

    revealElements.forEach(element => {
      element.classList.add("visible");
    });

  }


  /* ==========================================
     5. DEPARTAMENTOS — FOTOGRAFÍAS
  ========================================== */

  const rooms = {

    estar: {

      title: "Estar y comedor",

      description:
        "Ambientes luminosos para compartir, relajarse y disfrutar de cada momento junto al mar.",

      images: [
        "./assets/img/living.webp",
        "./assets/img/living-balcon.webp",
        "./assets/img/salon-comedor-ventana.webp",
        "./assets/img/salon-comedor-2.webp"
      ]

    },

    dormitorios: {

      title: "Dormitorios",

      description:
        "Espacios que invitan al descanso y a despertar con la tranquilidad de la costa.",

      images: [
        "./assets/img/dormitorio.webp",
        "./assets/img/dormitorio-2.png",
        "./assets/img/dormitorio-3.webp",
        "./assets/img/dormitorio-mar.webp"
      ]

    },

    cocinas: {

      title: "Cocinas",

      description:
        "Espacios funcionales para disfrutar de una estadía con la comodidad de sentirte en casa.",

      images: [
        "./assets/img/cocina.webp"
      ]

    },

    banos: {

      title: "Baños",

      description:
        "Conocé los espacios interiores que complementan cada departamento.",

      images: [
        "./assets/img/bano.webp"
      ]

    },

    vistas: {

      title: "Balcones y vistas",

      description:
        "El horizonte, la brisa y los colores de Villa Gesell desde una perspectiva diferente.",

      images: [
        "./assets/img/balcon.webp",
        "./assets/img/balcon-vista.webp",
        "./assets/img/terraza.webp",
        "./assets/img/vista-mar.webp",
        "./assets/img/vista-nocturna.webp"
      ]

    }

  };


  /* ==========================================
     6. VISOR INTERACTIVO DE DEPARTAMENTOS
  ========================================== */

  const categories = document.querySelectorAll(".room-category");

  const mainImage = document.getElementById("roomMainImage");
  const mainPhoto = document.getElementById("roomMainPhoto");
  const thumbnails = document.getElementById("roomThumbnails");

  const title = document.getElementById("roomTitle");
  const description = document.getElementById("roomDescription");
  const counter = document.getElementById("roomCounter");

  const prev = document.getElementById("roomPrev");
  const next = document.getElementById("roomNext");

  if (!mainImage || !thumbnails) return;

  let currentRoom = "estar";
  let currentIndex = 0;


  function renderRoom() {

    const room = rooms[currentRoom];
    const images = room.images;

    if (!images.length) return;

    currentIndex =
      (currentIndex + images.length) % images.length;


    // Actualizar fotografía principal

    mainImage.src = images[currentIndex];
    mainImage.alt = `${room.title} de Cielomar`;


    // Actualizar información del ambiente

    title.textContent = room.title;
    description.textContent = room.description;


    // Actualizar contador

    counter.textContent =
      `${String(currentIndex + 1).padStart(2, "0")} / ` +
      `${String(images.length).padStart(2, "0")}`;


    // Limpiar miniaturas anteriores

    thumbnails.innerHTML = "";


    // Generar nuevas miniaturas

    images.forEach((src, index) => {

      const button = document.createElement("button");

      button.type = "button";

      button.className =
        "room-thumb" + (index === currentIndex ? " is-active" : "");

      button.setAttribute(
        "aria-label",
        `Ver fotografía ${index + 1} de ${room.title}`
      );

      button.setAttribute(
        "aria-pressed",
        String(index === currentIndex)
      );

      const image = document.createElement("img");

      image.src = src;
      image.alt = "";
      image.loading = "lazy";

      button.appendChild(image);

      button.addEventListener("click", () => {

        currentIndex = index;
        renderRoom();

      });

      thumbnails.appendChild(button);

    });


    // Actualizar categoría seleccionada

    categories.forEach(button => {

      const active = button.dataset.room === currentRoom;

      button.classList.toggle("is-active", active);

      button.setAttribute(
        "aria-pressed",
        String(active)
      );

    });


    // Desactivar flechas cuando hay una sola imagen

    prev.disabled = images.length < 2;
    next.disabled = images.length < 2;

  }


  /* ==========================================
     7. CAMBIO DE AMBIENTES
  ========================================== */

  categories.forEach(button => {

    button.addEventListener("click", () => {

      currentRoom = button.dataset.room;
      currentIndex = 0;

      renderRoom();

    });

  });


  /* ==========================================
     8. NAVEGACIÓN ENTRE FOTOGRAFÍAS
  ========================================== */

  prev.addEventListener("click", () => {

    currentIndex--;

    renderRoom();

  });

  next.addEventListener("click", () => {

    currentIndex++;

    renderRoom();

  });


  /* ==========================================
     9. LIGHTBOX — GALERÍA AMPLIADA
  ========================================== */

  const lightbox = document.getElementById("lightbox");


  function syncLightbox() {

    document.getElementById("lightboxImg").src =
      mainImage.src;

    document.getElementById("lightboxImg").alt =
      mainImage.alt;

    document.getElementById("lightboxCaption").textContent =
      `${rooms[currentRoom].title} · ${counter.textContent}`;

    document.getElementById("prevPhoto").disabled =
      prev.disabled;

    document.getElementById("nextPhoto").disabled =
      next.disabled;

  }


  function movePhoto(delta) {

    currentIndex += delta;

    renderRoom();

    syncLightbox();

  }


  // Abrir fotografía ampliada

  mainPhoto.addEventListener("click", () => {

    syncLightbox();

    lightbox.showModal();

  });


  // Cerrar fotografía ampliada

  document.getElementById("closeLightbox")
    .addEventListener("click", () => {

      lightbox.close();

    });


  // Fotografía anterior

  document.getElementById("prevPhoto")
    .addEventListener("click", () => {

      movePhoto(-1);

    });


  // Fotografía siguiente

  document.getElementById("nextPhoto")
    .addEventListener("click", () => {

      movePhoto(1);

    });


  // Cerrar al hacer clic fuera de la imagen

  lightbox.addEventListener("click", event => {

    if (event.target === lightbox) {

      lightbox.close();

    }

  });


  // Navegación mediante teclado

  lightbox.addEventListener("keydown", event => {

    if (
      event.key === "ArrowLeft" ||
      event.key === "ArrowRight"
    ) {

      event.preventDefault();

      movePhoto(event.key === "ArrowLeft" ? -1 : 1);

    }

  });


  /* ==========================================
     10. INICIALIZACIÓN
  ========================================== */

  renderRoom();

});