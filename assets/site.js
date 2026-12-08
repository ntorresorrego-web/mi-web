(function () {
    // -----------------------------------------------------------------------
    // 1. NAVEGACIÓN
    //    En la página principal los enlaces bajan suavemente a cada sección
    //    (el CSS define el desplazamiento suave y "scroll-margin-top" compensa el encabezado fijo).
    //    En Servicios y Equipo, los mismos enlaces llevan a la página principal.
    // -----------------------------------------------------------------------
    const SECTION_IDS = ['inicio', 'estudio', 'clientes', 'noticias', 'faq', 'contacto'];

    // Servicios y Quiénes somos son páginas propias: los enlaces antiguos (/#servicios, /#equipo) se redirigen.
    if (location.hash === '#equipo' && !document.getElementById('equipo')) location.replace('nuestro-equipo.html');
    if (document.getElementById('inicio')) {
      if (location.hash === '#servicios') location.replace('servicios.html');

    }

    function navigateTo(sectionId, event = null) {
      const target = SECTION_IDS.includes(sectionId) ? document.getElementById(sectionId) : null;
      if (!target) return; // fuera de la página principal el enlace funciona con su dirección normal
      if (event) event.preventDefault();
      // El menú móvil se cierra primero: forma parte del encabezado y, al plegarse, desplazaría la página.
      closeMobileMenu();
      requestAnimationFrame(() => {
        target.scrollIntoView({ block: 'start' });
        try { history.replaceState(null, '', '#' + sectionId); } catch (e) {}
      });
    }

    // Al llegar con una dirección como index.html#estudio, el navegador salta al ancla antes de que
    // terminen de aplicarse los estilos, la tipografía y las imágenes; después el diseño puede moverse.
    // Durante los primeros segundos, cada cambio de altura de la página reposiciona en la sección pedida,
    // salvo que la persona ya haya empezado a desplazarse.
    (function () {
      let moved = false;
      ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach((ev) => window.addEventListener(ev, () => { moved = true; }, { passive: true, once: true }));
      const hashId = decodeURIComponent(location.hash.slice(1));
      if (!SECTION_IDS.includes(hashId)) return;
      const settle = () => {
        if (moved) return;
        const target = document.getElementById(hashId);
        if (target) target.scrollIntoView({ block: 'start', behavior: 'instant' });
      };
      window.addEventListener('load', settle);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(settle);
      if ('ResizeObserver' in window) {
        const ro = new ResizeObserver(settle);
        ro.observe(document.body);
        setTimeout(() => ro.disconnect(), 3000);
      }
    })();

    function setActiveNav(id) {
      document.querySelectorAll('[data-nav]').forEach((link) => {
        const isMatch = link.getAttribute('data-nav') === id;
        link.classList.toggle('is-active', isMatch);
        if (isMatch) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
      document.querySelectorAll('[data-mobile-nav]').forEach((link) => {
        const isMatch = link.getAttribute('data-mobile-nav') === id;
        link.classList.toggle('text-crimson', isMatch);
        link.classList.toggle('text-charcoalDark', !isMatch);
      });
    }

    // La sección activa se calcula con la posición de la página: es la última cuyo borde superior
    // ya pasó el 40 % de la altura de la ventana.
    if (document.getElementById('inicio')) {
      let spyPending = false;
      const updateActiveSection = () => {
        spyPending = false;
        const probe = window.innerHeight * 0.4;
        let current = SECTION_IDS[0];
        SECTION_IDS.forEach((id) => {
          const el = document.getElementById(id);
          if (el && el.getBoundingClientRect().top <= probe) current = id;
        });
        // Sin enlace propio en el menú: "El estudio" se agrupa con Inicio y "Preguntas frecuentes" no resalta nada.
        setActiveNav(current === 'faq' ? '' : (current === 'estudio' ? 'inicio' : current));
      };
      const scheduleSpy = () => {
        if (spyPending) return;
        spyPending = true;
        requestAnimationFrame(updateActiveSection);
      };
      window.addEventListener('scroll', scheduleSpy, { passive: true });
      ['resize', 'hashchange', 'pageshow', 'load'].forEach((ev) => window.addEventListener(ev, scheduleSpy));
      updateActiveSection();
    }

    // -----------------------------------------------------------------------
    // 2. CONTENIDO QUE SE DESPLIEGA ("Ver más")
    // -----------------------------------------------------------------------
    function toggleExpand(btn) {
      const holder = btn.closest('[data-expandable]');
      if (!holder) return;
      const open = !holder.hasAttribute('data-open');
      holder.toggleAttribute('data-open', open);
      btn.setAttribute('aria-expanded', String(open));
      const label = open ? btn.getAttribute('data-open-label') : btn.getAttribute('data-closed-label');
      if (label) btn.textContent = label;
    }

    // -----------------------------------------------------------------------
    // 3. FILTRO DE SERVICIOS
    // -----------------------------------------------------------------------
    function filterServices(category) {
      document.querySelectorAll('[data-filter]').forEach((btn) => {
        btn.classList.toggle('is-active', btn.getAttribute('data-filter') === category);
      });

      document.querySelectorAll('.service-card').forEach((card) => {
        const cats = (card.getAttribute('data-category') || '').split(' ');
        const show = category === 'all' || cats.includes(category);
        card.classList.toggle('hidden', !show);
      });
    }

    // -----------------------------------------------------------------------
    // 4. ENRUTAMIENTO AL FORMULARIO DE CONTACTO
    //    Desde Servicios y Equipo (páginas sin formulario) se guarda la selección y se abre
    //    la página principal en la sección de contacto con los campos ya completos.
    // -----------------------------------------------------------------------
    function applyPrefill(areaValue, prefix, priorityMode) {
      const selectEl = document.getElementById('inputArea');
      const msgEl = document.getElementById('inputMessage');
      const confirmBanner = document.getElementById('formConfirmationBanner');
      const formCard = document.getElementById('contactFormCard');

      if (confirmBanner && !confirmBanner.classList.contains('hidden')) {
        resetContactForm();
      }
      if (selectEl && areaValue) {
        selectEl.value = areaValue;
      }
      if (priorityMode) {
        const targetVal = priorityMode === 'urgente'
          ? 'Asunto con plazo legal en curso'
          : 'Asesoría, proyecto o auditoría';
        const radio = document.querySelector(`input[name="prioridad"][value="${targetVal}"]`);
        if (radio) radio.checked = true;
      }
      if (msgEl && prefix) {
        msgEl.value = prefix;
      }
      if (formCard) {
        formCard.classList.remove('form-flash');
        void formCard.offsetWidth;
        formCard.classList.add('form-flash');
      }
    }

    function selectAreaAndContact(areaValue, prefix = '', priorityMode = '') {
      if (!document.getElementById('corporateContactForm')) {
        try { sessionStorage.setItem('tmaPrefill', JSON.stringify({ areaValue, prefix, priorityMode })); } catch (e) {}
        window.location.href = 'index.html#contacto';
        return;
      }
      applyPrefill(areaValue, prefix, priorityMode);
      navigateTo('contacto');
      // En celulares no se abre el teclado solo; en computador el cursor queda en el primer campo.
      if (window.matchMedia('(pointer: fine)').matches) {
        setTimeout(() => document.getElementById('inputNameCompany')?.focus({ preventScroll: true }), 450);
      }
    }

    // Al llegar desde Servicios o Equipo, completa el formulario con la selección guardada
    document.addEventListener('DOMContentLoaded', () => {
      if (!document.getElementById('corporateContactForm')) return;
      try {
        const saved = sessionStorage.getItem('tmaPrefill');
        if (saved) {
          sessionStorage.removeItem('tmaPrefill');
          const p = JSON.parse(saved);
          applyPrefill(p.areaValue, p.prefix, p.priorityMode);
        }
      } catch (e) {}
    });

    // -----------------------------------------------------------------------
    // 5. MENÚ MÓVIL
    // -----------------------------------------------------------------------
    function toggleMobileMenu() {
      const menu = document.getElementById('mobileMenu');
      const btn = document.getElementById('mobileMenuBtn');
      const iconOpen = document.getElementById('menuIconOpen');
      const iconClose = document.getElementById('menuIconClose');

      if (!menu) return;
      const isHidden = menu.classList.toggle('hidden');
      btn?.setAttribute('aria-expanded', String(!isHidden));
      iconOpen?.classList.toggle('hidden', !isHidden);
      iconClose?.classList.toggle('hidden', isHidden);
    }

    function closeMobileMenu() {
      const menu = document.getElementById('mobileMenu');
      const btn = document.getElementById('mobileMenuBtn');
      const iconOpen = document.getElementById('menuIconOpen');
      const iconClose = document.getElementById('menuIconClose');

      if (!menu) return;
      menu.classList.add('hidden');
      btn?.setAttribute('aria-expanded', 'false');
      iconOpen?.classList.remove('hidden');
      iconClose?.classList.add('hidden');
    }

    // -----------------------------------------------------------------------
    // 6. FORMULARIO CONFIDENCIAL (NETLIFY FORMS)
    // -----------------------------------------------------------------------
    let submittedRecord = null;

    async function handleContactSubmit(event) {
      event.preventDefault();

      const form = event.target;
      const errorBanner = document.getElementById('formErrorBanner');
      const submitBtn = document.getElementById('submitBtn');
      errorBanner.classList.add('hidden');

      const nameCompany = document.getElementById('inputNameCompany').value.trim();
      const contactChannel = document.getElementById('inputContactChannel').value.trim();
      const area = document.getElementById('inputArea').value;
      const region = document.getElementById('inputRegion').value || 'No especificada';
      const message = document.getElementById('inputMessage').value.trim();
      const priorityEl = document.querySelector('input[name="prioridad"]:checked');
      const priority = priorityEl ? priorityEl.value : 'Asesoría, proyecto o auditoría';

      if (!nameCompany || !contactChannel || !area || !message) {
        errorBanner.textContent = 'Por favor complete los 4 campos obligatorios marcados con asterisco (*).';
        errorBanner.classList.remove('hidden');
        return;
      }

      const folio = `TMA-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      document.getElementById('hiddenFolio').value = folio;

      submittedRecord = { folio, priority, nameCompany, contactChannel, region, area, message };

      submitBtn.disabled = true;
      submitBtn.textContent = 'Enviando...';

      let deliveredToServer = false;

      if (window.location.protocol.startsWith('http')) {
        try {
          const formData = new FormData(form);
          const encoded = new URLSearchParams(formData).toString();
          const response = await fetch('/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: encoded
          });
          if (response.ok) {
            deliveredToServer = true;
          }
        } catch (err) {
          deliveredToServer = false;
        }
      }

      submitBtn.disabled = false;
      submitBtn.innerHTML = 'Enviar consulta';

      document.getElementById('confirmFolio').textContent = folio;
      document.getElementById('confirmSummary').textContent =
        `${nameCompany} (${region}) · ${priority} · Materia: ${area}. Contacto indicado: ${contactChannel}.`;

      const statusLabel = document.getElementById('confirmStatusLabel');
      const deliveryNote = document.getElementById('confirmDeliveryNote');

      if (deliveredToServer) {
        statusLabel.textContent = 'Consulta recibida por el estudio';
        deliveryNote.textContent = 'Sus antecedentes han sido ingresados bajo reserva profesional. El equipo directivo del área revisará su requerimiento y se pondrá en contacto a la brevedad.';
      } else {
        statusLabel.textContent = 'Referencia generada (vista local)';
        deliveryNote.textContent = 'En modo local sin servidor Netlify activo puede utilizar "Enviar Copia por Correo" o "Copiar Resumen". Una vez publicado en Netlify, la consulta se envía directamente en un clic.';
      }

      form.classList.add('hidden');
      document.getElementById('formConfirmationBanner').classList.remove('hidden');
    }

    function buildFormattedReceipt() {
      if (!submittedRecord) return '';
      const { folio, priority, nameCompany, contactChannel, region, area, message } = submittedRecord;
      return [
        `Referencia: ${folio}`,
        `Naturaleza: ${priority}`,
        `Nombre / Empresa: ${nameCompany}`,
        `Contacto: ${contactChannel}`,
        `Región: ${region}`,
        `Materia: ${area}`,
        '',
        'Antecedentes:',
        message
      ].join('\n');
    }

    function sendReceiptViaMailto() {
      if (!submittedRecord) return;
      const subject = `Consulta confidencial [${submittedRecord.folio}]: ${submittedRecord.area}`;
      const body = buildFormattedReceipt();
      window.location.href = `mailto:contacto@torresmoragaabogados.cl?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    }

    async function copyReceiptText() {
      const text = buildFormattedReceipt();
      const btn = document.getElementById('copyReceiptBtn');
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        btn.textContent = 'Resumen copiado';
        setTimeout(() => { btn.textContent = 'Copiar resumen'; }, 2400);
      } catch (e) {
        btn.textContent = 'Use el envío por correo';
      }
    }

    function resetContactForm() {
      const form = document.getElementById('corporateContactForm');
      form.reset();
      form.classList.remove('hidden');
      document.getElementById('formConfirmationBanner').classList.add('hidden');
      document.getElementById('formErrorBanner').classList.add('hidden');
      submittedRecord = null;
    }


    // -----------------------------------------------------------------------
    // 7. NOTICIAS: búsqueda, filtro por tema, orden y "Ver más"
    // -----------------------------------------------------------------------
    (function () {
      const list = document.getElementById('newsList');
      if (!list) return;
      const items = Array.from(list.querySelectorAll('.news-item'));
      const search = document.getElementById('newsSearch');
      const sort = document.getElementById('newsSort');
      const more = document.getElementById('newsMore');
      const empty = document.getElementById('newsEmpty');
      const chips = Array.from(document.querySelectorAll('[data-news-filter]'));
      const LIMIT = 6;
      let category = 'all';
      let expanded = false;
      const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

      function apply() {
        const q = norm(search.value.trim());
        const matches = items.filter((li) => (category === 'all' || li.dataset.cat === category) && (!q || li.dataset.search.includes(q)));
        const oldFirst = sort.value === 'old';
        matches.sort((a, b) => {
          const da = a.dataset.date, db = b.dataset.date;
          if (!da && !db) return 0;
          if (!da) return 1;           // las que no tienen fecha van siempre al final
          if (!db) return -1;
          const cmp = da < db ? -1 : da > db ? 1 : 0;
          return oldFirst ? cmp : -cmp;
        });
        matches.forEach((li) => list.appendChild(li));
        items.forEach((li) => li.classList.add('hidden'));
        matches.forEach((li, i) => li.classList.toggle('hidden', !expanded && i >= LIMIT));
        empty.classList.toggle('hidden', matches.length > 0);
        more.classList.toggle('hidden', matches.length <= LIMIT);
        more.textContent = expanded ? more.getAttribute('data-open-label') : more.getAttribute('data-closed-label');
        more.setAttribute('aria-expanded', String(expanded));
      }
      chips.forEach((chip) => chip.addEventListener('click', () => {
        category = chip.getAttribute('data-news-filter');
        chips.forEach((c) => { const on = c === chip; c.classList.toggle('is-active', on); c.setAttribute('aria-pressed', String(on)); });
        apply();
      }));
      search.addEventListener('input', apply);
      sort.addEventListener('change', apply);
      more.addEventListener('click', () => { expanded = !expanded; apply(); });
      apply();
    })();

    // -----------------------------------------------------------------------
    // 8. MENÚ DESPLEGABLE ("¿Quiénes somos?"): se abre con el cursor o con el teclado (CSS);
    //    Escape lo cierra.
    // -----------------------------------------------------------------------
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      const dd = document.activeElement && document.activeElement.closest('.nav-dd');
      if (dd) document.activeElement.blur();
    });

    // -----------------------------------------------------------------------
    // 9. APARICIÓN SUAVE AL DESPLAZARSE
    //    Opacidad y 24 px de desplazamiento, 900 ms por elemento, con una espera inicial de 160 ms
    //    y un escalonado de 140 ms entre los elementos que entran juntos a la pantalla.
    //    Mejora progresiva: la clase que oculta se agrega justo antes de observar; si algo falla, todo queda visible.
    //    Sin efecto con "reducir movimiento". Nunca en la portada ni en la cabecera de cada página (primera sección), el encabezado ni el pie.
    // -----------------------------------------------------------------------
    (function () {
      if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const BASE = 160, STEP = 140, MAX_STEPS = 4, DURATION = 900;
      const targets = [];
      document.querySelectorAll('main > section:not(:first-of-type) > div > *').forEach((block) => {
        if (block.hasAttribute('data-stagger')) {
          Array.from(block.children).forEach((child) => targets.push(child));
        } else {
          targets.push(block);
        }
      });
      if (!targets.length) return;
      targets.forEach((el) => el.classList.add('rv'));
      document.documentElement.classList.add('reveal-ready');
      // Al terminar la aparición se retira la clase, para que el efecto no retrase después otros movimientos (por ejemplo, al pulsar una tarjeta).
      const release = (el) => { el.classList.remove('rv', 'is-in'); el.style.removeProperty('--rv-d'); };
      const io = new IntersectionObserver((entries) => {
        entries.filter((e) => e.isIntersecting).sort((a, b) => (a.target.compareDocumentPosition(b.target) & Node.DOCUMENT_POSITION_FOLLOWING) ? -1 : 1).forEach((entry, n) => {
          const el = entry.target, delay = BASE + Math.min(n, MAX_STEPS) * STEP;
          el.style.setProperty('--rv-d', delay + 'ms');
          el.classList.add('is-in');
          io.unobserve(el);
          setTimeout(() => release(el), delay + DURATION + 150);
        });
      }, { threshold: 0, rootMargin: '0px 0px -12% 0px' });
      targets.forEach((el) => io.observe(el));
    })();

    // -----------------------------------------------------------------------
    // 10. COOKIES Y PRIVACIDAD
    //    Aviso inferior (Personalizar, Rechazar, Aceptar todo) y cuadro de preferencias por categoría.
    //    Hoy el sitio no usa cookies funcionales, analíticas ni de publicidad: esas categorías quedan
    //    desactivadas y solo se activarían con autorización. La elección se guarda en localStorage
    //    (versión y fecha); si el navegador lo impide, se mantiene solo durante la visita.
    //    Para condicionar un servicio futuro: window.tmaConsent.allowed('analytics') y el evento "tma:consent".
    // -----------------------------------------------------------------------
    (function () {
      const KEY = 'tmaConsent', VERSION = 1, MAX_AGE = 365 * 24 * 60 * 60 * 1000;
      const CATS = ['functional', 'analytics', 'advertising'];
      let memory = null;

      function read() {
        let raw = null;
        try { raw = localStorage.getItem(KEY); } catch (e) { return memory; }
        if (!raw) return memory;
        try {
          const c = JSON.parse(raw);
          if (c && c.v === VERSION && typeof c.ts === 'number' && Date.now() - c.ts < MAX_AGE) return c;
        } catch (e) {}
        return null;
      }
      function write(choice) {
        const c = { v: VERSION, ts: Date.now(), functional: !!choice.functional, analytics: !!choice.analytics, advertising: !!choice.advertising };
        memory = c;
        try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {}
        try { document.dispatchEvent(new CustomEvent('tma:consent', { detail: c })); } catch (e) {}
        return c;
      }

      const CATEGORY_TEXT = [
        ['functional', 'Funcionales', 'Permitirían recordar elecciones de su visita, como preferencias de visualización. El sitio no las utiliza actualmente.'],
        ['analytics', 'Analíticas', 'Permitirían medir de forma agregada cómo se usa el sitio para mejorarlo. El sitio no las utiliza actualmente.'],
        ['advertising', 'Publicidad', 'Permitirían mostrar y medir publicidad. El sitio no las utiliza actualmente.']
      ];
      const supportsDialog = typeof HTMLDialogElement === 'function';
      let banner = null, dialog = null;

      function closeBanner() { if (banner) { banner.remove(); banner = null; } }

      function buildBanner() {
        banner = document.createElement('section');
        banner.className = 'ck-banner';
        banner.setAttribute('aria-label', 'Aviso de cookies');
        banner.innerHTML =
          '<div><p class="ck-banner-title">Cookies y privacidad</p>' +
          '<p class="ck-banner-text">Este sitio utiliza solo el almacenamiento necesario para funcionar. Las cookies funcionales, analíticas y de publicidad permanecen desactivadas salvo que usted las autorice. Puede cambiar su elección en cualquier momento desde el pie de página.</p></div>' +
          '<div class="ck-banner-actions">' +
          (supportsDialog ? '<button type="button" class="ck-btn ck-btn--line" data-ck="customize">Personalizar</button>' : '') +
          '<button type="button" class="ck-btn ck-btn--solid" data-ck="reject">Rechazar</button>' +
          '<button type="button" class="ck-btn ck-btn--solid" data-ck="accept">Aceptar todo</button></div>';
        banner.addEventListener('click', (e) => {
          const b = e.target.closest('[data-ck]');
          if (!b) return;
          const a = b.getAttribute('data-ck');
          if (a === 'customize') openDialog();
          else { write({ functional: a === 'accept', analytics: a === 'accept', advertising: a === 'accept' }); closeBanner(); }
        });
        document.body.appendChild(banner);
      }

      function buildDialog() {
        dialog = document.createElement('dialog');
        dialog.className = 'ck-dialog';
        dialog.setAttribute('aria-labelledby', 'ckTitle');
        const rows = CATEGORY_TEXT.map(([id, name, text]) =>
          '<div class="ck-cat"><div><h3 id="ckN-' + id + '">' + name + '</h3><p id="ckD-' + id + '">' + text + '</p></div>' +
          '<label class="ck-switch"><input type="checkbox" role="switch" data-cat="' + id + '" aria-labelledby="ckN-' + id + '" aria-describedby="ckD-' + id + '" /><span class="ck-track" aria-hidden="true"></span></label></div>').join('');
        dialog.innerHTML =
          '<div class="ck-head"><h2 id="ckTitle">Personalizar preferencias de cookies</h2>' +
          '<button type="button" class="ck-close" data-ck="close" aria-label="Cerrar sin guardar cambios"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
          '<div class="ck-body"><p class="ck-intro">Puede elegir qué categorías permitir y modificar su elección cuando lo desee. Hoy el sitio no utiliza cookies funcionales, analíticas ni de publicidad; si se incorporan, solo se activarán con su autorización. Desactivarlas no afecta el uso del sitio.</p>' +
          '<div class="ck-cat"><div><h3>Necesarias</h3><p>Son indispensables para que el sitio funcione. Guardan su elección sobre cookies y, durante la visita, la materia que selecciona en Servicios o en un perfil para completar el formulario de contacto.</p></div><span class="ck-always">Siempre activas</span></div>' +
          rows + '</div>' +
          '<div class="ck-foot"><button type="button" class="ck-btn ck-btn--line" data-ck="save">Guardar preferencias</button>' +
          '<button type="button" class="ck-btn ck-btn--solid" data-ck="reject">Rechazar</button>' +
          '<button type="button" class="ck-btn ck-btn--solid" data-ck="accept">Aceptar todo</button></div>';
        dialog.addEventListener('click', (e) => {
          if (e.target === dialog) { dialog.close(); return; }
          const b = e.target.closest('[data-ck]');
          if (!b) return;
          const a = b.getAttribute('data-ck');
          if (a === 'close') { dialog.close(); return; }
          const set = {};
          CATS.forEach((c) => { const i = dialog.querySelector('[data-cat="' + c + '"]'); set[c] = a === 'accept' ? true : a === 'reject' ? false : i.checked; });
          write(set); closeBanner(); dialog.close();
        });
        document.body.appendChild(dialog);
      }

      function openDialog() {
        if (!supportsDialog) return;
        if (!dialog) buildDialog();
        const c = read() || {};
        CATS.forEach((k) => { dialog.querySelector('[data-cat="' + k + '"]').checked = !!c[k]; });
        if (!dialog.open) dialog.showModal();
      }

      function addFooterLink() {
        const footer = document.querySelector('footer');
        if (!footer || !supportsDialog) return;
        const copy = Array.from(footer.querySelectorAll('p')).find((p) => p.textContent.indexOf('©') !== -1);
        const row = copy ? copy.parentElement : footer;
        const btn = document.createElement('button');
        btn.type = 'button'; btn.className = 'ck-footer-link'; btn.textContent = 'Preferencias de cookies';
        btn.addEventListener('click', openDialog);
        row.appendChild(btn);
      }

      window.tmaConsent = {
        get: () => { const c = read(); return c ? { functional: c.functional, analytics: c.analytics, advertising: c.advertising } : null; },
        allowed: (cat) => { const c = read(); return !!(c && c[cat]); },
        open: openDialog
      };

      addFooterLink();
      if (!read()) buildBanner();
    })();

  // Funciones usadas desde atributos onclick del HTML
  Object.assign(window, { navigateTo, toggleExpand, filterServices, selectAreaAndContact, toggleMobileMenu, closeMobileMenu, handleContactSubmit, sendReceiptViaMailto, copyReceiptText, resetContactForm });
})();
