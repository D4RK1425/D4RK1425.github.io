"use strict";

document.addEventListener("DOMContentLoaded", () => {
  /* --------------------------------------------------------------------------
     1. Inicialización de Iconografía Técnica (Lucide Icons)
     -------------------------------------------------------------------------- */
  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === "function") {
      window.lucide.createIcons();
    }
  }
  refreshIcons();

  /* --------------------------------------------------------------------------
     2. Header Fijo con Glassmorphism al Hacer Scroll & Menú Móvil
     -------------------------------------------------------------------------- */
  const header = document.querySelector(".site-header");
  if (header) {
    const updateHeaderScroll = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 16);
    };
    updateHeaderScroll();
    window.addEventListener("scroll", updateHeaderScroll, { passive: true });
  }

  const navToggle = document.querySelector("#nav-toggle");
  const primaryNav = document.querySelector("#primary-nav");

  if (navToggle && primaryNav) {
    const setMenuState = (open) => {
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.setAttribute("aria-label", open ? "Cerrar menú de navegación" : "Abrir menú de navegación");
      primaryNav.classList.toggle("is-open", open);
      const iconHolder = navToggle.querySelector("[data-menu-icon]");
      if (iconHolder) {
        iconHolder.setAttribute("data-lucide", open ? "x" : "menu");
        refreshIcons();
      }
    };

    navToggle.addEventListener("click", () => {
      const isOpen = navToggle.getAttribute("aria-expanded") === "true";
      setMenuState(!isOpen);
    });

    primaryNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenuState(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && primaryNav.classList.contains("is-open")) {
        setMenuState(false);
        navToggle.focus();
      }
    });

    document.addEventListener("click", (event) => {
      if (
        primaryNav.classList.contains("is-open") &&
        !primaryNav.contains(event.target) &&
        !navToggle.contains(event.target)
      ) {
        setMenuState(false);
      }
    });
  }

  /* --------------------------------------------------------------------------
     3. Animaciones de Aparición Limpias con Intersection Observer
     -------------------------------------------------------------------------- */
  const revealElements = document.querySelectorAll(".reveal");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (revealElements.length > 0) {
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      revealElements.forEach((el) => el.classList.add("is-visible"));
    } else {
      const observer = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              obs.unobserve(entry.target);
            }
          });
        },
        { rootMargin: "0px 0px -48px 0px", threshold: 0.08 }
      );
      revealElements.forEach((el) => observer.observe(el));
    }
  }

  /* --------------------------------------------------------------------------
     4. Acordeón Técnico Exclusivo
     -------------------------------------------------------------------------- */
  const accordions = [...document.querySelectorAll(".accordion-list details")];
  accordions.forEach((item) => {
    item.addEventListener("toggle", () => {
      if (item.open) {
        accordions.forEach((other) => {
          if (other !== item) other.open = false;
        });
      }
    });
  });

  /* --------------------------------------------------------------------------
     5. Portafolio: Filtrado por Sector y Modal de Ficha de Ingeniería
     -------------------------------------------------------------------------- */
  const portfolioContainer = document.querySelector("#portfolio-track");
  if (portfolioContainer) {
    const cards = [...portfolioContainer.querySelectorAll(".case-card")];
    const filterButtons = [...document.querySelectorAll("[data-filter]")];
    const statusLabel = document.querySelector("#portfolio-status");

    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const sector = btn.dataset.filter;
        filterButtons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        let visibleCount = 0;
        cards.forEach((card) => {
          const match = sector === "todos" || card.dataset.sector === sector;
          card.hidden = !match;
          if (match) visibleCount += 1;
        });
        if (statusLabel) {
          statusLabel.textContent =
            visibleCount === 1
              ? "Mostrando 1 proyecto certificado"
              : `Mostrando ${visibleCount} proyectos certificados`;
        }
      });
    });

    const dialog = document.querySelector("#case-dialog");
    const dialogTitle = document.querySelector("#case-dialog-title");
    const dialogSector = document.querySelector("#case-dialog-sector");
    const dialogContent = document.querySelector("#case-dialog-content");
    const dialogQuoteBtn = document.querySelector("#case-quote");
    let activeCard = null;

    if (dialog && typeof dialog.showModal === "function") {
      cards.forEach((card) => {
        const openBtn = card.querySelector(".case-open");
        const tpl = card.querySelector("template.case-details");
        if (!openBtn || !tpl) return;

        openBtn.hidden = false;
        openBtn.addEventListener("click", () => {
          activeCard = card;
          if (dialogTitle) {
            dialogTitle.textContent = card.querySelector("h3").textContent.trim();
          }
          if (dialogSector) {
            const badge = card.querySelector("[data-sector-label]");
            dialogSector.textContent = badge ? badge.textContent.trim() : "Ficha de Ingeniería";
          }
          if (dialogContent) {
            dialogContent.replaceChildren(tpl.content.cloneNode(true));
          }
          dialog.showModal();
        });
      });

      dialog.addEventListener("click", (event) => {
        if (event.target === dialog || event.target.closest("[data-close-dialog]")) {
          dialog.close();
        }
      });

      if (dialogQuoteBtn) {
        dialogQuoteBtn.addEventListener("click", () => {
          if (!activeCard) return;
          const params = new URLSearchParams({
            proyecto: dialogTitle ? dialogTitle.textContent : "",
            tipo: activeCard.dataset.quoteType || "Cableado Estructurado",
            inmueble: activeCard.dataset.quoteProperty || "Oficina",
            nodos: activeCard.dataset.quoteNodes || "48"
          });
          window.location.assign("cotizacion.html?" + params.toString());
        });
      }
    }
  }

  /* --------------------------------------------------------------------------
     6. Cotizador Técnico Interactivo (cotizacion.html)
     -------------------------------------------------------------------------- */
  const quoteForm = document.querySelector("#quote-form");
  if (quoteForm) {
    const projectProfiles = {
      "Cableado Estructurado": {
        unitLabel: "nodos de red (Cat6 / Cat6A)",
        unitShort: "nodos",
        baseRateMin: 115,
        baseRateMax: 155,
        fixedSetup: 650,
        standards: "ANSI/TIA-568.2-D · TIA-606-C · Certificación Fluke DSX",
        getArchitecture: (n) => {
          if (n <= 24) return "1 Gabinete IDF mural 12U, 1 Patch Panel modular 24p Cat6A y switch PoE+ L2.";
          if (n <= 96) return "1 Rack cerrado 24U–42U (MDF), Patch Panels angulares Cat6A, ordenadores de alta densidad y core L2+/L3.";
          return `1 MDF central + ${Math.ceil(n / 96)} cuartos IDF distribuidos, enlazados vía backbone vertical y switching apilable.`;
        },
        getTimeline: (n) => {
          if (n <= 24) return "4 a 6 días hábiles";
          if (n <= 100) return "10 a 15 días hábiles";
          if (n <= 250) return "18 a 28 días hábiles";
          return "30 a 45 días hábiles (ejecución por fases)";
        }
      },
      "Fibra Óptica": {
        unitLabel: "enlaces / fusiones ópticas",
        unitShort: "enlaces",
        baseRateMin: 185,
        baseRateMax: 260,
        fixedSetup: 980,
        standards: "ANSI/TIA-568.3-D · ISO/IEC 11801 · Pruebas OTDR / OLTS",
        getArchitecture: (n) => {
          if (n <= 24) return "Bandejas ODF 1U con acopladores LC Dúplex, fusión por alineación de núcleo OM4/OS2 y pigtails LSZH.";
          return "Distribuidores ópticos ODF de alta densidad en rutas redundantes A/B (OM4 40G / Monomodo OS2) con mangas o cajas de distribución.";
        },
        getTimeline: (n) => {
          if (n <= 24) return "3 a 5 días hábiles";
          if (n <= 96) return "7 a 12 días hábiles";
          return "14 a 22 días hábiles";
        }
      },
      "Wi-Fi Empresarial": {
        unitLabel: "nodos inalámbricos / puntos PoE",
        unitShort: "puntos RF/PoE",
        baseRateMin: 210,
        baseRateMax: 295,
        fixedSetup: 750,
        standards: "IEEE 802.11ax (Wi-Fi 6/6E) · WPA3-Enterprise · Site Survey RF",
        getArchitecture: (n) => {
          const aps = Math.max(2, Math.ceil(n / 12));
          return `Despliegue estimado de ${aps} Access Points Wi-Fi 6 de alta densidad, switching PoE+ administrable, controladora central y roaming 802.11k/v/r.`;
        },
        getTimeline: (n) => {
          if (n <= 36) return "4 a 7 días hábiles (incluye Site Survey)";
          if (n <= 120) return "8 a 14 días hábiles";
          return "15 a 24 días hábiles";
        }
      },
      "Mantenimiento de Rack": {
        unitLabel: "puntos / puertos por sanear",
        unitShort: "puertos",
        baseRateMin: 48,
        baseRateMax: 74,
        fixedSetup: 520,
        standards: "ANSI/TIA-606-C · ANSI/TIA-607-D (Tierras) · Ventana Nocturna",
        getArchitecture: (n) => {
          const racks = Math.max(1, Math.ceil(n / 48));
          return `Saneamiento integral de ${racks} gabinete(s) MDF/IDF: peinado en mazos con velcro industrial, sustitución de patch cords, ordenadores y etiquetado termoencogible.`;
        },
        getTimeline: (n) => {
          if (n <= 48) return "1 a 2 jornadas (ventana de mantenimiento)";
          if (n <= 144) return "3 a 5 jornadas programadas";
          return "6 a 10 jornadas sin corte operativo";
        }
      }
    };

    const propertyModifiers = {
      Oficina: {
        factor: 1.0,
        note: "Canalización oculta en cielo raso / ductería perimetral, bajo ruido visual y segmentación VLAN corporativa."
      },
      Bodega: {
        factor: 1.18,
        note: "Tubería metálica EMT / escalerilla en altura, gabinetes sellados NEMA contra polvo y maniobra con equipo de elevación."
      },
      Comercio: {
        factor: 1.06,
        note: "Aislamiento de tráfico POS/pagos, red CCTV IP PoE y ejecución fuera de horario de atención al público."
      },
      Residencial: {
        factor: 1.04,
        note: "Distribución por ductos verticales del PH, aislamiento entre áreas comunes, seguridad electrónica y unidades."
      }
    };

    const nodesRange = document.querySelector("#nodos-range");
    const nodesInput = document.querySelector("#nodos-input");
    const nodesUnitLabel = document.querySelector("#nodos-unit-label");
    const presetChips = [...document.querySelectorAll(".preset-chip")];

    // Live summary elements
    const sumProject = document.querySelector("#sum-project");
    const sumProperty = document.querySelector("#sum-property");
    const sumNodes = document.querySelector("#sum-nodes");
    const sumTimeline = document.querySelector("#sum-timeline");
    const sumPrice = document.querySelector("#sum-price");
    const sumArch = document.querySelector("#sum-arch");
    const sumPropertyNote = document.querySelector("#sum-property-note");
    const sumStandards = document.querySelector("#sum-standards");

    const refBanner = document.querySelector("#quote-reference");
    const refName = document.querySelector("#quote-reference-name");
    const refClear = document.querySelector("#quote-reference-clear");

    const getSelectedRadio = (name, fallback) => {
      const checked = quoteForm.querySelector(`input[name="${name}"]:checked`);
      return checked ? checked.value : fallback;
    };

    const setRadioValue = (name, value) => {
      if (!value) return false;
      const radios = [...quoteForm.querySelectorAll(`input[name="${name}"]`)];
      const match = radios.find((r) => r.value.toLowerCase() === value.toLowerCase());
      if (match) {
        match.checked = true;
        return true;
      }
      return false;
    };

    const clampNodes = (val) => {
      const parsed = parseInt(val, 10);
      if (Number.isNaN(parsed)) return 24;
      return Math.max(4, Math.min(600, parsed));
    };

    const formatCurrency = (num) => {
      const rounded = Math.round(num / 50) * 50;
      return "B/. " + rounded.toLocaleString("en-US");
    };

    let currentEstimate = {};

    function updateInteractiveQuoter() {
      const projectType = getSelectedRadio("tipo", "Cableado Estructurado");
      const propertyType = getSelectedRadio("inmueble", "Oficina");
      const nodes = clampNodes(nodesInput ? nodesInput.value : 48);

      const profile = projectProfiles[projectType] || projectProfiles["Cableado Estructurado"];
      const prop = propertyModifiers[propertyType] || propertyModifiers.Oficina;

      // Sync visual selection class for browsers without :has()
      quoteForm.querySelectorAll(".choice-card").forEach((card) => {
        const input = card.querySelector("input[type='radio']");
        if (input) card.classList.toggle("is-selected", input.checked);
      });

      presetChips.forEach((chip) => {
        chip.classList.toggle("is-active", parseInt(chip.dataset.nodes, 10) === nodes);
      });

      if (nodesUnitLabel) nodesUnitLabel.textContent = profile.unitLabel;

      // Add-on calculations
      const includeCanalizacion = quoteForm.querySelector("#addon-canalizacion")?.checked;
      const includeCertificacion = quoteForm.querySelector("#addon-certificacion")?.checked;
      const includeSLA = quoteForm.querySelector("#addon-sla")?.checked;

      let addonMultiplier = 1.0;
      if (includeCanalizacion) addonMultiplier += 0.16;
      if (includeCertificacion) addonMultiplier += 0.08;
      if (includeSLA) addonMultiplier += 0.07;

      // Volume efficiency curve
      const volumeFactor = nodes > 150 ? 0.9 : nodes > 60 ? 0.95 : 1.0;

      const minTotal = (profile.fixedSetup + nodes * profile.baseRateMin * volumeFactor) * prop.factor * addonMultiplier;
      const maxTotal = (profile.fixedSetup + nodes * profile.baseRateMax * volumeFactor) * prop.factor * addonMultiplier;

      const priceString = `${formatCurrency(minTotal)} – ${formatCurrency(maxTotal)}`;
      const timelineString = profile.getTimeline(nodes);
      const archString = profile.getArchitecture(nodes);

      if (sumProject) sumProject.textContent = projectType;
      if (sumProperty) sumProperty.textContent = propertyType;
      if (sumNodes) sumNodes.textContent = `${nodes} ${profile.unitShort}`;
      if (sumTimeline) sumTimeline.textContent = timelineString;
      if (sumPrice) sumPrice.textContent = priceString;
      if (sumArch) sumArch.textContent = archString;
      if (sumPropertyNote) sumPropertyNote.textContent = prop.note;
      if (sumStandards) sumStandards.textContent = profile.standards;

      currentEstimate = {
        projectType,
        propertyType,
        nodes: `${nodes} ${profile.unitShort}`,
        priceString: `${priceString} + ITBMS (estimado referencial)`,
        timelineString,
        archString
      };
    }

    if (nodesRange && nodesInput) {
      nodesRange.addEventListener("input", () => {
        nodesInput.value = nodesRange.value;
        updateInteractiveQuoter();
      });
      nodesInput.addEventListener("input", () => {
        const clean = clampNodes(nodesInput.value);
        nodesRange.value = Math.min(500, clean);
        updateInteractiveQuoter();
      });
      nodesInput.addEventListener("blur", () => {
        nodesInput.value = clampNodes(nodesInput.value);
        updateInteractiveQuoter();
      });
    }

    presetChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        const val = clampNodes(chip.dataset.nodes);
        if (nodesInput) nodesInput.value = val;
        if (nodesRange) nodesRange.value = Math.min(500, val);
        updateInteractiveQuoter();
      });
    });

    quoteForm.querySelectorAll("input[name='tipo'], input[name='inmueble'], .addon-checks input").forEach((el) => {
      el.addEventListener("change", updateInteractiveQuoter);
    });

    // Handle URL query params (?tipo=..., ?inmueble=..., ?nodos=..., ?proyecto=..., ?area=...)
    const params = new URLSearchParams(window.location.search);
    const tipoParam = params.get("tipo");
    if (tipoParam) {
      const normalizedMap = {
        "red corporativa": "Cableado Estructurado",
        "cableado": "Cableado Estructurado",
        "cableado estructurado": "Cableado Estructurado",
        "fibra": "Fibra Óptica",
        "fibra óptica": "Fibra Óptica",
        "fibra optica": "Fibra Óptica",
        "wifi": "Wi-Fi Empresarial",
        "wi-fi empresarial": "Wi-Fi Empresarial",
        "rack": "Mantenimiento de Rack",
        "mantenimiento de rack": "Mantenimiento de Rack",
        "comercio o local": "Cableado Estructurado",
        "edificio residencial": "Cableado Estructurado"
      };
      const mapped = normalizedMap[tipoParam.toLowerCase()] || tipoParam;
      setRadioValue("tipo", mapped);
    }

    const inmuebleParam = params.get("inmueble");
    if (inmuebleParam) {
      setRadioValue("inmueble", inmuebleParam);
    } else if (tipoParam && tipoParam.toLowerCase().includes("comercio")) {
      setRadioValue("inmueble", "Comercio");
    } else if (tipoParam && tipoParam.toLowerCase().includes("residencial")) {
      setRadioValue("inmueble", "Residencial");
    }

    const nodosParam = params.get("nodos");
    if (nodosParam && nodesInput && nodesRange) {
      const cleanN = clampNodes(nodosParam);
      nodesInput.value = cleanN;
      nodesRange.value = Math.min(500, cleanN);
    }

    const areaParam = params.get("area");
    const areaSelect = quoteForm.elements.namedItem("area");
    if (areaParam && areaSelect) {
      const opt = [...areaSelect.options].find((o) => o.value.toLowerCase() === areaParam.toLowerCase());
      if (opt) areaSelect.value = opt.value;
    }

    const proyectoParam = params.get("proyecto")?.trim();
    if (proyectoParam && refBanner && refName) {
      refName.textContent = proyectoParam.slice(0, 120);
      refBanner.hidden = false;
    }

    if (refClear && refBanner && refName) {
      refClear.addEventListener("click", () => {
        refName.textContent = "";
        refBanner.hidden = true;
      });
    }

    updateInteractiveQuoter();

    // Form Validation (No native alert())
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    const phoneRegex = /^[+\d][\d\s()-]{6,20}$/;

    const validators = {
      nombre: [
        (el) => el.value.trim().length >= 3,
        "Ingresa el nombre y apellido del contacto responsable (mínimo 3 caracteres)."
      ],
      empresa: [
        (el) => el.value.trim().length >= 2,
        "Indica la razón social, empresa o PH solicitante."
      ],
      correo: [
        (el) => emailRegex.test(el.value.trim()),
        "Ingresa un correo corporativo válido (ej. infraestructura@empresa.com.pa)."
      ],
      telefono: [
        (el) => phoneRegex.test(el.value.trim()),
        "Ingresa un teléfono de contacto válido (ej. +507 6000-0000)."
      ],
      mensaje: [
        (el) => el.value.trim().length >= 15,
        "Detalla brevemente el alcance técnico o ubicación (mínimo 15 caracteres)."
      ]
    };

    function setFieldError(name, message) {
      const input = quoteForm.elements.namedItem(name);
      if (!input) return;
      const wrapper = input.closest(".field");
      const errSpan = document.querySelector("#error-" + name);
      input.setAttribute("aria-invalid", String(Boolean(message)));
      if (wrapper) wrapper.classList.toggle("has-error", Boolean(message));
      if (errSpan) errSpan.textContent = message;
    }

    function validateSingleField(name) {
      const input = quoteForm.elements.namedItem(name);
      if (!input || !validators[name]) return true;
      const [testFn, errorMsg] = validators[name];
      const isValid = testFn(input);
      setFieldError(name, isValid ? "" : errorMsg);
      return isValid;
    }

    Object.keys(validators).forEach((name) => {
      const input = quoteForm.elements.namedItem(name);
      if (!input) return;
      input.addEventListener("input", () => {
        if (input.getAttribute("aria-invalid") === "true") {
          validateSingleField(name);
        }
      });
      input.addEventListener("blur", () => {
        if (input.value.trim() !== "") {
          validateSingleField(name);
        }
      });
    });

    const successPanel = document.querySelector("#form-success");
    const summaryDl = document.querySelector("#quote-summary");
    const trackingCodeEl = document.querySelector("#quote-tracking-code");
    let generatedRows = [];
    let currentTrackingCode = "";

    quoteForm.addEventListener("submit", (event) => {
      event.preventDefault();
      updateInteractiveQuoter();

      const invalidFields = Object.keys(validators).filter((name) => !validateSingleField(name));
      if (invalidFields.length > 0) {
        const firstInvalid = quoteForm.elements.namedItem(invalidFields[0]);
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const selectedAddons = [...quoteForm.querySelectorAll(".addon-checks input:checked")].map(
        (cb) => cb.dataset.label || cb.value
      );

      currentTrackingCode = "MIJ-2026-" + String(Math.floor(1000 + Math.random() * 9000));
      if (trackingCodeEl) trackingCodeEl.textContent = currentTrackingCode;

      generatedRows = [
        ["Código de Solicitud", currentTrackingCode],
        ["Empresa / Entidad", quoteForm.elements.namedItem("empresa").value.trim()],
        ["Contacto Técnico", quoteForm.elements.namedItem("nombre").value.trim()],
        ["Correo Corporativo", quoteForm.elements.namedItem("correo").value.trim()],
        ["Teléfono Directo", quoteForm.elements.namedItem("telefono").value.trim()],
        ["Especialidad Requerida", currentEstimate.projectType],
        ["Tipo de Inmueble", currentEstimate.propertyType],
        ["Dimensionamiento", currentEstimate.nodes],
        ["Alcances Adicionales", selectedAddons.length ? selectedAddons.join(", ") : "Estándar de instalación"],
        ["Arquitectura Sugerida", currentEstimate.archString],
        ["Plazo Estimado de Obra", currentEstimate.timelineString],
        ["Rango Presupuestario", currentEstimate.priceString]
      ];

      const areaValue = areaSelect ? areaSelect.value.trim() : "";
      if (areaValue) {
        generatedRows.push(["Departamento Asignado", areaValue]);
      }
      if (refBanner && !refBanner.hidden && refName && refName.textContent) {
        generatedRows.push(["Caso de Referencia", refName.textContent]);
      }
      generatedRows.push(["Especificaciones del Cliente", quoteForm.elements.namedItem("mensaje").value.trim()]);

      if (summaryDl) {
        summaryDl.replaceChildren();
        generatedRows.forEach(([dtText, ddText]) => {
          const row = document.createElement("div");
          const dt = document.createElement("dt");
          const dd = document.createElement("dd");
          dt.textContent = dtText;
          dd.textContent = ddText;
          row.append(dt, dd);
          summaryDl.append(row);
        });
      }

      quoteForm.hidden = true;
      if (successPanel) {
        successPanel.hidden = false;
        const titleFocus = document.querySelector("#quote-summary-title");
        if (titleFocus) titleFocus.focus();
      }
    });

    const editBtn = document.querySelector("#form-edit");
    if (editBtn) {
      editBtn.addEventListener("click", () => {
        if (successPanel) successPanel.hidden = true;
        quoteForm.hidden = false;
        quoteForm.elements.namedItem("nombre")?.focus();
      });
    }

    const resetBtn = document.querySelector("#form-reset");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        quoteForm.reset();
        generatedRows = [];
        Object.keys(validators).forEach((name) => setFieldError(name, ""));
        if (refBanner && refName) {
          refName.textContent = "";
          refBanner.hidden = true;
        }
        updateInteractiveQuoter();
        if (successPanel) successPanel.hidden = true;
        quoteForm.hidden = false;
        quoteForm.elements.namedItem("nombre")?.focus();
      });
    }

    const downloadBtn = document.querySelector("#form-download");
    if (downloadBtn) {
      downloadBtn.addEventListener("click", () => {
        const headerBlock = [
          "======================================================================",
          "MIJ CONNECT S.A. — SOLICITUD DE INSPECCIÓN Y COTIZACIÓN TÉCNICA",
          "Ingeniería de Redes, Fibra Óptica y Cableado Estructurado Certificado",
          "Ciudad de Panamá | proyectos@mijconnect.com | +507 209-4820",
          "======================================================================",
          ""
        ].join("\n");

        const bodyBlock = generatedRows.map(([k, v]) => `${k}: ${v}`).join("\n");
        const footerBlock = [
          "",
          "----------------------------------------------------------------------",
          "Nota Técnica: Los montos preliminares son referenciales y se confirman",
          "tras el Levantamiento en Sitio (Site Survey) y medición de canalizaciones.",
          "Normativas aplicables: ANSI/TIA-568.2-D, ISO/IEC 11801, ANSI/TIA-606-C."
        ].join("\n");

        const blob = new Blob([headerBlock + bodyBlock + footerBlock], {
          type: "text/plain;charset=utf-8"
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `Cotizacion_${currentTrackingCode || "MIJ_CONNECT"}.txt`;
        document.body.append(a);
        a.click();
        a.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      });
    }
  }

  /* --------------------------------------------------------------------------
     7. Formulario de Contacto Corporativo / Site Survey (contacto.html)
     -------------------------------------------------------------------------- */
  const contactForm = document.querySelector("#contact-direct-form");
  if (contactForm) {
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    const contactRules = {
      c_nombre: [(el) => el.value.trim().length >= 3, "Ingresa tu nombre completo."],
      c_correo: [(el) => emailRe.test(el.value.trim()), "Ingresa un correo electrónico válido."],
      c_asunto: [(el) => el.value !== "", "Selecciona el motivo técnico de tu consulta."],
      c_mensaje: [(el) => el.value.trim().length >= 12, "Describe tu consulta con al menos 12 caracteres."]
    };

    const setContactErr = (name, msg) => {
      const field = contactForm.elements.namedItem(name);
      if (!field) return;
      field.setAttribute("aria-invalid", String(Boolean(msg)));
      field.closest(".field")?.classList.toggle("has-error", Boolean(msg));
      const errEl = document.querySelector("#error-" + name);
      if (errEl) errEl.textContent = msg;
    };

    const checkContactField = (name) => {
      const field = contactForm.elements.namedItem(name);
      if (!field || !contactRules[name]) return true;
      const [fn, msg] = contactRules[name];
      const ok = fn(field);
      setContactErr(name, ok ? "" : msg);
      return ok;
    };

    Object.keys(contactRules).forEach((name) => {
      const field = contactForm.elements.namedItem(name);
      if (!field) return;
      field.addEventListener(field.tagName === "SELECT" ? "change" : "input", () => {
        if (field.getAttribute("aria-invalid") === "true") checkContactField(name);
      });
    });

    const contactSuccess = document.querySelector("#contact-form-success");
    const contactTicket = document.querySelector("#contact-ticket-id");
    const contactNewBtn = document.querySelector("#contact-new-btn");

    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const bad = Object.keys(contactRules).filter((n) => !checkContactField(n));
      if (bad.length) {
        contactForm.elements.namedItem(bad[0])?.focus();
        return;
      }
      if (contactTicket) {
        contactTicket.textContent = "SRV-" + String(Math.floor(10000 + Math.random() * 90000));
      }
      contactForm.hidden = true;
      if (contactSuccess) contactSuccess.hidden = false;
    });

    if (contactNewBtn) {
      contactNewBtn.addEventListener("click", () => {
        contactForm.reset();
        Object.keys(contactRules).forEach((n) => setContactErr(n, ""));
        if (contactSuccess) contactSuccess.hidden = true;
        contactForm.hidden = false;
      });
    }
  }
});
