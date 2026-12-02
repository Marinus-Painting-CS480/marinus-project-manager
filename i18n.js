// English / Spanish for the dashboard pages (SCRUM-26).
// How it works:
// - The pages are written in English. ES below maps each English text to its Spanish version.
// - The EN / ES buttons switch the language; the choice is saved, so every page opens in the same language.
// - Names, addresses, IDs and money stay as they are.
// To translate a new text, add a line to ES: "English text": "Texto en español".
(function () {
  const ES = {
    // Navigation and layout
    "Dashboard": "Panel",
    "Projects": "Proyectos",
    "Estimates": "Estimados",
    "Work Orders": "Órdenes de trabajo",
    "Customers": "Clientes",
    "Project Manager": "Gestor de proyectos",
    "Welcome back": "Bienvenido de nuevo",
    "← Dashboard": "← Panel",
    "Back to Projects": "Volver a proyectos",

    // Dashboard
    "Project Overview": "Resumen de proyectos",
    "Manage your painting projects, estimates, and work orders in one place.":
      "Gestiona tus proyectos, estimados y órdenes de trabajo en un solo lugar.",
    "Active Projects": "Proyectos activos",
    "Projects currently in progress": "Proyectos en curso",
    "Pending Estimates": "Estimados pendientes",
    "Waiting for customer review": "Esperando revisión del cliente",
    "Jobs assigned to crews": "Trabajos asignados a cuadrillas",
    "Recent Projects": "Proyectos recientes",
    "A quick look at your latest projects.": "Un vistazo rápido a tus proyectos más recientes.",
    "+ New Project": "+ Nuevo proyecto",
    "Estimate Pending": "Estimado pendiente",
    "Interior painting · Salt Lake City": "Pintura interior · Salt Lake City",

    // Projects
    "Manage your painting jobs": "Gestiona tus trabajos de pintura",
    "View and manage all your painting projects.": "Consulta y gestiona todos tus proyectos de pintura.",
    "All Projects": "Todos los proyectos",
    "A list of painting jobs managed by your team.": "Lista de trabajos de pintura que gestiona tu equipo.",
    "Total Projects": "Total de proyectos",
    "Project": "Proyecto",
    "Customer": "Cliente",
    "Location": "Ubicación",
    "Status": "Estado",
    "Actions": "Acciones",
    "In Progress": "En progreso",
    "Pending": "Pendiente",
    "Completed": "Completado",
    "Draft": "Borrador",
    "Smith Exterior": "Exterior Smith",
    "Create Estimate": "Crear estimado",
    "Edit Estimate": "Editar estimado",

    // Estimate
    "Estimate": "Estimado",
    "Review project details and create an estimate": "Revisa los detalles del proyecto y crea un estimado",
    "Review painting services and calculate the project cost.":
      "Revisa los servicios de pintura y calcula el costo del proyecto.",
    "Project Information": "Información del proyecto",
    "Project Type": "Tipo de proyecto",
    "Estimate Items": "Partidas del estimado",
    "Painting services and their estimated costs.": "Servicios de pintura y sus costos estimados.",
    "Area / Scope": "Área / alcance",
    "Amount": "Monto",
    "Living Room": "Sala",
    "Bedrooms (2)": "Dormitorios (2)",
    "Walls, ceiling, trim": "Paredes, techo, molduras",
    "Walls, ceiling, doors": "Paredes, techo, puertas",
    "Surface preparation and 2 coats": "Preparación de superficies y 2 capas",
    "Estimate Summary": "Resumen del estimado",
    "Subtotal": "Subtotal",
    "Tax (8.25%)": "Impuesto (8.25%)",
    "Total Estimate": "Estimado total",
    "Save Estimate": "Guardar estimado",
    "View as Customer": "Ver como cliente",

    // Proposal
    "Proposal": "Propuesta",
    "Customer Proposal": "Propuesta al cliente",
    "Painting Proposal": "Propuesta de pintura",
    "Review and approve the painting project": "Revisa y aprueba el proyecto de pintura",
    "Review the painting proposal and approve the project.":
      "Revisa la propuesta de pintura y aprueba el proyecto.",
    "Scope of Work": "Alcance del trabajo",
    "Living Room – walls, ceiling, trim": "Sala – paredes, techo, molduras",
    "Bedrooms (2) – walls, ceiling, doors": "Dormitorios (2) – paredes, techo, puertas",
    "Exterior – prep and 2 coats": "Exterior – preparación y 2 capas",
    "Total Price": "Precio total",
    "Request Changes": "Solicitar cambios",
    "✓ Approve & Sign": "✓ Aprobar y firmar",
    "Proposal preview — approval and electronic signature will be connected later.":
      "Vista previa de la propuesta: la aprobación y la firma electrónica se conectarán más adelante.",

    // Work orders
    "Manage assigned painting jobs and crew instructions":
      "Gestiona los trabajos asignados y las instrucciones de la cuadrilla",
    "Total Work Orders": "Total de órdenes de trabajo",
    "Assigned": "Asignado",
    "All Work Orders": "Todas las órdenes de trabajo",
    "Select a work order to view job details, photos, and instructions.":
      "Selecciona una orden de trabajo para ver los detalles, fotos e instrucciones.",
    "Job Details": "Detalles del trabajo",
    "Work Order ID": "ID de orden de trabajo",
    "Assigned Employee": "Empleado asignado",
    "You": "Tú",
    "Not yet assigned": "Sin asignar",
    "Scheduled Dates": "Fechas programadas",
    "Schedule Pending": "Programación pendiente",
    "Pending confirmation": "Pendiente de confirmación",
    "Completion Date": "Fecha de finalización",
    "Completion Notes": "Notas de finalización",
    "Interior Painting": "Pintura interior",
    "Interior & Exterior Painting": "Pintura interior y exterior",
    "Interior Painting · 123 Maple Ave": "Pintura interior · 123 Maple Ave",
    "Work Instructions": "Instrucciones de trabajo",
    "Prepare surfaces by cleaning, patching, and sanding as needed.":
      "Preparar las superficies limpiando, resanando y lijando según sea necesario.",
    "Apply two coats of approved paint. Refer to the proposal for colors and sheen.":
      "Aplicar dos capas de la pintura aprobada. Consulta la propuesta para colores y acabado.",
    "Keep the work area clean and protected throughout the job.":
      "Mantener el área de trabajo limpia y protegida durante todo el trabajo.",
    "This work order is waiting for scheduling and employee assignment. Instructions will be provided before the job begins.":
      "Esta orden de trabajo está esperando programación y asignación de empleado. Las instrucciones se darán antes de comenzar el trabajo.",
    "Painting work completed. Final cleanup and inspection finished.":
      "Trabajo de pintura terminado. Limpieza e inspección final completadas.",
    "Job Photos": "Fotos del trabajo",
    "Reference photos for this painting project.": "Fotos de referencia de este proyecto de pintura.",
    "Interior Reference": "Referencia interior",
    "Exterior Reference": "Referencia exterior",
    "Living room interior reference": "Referencia interior de la sala",
    "Interior painting reference": "Referencia de pintura interior",
    "Exterior house reference": "Referencia de la casa por fuera",
    "Exterior view of the Smith Residence": "Vista exterior de la residencia Smith",
    "Nov 10–12, 2026": "10–12 nov 2026",
    "Nov 15, 2026": "15 nov 2026",
    "November 10–12, 2026": "10–12 de noviembre de 2026",
    "November 15, 2026": "15 de noviembre de 2026",

    // Job intake
    "Job intake": "Registro de trabajo",
    "New job intake": "Nuevo registro de trabajo",
    "Capture the site, the rooms and the finish.": "Registra el sitio, los espacios y el acabado.",
    "Customer name": "Nombre del cliente",
    "Phone": "Teléfono",
    "Email": "Correo electrónico",
    "Job site": "Sitio del trabajo",
    "Job title": "Nombre del trabajo",
    "Site address": "Dirección del sitio",
    "Type": "Tipo",
    "Interior": "Interior",
    "Exterior": "Exterior",
    "Interior and exterior": "Interior y exterior",
    "Estimate due date": "Fecha límite del estimado",
    "Requested start date": "Fecha de inicio solicitada",
    "Requested end date": "Fecha de fin solicitada",
    "Important instructions": "Instrucciones importantes",
    "Notes": "Notas",
    "Areas and scope": "Áreas y alcance",
    "Area": "Área",
    "Remove": "Quitar",
    "Scope item": "Partida",
    "Description": "Descripción",
    "Prep": "Preparación",
    "Products": "Productos",
    "Color": "Color",
    "Sheen": "Acabado",
    "Select…": "Seleccionar…",
    "Flat": "Mate",
    "Eggshell": "Cáscara de huevo",
    "Satin": "Satinado",
    "Semi-gloss": "Semibrillante",
    "Gloss": "Brillante",
    "Dimensions": "Medidas",
    "Included in scope": "Incluido en el alcance",
    "+ Add scope item": "+ Agregar partida",
    "+ Add area": "+ Agregar área",
    "Save intake": "Guardar registro",
    "e.g. Living room, Front exterior": "ej. Sala, fachada principal",
    "e.g. Walls and ceiling": "ej. Paredes y techo",
    "e.g. 12 x 14 ft": "ej. 12 x 14 pies",
  };

  const STORAGE_KEY = "marinus-lang";
  const ATTRIBUTES = ["placeholder", "aria-label", "alt", "title"];
  const original = new WeakMap(); // remembers the English text, so we can switch back

  function getLang() {
    try {
      return localStorage.getItem(STORAGE_KEY) === "es" ? "es" : "en";
    } catch (e) {
      return "en";
    }
  }

  function saveLang(lang) {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (e) {
      // Storage can be blocked; the page still switches, it just won't be remembered.
    }
  }

  // Translate one English text. Unknown texts (names, addresses, IDs) stay the same.
  function t(text, lang) {
    if ((lang || getLang()) !== "es") return text;
    return ES[text] || text;
  }

  function translateTextNode(node, lang) {
    if (!original.has(node)) original.set(node, node.nodeValue);
    const english = original.get(node);
    const trimmed = english.replace(/\s+/g, " ").trim();
    if (!trimmed || !ES[trimmed]) return;
    const result = lang === "es" ? ES[trimmed] : trimmed;
    node.nodeValue = english.replace(english.trim(), result);
  }

  function translateElementAttributes(element, lang) {
    ATTRIBUTES.forEach(function (name) {
      if (!element.hasAttribute(name)) return;
      const key = "data-en-" + name;
      if (!element.hasAttribute(key)) element.setAttribute(key, element.getAttribute(name));
      const english = element.getAttribute(key).trim();
      if (ES[english]) element.setAttribute(name, lang === "es" ? ES[english] : english);
    });
  }

  // Walk a part of the page and translate its texts.
  function translateTree(root, lang) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    let node = walker.currentNode;
    while (node) {
      if (node.nodeType === Node.TEXT_NODE) {
        const parent = node.parentElement;
        if (!parent || !parent.closest("script, style, svg, [data-no-translate]")) {
          translateTextNode(node, lang);
        }
      } else {
        translateElementAttributes(node, lang);
      }
      node = walker.nextNode();
    }
  }

  // The EN / ES buttons: the active one keeps the "selected" look.
  const toggles = [];

  function findToggles() {
    document.querySelectorAll("button").forEach(function (button) {
      const label = button.textContent.trim();
      if (label !== "EN" && label !== "ES") return;
      const pair = button.parentElement.querySelectorAll("button");
      const en = Array.from(pair).find((b) => b.textContent.trim() === "EN");
      const es = Array.from(pair).find((b) => b.textContent.trim() === "ES");
      if (!en || !es || toggles.some((tg) => tg.en === en)) return;
      // The pages are written with EN selected: remember both looks.
      toggles.push({ en: en, es: es, active: en.className, inactive: es.className });
      button.setAttribute("data-no-translate", "");
      en.setAttribute("data-no-translate", "");
      es.setAttribute("data-no-translate", "");
      en.setAttribute("lang", "en");
      es.setAttribute("lang", "es");
      en.setAttribute("aria-label", "English");
      es.setAttribute("aria-label", "Español");
      en.addEventListener("click", function () { setLang("en"); });
      es.addEventListener("click", function () { setLang("es"); });
    });
  }

  function updateToggles(lang) {
    toggles.forEach(function (tg) {
      tg.en.className = lang === "en" ? tg.active : tg.inactive;
      tg.es.className = lang === "es" ? tg.active : tg.inactive;
      tg.en.setAttribute("aria-pressed", String(lang === "en"));
      tg.es.setAttribute("aria-pressed", String(lang === "es"));
    });
  }

  function apply(lang) {
    document.documentElement.lang = lang;
    translateTree(document.body, lang);
    updateToggles(lang);
    document.dispatchEvent(new CustomEvent("marinus:lang", { detail: lang }));
  }

  function setLang(lang) {
    saveLang(lang);
    apply(lang);
  }

  // Other scripts (like the job intake) use this to translate texts they create.
  // translate(element) is for parts added after the page loads (for example a new area in the intake form).
  window.marinusI18n = {
    t: t,
    getLang: getLang,
    setLang: setLang,
    translate: function (element) { translateTree(element, getLang()); },
  };

  findToggles();
  apply(getLang());
})();
