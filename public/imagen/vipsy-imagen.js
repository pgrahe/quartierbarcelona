/* ===========================================================================
 * Vipsy · image list — shared logic for every night's sign-up page.
 *
 * A page includes this script after its own markup and calls
 *   VipsyImagen.mount({ slug: "derby-purisima-0612", storageKey: "…", fileName: "…" })
 * or, for a page fed by Fourvenues (one list per night, opened on the first
 * sign-up), VipsyImagen.mount({ target: { page: "velvet", fv: "<night id>" }, … }).
 * VipsyImagen.call(action, body) reaches the same function (e.g. "page").
 * The page owns the look; this script owns sign-up and the WhatsApp unlock,
 * against Vipsy's `image-list` function. The two flyer screenshots (step 3,
 * checked by AI) only run with `proofs: true`; no page turns them on yet.
 *
 * Elements it looks for (by id): form (inputs nombre, apellidos, email,
 * instagram, telefono, promotor), send, card, okname, waWrap, wa, lockmsg,
 * proof, proofLock, proofForm, storyIn, viewersIn, storyPrev, viewersPrev,
 * proofSend, proofState, myLink, copyLink, dl (flyer download link).
 * ======================================================================== */
(function () {
  const API = "https://sioqosuhwyhicdwgcltv.supabase.co/functions/v1/image-list";
  const TYPES = ["image/png", "image/jpeg", "image/webp"];
  const MAX = 15 * 1024 * 1024;

  const $ = (id) => document.getElementById(id);

  async function call(action, body) {
    const res = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, ...body }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw Object.assign(new Error(data.error || "network"), { code: data.error || "network", data });
    return data;
  }

  const SIGNUP_ERRORS = {
    name: "Escribe tu nombre y apellidos.",
    email: "Revisa el correo, parece que no es válido.",
    instagram: "Revisa tu usuario de Instagram (sin espacios).",
    phone: "Revisa tu teléfono: necesitamos un número de 9 cifras.",
    promoter: "Escribe el nombre del promotor que te ha invitado.",
    taken: "Ese Instagram ya está apuntado con otro correo. Usa el mismo correo con el que te apuntaste.",
    closed: "La lista de imagen de esta noche ya está cerrada.",
    not_found: "La lista aún no está activa. Vuelve a intentarlo en un rato.",
  };
  const PROOF_ERRORS = {
    too_early: "Todavía no: las capturas se suben a partir de la hora indicada.",
    too_late: "El plazo para subir las capturas ya ha terminado.",
    already_verified: "Tus capturas ya están verificadas.",
    format: "Sube las capturas tal cual (PNG o JPG), sin editarlas.",
    same_image: "Has subido la misma imagen dos veces. Necesitamos la historia y las visualizaciones.",
    missing_upload: "No se han subido bien las capturas. Inténtalo de nuevo.",
    token: "Tu enlace ya no es válido. Vuelve a apuntarte con el mismo Instagram y correo.",
  };

  const clock = (iso) =>
    new Intl.DateTimeFormat("es-ES", { hour: "numeric", minute: "2-digit", hour12: false, timeZone: "Europe/Madrid" })
      .format(new Date(iso));

  const when = (iso) =>
    new Intl.DateTimeFormat("es-ES", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Madrid" })
      .format(new Date(iso));

  function mount(config) {
    const store = {
      get() { try { return JSON.parse(localStorage.getItem(config.storageKey) || "null"); } catch (e) { return null; } },
      set(v) { try { localStorage.setItem(config.storageKey, JSON.stringify(v)); } catch (e) {} },
    };

    // Her personal link (?t=…) works on any phone, even after clearing the browser.
    const params = new URLSearchParams(location.search);
    const fromUrl = params.get("t");
    if (fromUrl) {
      const saved = store.get() || {};
      store.set({ ...saved, t: fromUrl });
      params.delete("t");
      history.replaceState(null, "", location.pathname + (params.toString() ? "?" + params : ""));
    }

    const form = $("form"), send = $("send"), card = $("card");
    const lockmsg = $("lockmsg"), waWrap = $("waWrap");

    const valid = (el) => {
      const v = el.value.trim();
      let ok = v.length >= 2;
      if (!el.required && !v) ok = true;
      if (el.type === "email") ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
      if (el.name === "instagram") ok = /^@?[A-Za-z0-9._]{1,30}$/.test(v.replace(/^https?:\/\/(www\.)?instagram\.com\//i, "").replace(/[/?].*$/, ""));
      if (el.name === "telefono") ok = v.replace(/\D/g, "").length === 9;
      el.setAttribute("aria-invalid", ok ? "false" : "true");
      return ok;
    };
    // The phone in groups of three as she types: 634 218 905.
    const tel = form.telefono;
    if (tel) tel.addEventListener("input", () => {
      const d = tel.value.replace(/\D/g, "").slice(0, 9);
      tel.value = d.replace(/(\d{3})(?=\d)/g, "$1 ");
    });

    form.querySelectorAll("input").forEach((i) => {
      i.addEventListener("blur", () => { if (i.value) valid(i); });
      i.addEventListener("input", () => { if (i.getAttribute("aria-invalid") === "true") valid(i); });
    });

    const say = (msg, bad) => {
      lockmsg.textContent = msg;
      lockmsg.style.color = bad ? "#b0303b" : "";
      lockmsg.style.display = "";
    };

    function unlock(state) {
      card.classList.add("done");
      $("okname").textContent = state.nombre ? "¡Ya estás en la lista, " + state.nombre + "!" : "¡Ya estás en la lista!";
      if (state.whatsapp) {
        $("wa").href = state.whatsapp;
        waWrap.classList.remove("locked");
        lockmsg.style.display = "none";
      } else {
        say("El enlace al grupo se publicará muy pronto aquí.");
      }
      const linkParams = new URLSearchParams(location.search);
      linkParams.set("t", state.t);
      const link = location.origin + location.pathname + "?" + linkParams;
      if ($("myLink")) $("myLink").value = link;
      if (proof) proof.show(state);
    }

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const inputs = [...form.querySelectorAll("input")];
      const bad = inputs.filter((el) => !valid(el));
      if (bad.length) { bad[0].focus(); return; }
      send.disabled = true; send.textContent = "Enviando…";
      try {
        const r = await call("signup", {
          ...(config.target || { slug: config.slug }),
          nombre: form.nombre.value,
          apellidos: form.apellidos.value,
          email: form.email.value,
          ...(form.instagram ? { instagram: form.instagram.value } : {}),
          promotor: form.promotor ? form.promotor.value : "",
          telefono: form.telefono ? form.telefono.value : "",
        });
        const state = { t: r.token, nombre: r.nombre, whatsapp: r.whatsapp, opens: r.proofOpensAt, closes: r.proofClosesAt };
        store.set(state);
        unlock(state);
        card.scrollIntoView({ behavior: "smooth", block: "start" });
      } catch (err) {
        say(SIGNUP_ERRORS[err.code] || "No se ha podido enviar. Revisa tu conexión y vuelve a intentarlo.", true);
      } finally {
        send.disabled = false; send.textContent = "Apuntarme";
      }
    });

    if ($("copyLink")) {
      $("copyLink").addEventListener("click", async () => {
        try { await navigator.clipboard.writeText($("myLink").value); $("copyLink").textContent = "Copiado"; }
        catch (e) { $("myLink").select(); }
        setTimeout(() => { $("copyLink").textContent = "Copiar"; }, 2000);
      });
    }

    // ---- Step 3: the two screenshots --------------------------------------
    const proof = !config.proofs ? null : (() => {
      const box = $("proof"), lock = $("proofLock"), pform = $("proofForm"), stateEl = $("proofState");
      const files = { story: null, viewers: null };
      let token = null, timer = null;

      function pick(kind, input, prev) {
        input.addEventListener("change", () => {
          const f = input.files && input.files[0];
          if (!f) return;
          if (!TYPES.includes(f.type)) { show("bad", "Sube la captura tal cual (PNG o JPG). Si es HEIC, haz otra captura."); input.value = ""; return; }
          if (f.size > MAX) { show("bad", "La imagen es demasiado grande."); input.value = ""; return; }
          files[kind] = f;
          prev.style.backgroundImage = "url(" + URL.createObjectURL(f) + ")";
          prev.parentElement.classList.add("has");
          $("proofSend").disabled = !(files.story && files.viewers);
        });
      }
      pick("story", $("storyIn"), $("storyPrev"));
      pick("viewers", $("viewersIn"), $("viewersPrev"));

      function show(kind, text) {
        stateEl.className = "pstate " + kind;
        stateEl.textContent = text;
        stateEl.hidden = !text;
      }

      function render(s) {
        box.hidden = false;
        const deadline = s.proofClosesAt ? clock(s.proofClosesAt) : null;
        if ($("proofWhen") && s.proofOpensAt && s.proofClosesAt) {
          $("proofWhen").textContent = "Súbelas entre las " + clock(s.proofOpensAt) + " y la " + deadline + ". Después ya no se aceptan.";
        }
        if (s.window === "before") {
          lock.hidden = false;
          lock.textContent = "Se abre " + when(s.proofOpensAt) + " y tienes hasta la " + deadline + ". Publica la historia con el flyer y vuelve aquí a esa hora.";
          pform.hidden = true;
          return;
        }
        lock.hidden = true;
        const v = s.verification;
        if (v === "verified" || s.confirmed) {
          pform.hidden = true;
          show("good", "¡Capturas verificadas! Estás confirmada para esta noche.");
        } else if (v === "pending" || v === "waiting_followers") {
          pform.hidden = true;
          show("wait", "Comprobando tus capturas… tarda un minuto.");
          poll();
        } else if (v === "review") {
          pform.hidden = true;
          show("wait", "El equipo está revisando tus capturas. No hace falta que hagas nada más.");
        } else if (s.window === "after") {
          pform.hidden = true;
          show(v === "rejected" ? "bad" : "", v === "rejected" ? "No hemos podido validar tus capturas." : "El plazo para subir las capturas ha terminado.");
        } else {
          pform.hidden = false;
          if (v === "rejected") show("bad", (s.hint ? s.hint + " " : "No hemos podido validar tus capturas. ") + "Puedes volver a subirlas hasta la " + deadline + ".");
          else show("", "");
        }
      }

      async function refresh() {
        try { render(await call("status", { token })); }
        catch (err) { if (err.code === "token") show("bad", PROOF_ERRORS.token); }
      }
      function poll() {
        clearTimeout(timer);
        timer = setTimeout(refresh, 5000);
      }

      async function put(target, file) {
        const res = await fetch(target.url, { method: "PUT", headers: { "Content-Type": file.type, "x-upsert": "true" }, body: file });
        if (!res.ok) throw Object.assign(new Error("upload"), { code: "missing_upload" });
      }

      pform.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!files.story || !files.viewers) return;
        const btn = $("proofSend");
        btn.disabled = true; btn.textContent = "Subiendo…";
        try {
          const urls = await call("upload", { token, types: { story: files.story.type, viewers: files.viewers.type } });
          await Promise.all([put(urls.story, files.story), put(urls.viewers, files.viewers)]);
          await call("submit", { token, story: urls.story.path, viewers: urls.viewers.path });
          render({ window: "open", verification: "pending" });
        } catch (err) {
          show("bad", PROOF_ERRORS[err.code] || "No se han podido subir. Revisa tu conexión y vuelve a intentarlo.");
        } finally {
          btn.disabled = false; btn.textContent = "Enviar capturas";
        }
      });

      return {
        show(state) {
          token = state.t;
          refresh();
        },
      };
    })();

    const saved = store.get();
    if (saved && saved.t) {
      call("status", { token: saved.t })
        .then((s) => unlock({ ...saved, nombre: saved.nombre || s.nombre, whatsapp: saved.whatsapp || s.whatsapp }))
        .catch(() => {});
    }

    // Blob download for browsers that ignore `download` (iOS in-app browsers).
    const dl = $("dl");
    if (dl) {
      dl.addEventListener("click", async (e) => {
        try {
          e.preventDefault();
          const blob = await (await fetch(dl.href)).blob();
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url; a.download = config.fileName || "flyer.jpg";
          document.body.appendChild(a); a.click(); a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 4000);
        } catch (err) { window.location.href = dl.href; }
      });
    }
  }

  window.VipsyImagen = { mount, call, API, clock };
})();
