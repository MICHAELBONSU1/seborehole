/**
 * SE Borehole Engineering — Unified Interactive Controller
 * Zero external dependencies, accessible keyboard handling, zero-404 media handling.
 */

(function () {
  "use strict";

  function qs(selector, root) {
    return (root || document).querySelector(selector);
  }

  function qsa(selector, root) {
    return Array.from((root || document).querySelectorAll(selector));
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ------------------------------------------------------------------------
     Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  function initMobileNav() {
    const toggle = qs("[data-nav-toggle]");
    const drawer = qs("#mobile-drawer");
    const backdrop = qs("#mobile-drawer-backdrop");
    const closeBtn = qs("[data-nav-close]");
    if (!toggle || !drawer || !backdrop) return;

    function openDrawer() {
      drawer.classList.add("is-open");
      backdrop.classList.add("is-open");
      drawer.setAttribute("aria-hidden", "false");
      toggle.setAttribute("aria-expanded", "true");
      document.body.style.overflow = "hidden";
      if (closeBtn) closeBtn.focus();
    }

    function closeDrawer() {
      drawer.classList.remove("is-open");
      backdrop.classList.remove("is-open");
      drawer.setAttribute("aria-hidden", "true");
      toggle.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
      toggle.focus();
    }

    toggle.addEventListener("click", function () {
      const expanded = toggle.getAttribute("aria-expanded") === "true";
      if (expanded) closeDrawer();
      else openDrawer();
    });

    if (closeBtn) closeBtn.addEventListener("click", closeDrawer);
    backdrop.addEventListener("click", closeDrawer);

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && drawer.classList.contains("is-open")) {
        closeDrawer();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Scroll Reveal Observer
     ------------------------------------------------------------------------ */
  function initScrollReveal() {
    const nodes = qsa("[data-reveal]");
    if (!nodes.length) return;

    if (!("IntersectionObserver" in window)) {
      nodes.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }

    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    );

    nodes.forEach(function (el) { observer.observe(el); });
  }

  /* ------------------------------------------------------------------------
     Home Page: Interactive Subsurface Aquifer & Depth Visualizer
     ------------------------------------------------------------------------ */
  function initAquiferVisualizer() {
    const root = qs("[data-aquifer-lab]");
    if (!root) return;

    const strataData = {
      overburden: {
        code: "0–30m Horizon",
        title: "Alluvial Overburden & Clay-Sand Drift",
        depth: "0m – 30m bgl",
        formation: "Unconsolidated silty sand, gravel lenses & top clay",
        method: "Mud Rotary / Hollow-Stem Auger",
        casing: "200mm Steel Temporary Surface Conductor",
        screen: "Sanitary Bentonite Seal (0–12m)",
        flow: "1,200 – 2,800 L/hr (Seasonal Perched)",
        chemistry: "Higher turbidity & surface nitrate risk — sealed off in permanent wells.",
        recommendation: "Suitable only for shallow agricultural wells. Commercial and residential boreholes require full sanitary grouting past 30m."
      },
      weathered: {
        code: "30–80m Horizon",
        title: "Weathered Bedrock & Saprolite Transition",
        depth: "30m – 80m bgl",
        formation: "Decomposed granite/sandstone transition with semi-confined seams",
        method: "Odex / Air-Rotary Overburden Casing Advance",
        casing: "150mm – 200mm Class 12 Blue uPVC",
        screen: "0.75mm Laser-Slotted Screen + 2–4mm Silica Gravel Pack",
        flow: "3,500 – 8,500 L/hr",
        chemistry: "Moderate TDS (180–420 mg/L), stable year-round residential recharge.",
        recommendation: "Ideal zone for residential estates, schools, and light commercial facilities using 1.5–3.0 kW solar submersible pumps."
      },
      fractured: {
        code: "80–160m Horizon",
        title: "Primary Fractured Aquifer Zone",
        depth: "80m – 160m bgl",
        formation: "High-permeability faulted crystalline bedrock & fractured quartzite",
        method: "High-Pressure DTH (Down-The-Hole) Percussion Hammer",
        casing: "200mm Heavy-Wall uPVC / Mild Steel Riser",
        screen: "304 Stainless Wire-Wrap / Heavy Slotted Screen",
        flow: "10,000 – 26,000 L/hr",
        chemistry: "Low turbidity, crisp mineral profile, minimal seasonal drawdown.",
        recommendation: "Primary commercial, agricultural irrigation, and hotel supply target. Verified via 2D ERT resistivity prior to rig mobilization."
      },
      confined: {
        code: "160–300m Horizon",
        title: "Deep Confined Pressurized Aquifer",
        depth: "160m – 300m+ bgl",
        formation: "Deep artesian sedimentary & tectonic fracture networks",
        method: "High-Torque Dual-Rotary / Deep DTH (24-bar Compressor)",
        casing: "250mm Schedule-40 Steel & 316L Stainless Screen",
        screen: "Continuous Vee-Wire Stainless Well Screen",
        flow: "25,000 – 65,000+ L/hr",
        chemistry: "Ultra-protected deep reserves insulated from surface contamination.",
        recommendation: "Engineered for municipal water districts, industrial processing plants, and large agricultural estates."
      }
    };

    const tabs = qsa("[data-stratum-id]", root);
    const outCode = qs("[data-aq-code]", root);
    const outTitle = qs("[data-aq-title]", root);
    const outDepth = qs("[data-aq-depth]", root);
    const outFormation = qs("[data-aq-formation]", root);
    const outMethod = qs("[data-aq-method]", root);
    const outCasing = qs("[data-aq-casing]", root);
    const outScreen = qs("[data-aq-screen]", root);
    const outFlow = qs("[data-aq-flow]", root);
    const outChem = qs("[data-aq-chemistry]", root);
    const outRec = qs("[data-aq-rec]", root);
    const svgDrillLine = qs("#aq-drill-line", root);
    const svgDrillHead = qs("#aq-drill-head", root);
    const svgBands = qsa("[data-aq-band]", root);

    const depthYMap = {
      overburden: 34,
      weathered: 82,
      fractured: 142,
      confined: 204
    };

    function selectStratum(key) {
      const data = strataData[key];
      if (!data) return;

      tabs.forEach(function (btn) {
        const isActive = btn.dataset.stratumId === key;
        btn.setAttribute("aria-selected", isActive ? "true" : "false");
      });

      if (outCode) outCode.textContent = data.code;
      if (outTitle) outTitle.textContent = data.title;
      if (outDepth) outDepth.textContent = data.depth;
      if (outFormation) outFormation.textContent = data.formation;
      if (outMethod) outMethod.textContent = data.method;
      if (outCasing) outCasing.textContent = data.casing;
      if (outScreen) outScreen.textContent = data.screen;
      if (outFlow) outFlow.textContent = data.flow;
      if (outChem) outChem.textContent = data.chemistry;
      if (outRec) outRec.textContent = data.recommendation;

      const targetY = depthYMap[key] || 142;
      if (svgDrillLine) svgDrillLine.setAttribute("y2", String(targetY));
      if (svgDrillHead) svgDrillHead.setAttribute("cy", String(targetY));

      svgBands.forEach(function (band) {
        const active = band.dataset.aqBand === key;
        band.setAttribute("stroke", active ? "#0284C7" : "#CBD5E1");
        band.setAttribute("stroke-width", active ? "2" : "1");
        band.setAttribute("fill", active ? "#E0F2FE" : "#F8FAFC");
      });
    }

    tabs.forEach(function (btn, idx) {
      btn.addEventListener("click", function () {
        selectStratum(btn.dataset.stratumId);
      });
      btn.addEventListener("keydown", function (e) {
        let nextIdx = null;
        if (e.key === "ArrowDown" || e.key === "ArrowRight") nextIdx = (idx + 1) % tabs.length;
        if (e.key === "ArrowUp" || e.key === "ArrowLeft") nextIdx = (idx - 1 + tabs.length) % tabs.length;
        if (nextIdx !== null) {
          e.preventDefault();
          tabs[nextIdx].focus();
          selectStratum(tabs[nextIdx].dataset.stratumId);
        }
      });
    });

    selectStratum("fractured");
  }

  /* ------------------------------------------------------------------------
     Services Page: Borehole Specification & Capacity Estimator
     ------------------------------------------------------------------------ */
  function initServiceEstimator() {
    const box = qs("[data-service-estimator]");
    if (!box) return;

    let selectedSector = "commercial";
    const demandRange = qs("#est-demand-range", box);
    const demandLabel = qs("#est-demand-val", box);
    const terrainSelect = qs("#est-terrain", box);
    const sectorBtns = qsa("[data-est-sector]", box);

    const outCasing = qs("[data-est-casing]", box);
    const outDepth = qs("[data-est-depth]", box);
    const outPump = qs("[data-est-pump]", box);
    const outTank = qs("[data-est-tank]", box);
    const outNote = qs("[data-est-note]", box);
    const bookLink = qs("[data-est-book-link]", box);

    function computeSpecs() {
      const demand = Number(demandRange ? demandRange.value : 35000);
      const terrain = terrainSelect ? terrainSelect.value : "fractured";

      if (demandLabel) {
        demandLabel.textContent = demand.toLocaleString() + " L / day";
      }

      let casing = '150mm (6") Class 12 uPVC';
      let casingCode = "150mm";
      let pump = "2.2 kW DC/AC Hybrid Solar Submersible";
      let tank = "10,000L – 20,000L Elevated Tank";

      if (demand >= 25000 && demand < 80000) {
        casing = '200mm (8") Heavy-Wall uPVC';
        casingCode = "200mm";
        pump = "5.5 kW – 7.5 kW Submersible + VFD Controller";
        tank = "30,000L – 60,000L Pressurized Storage";
      } else if (demand >= 80000) {
        casing = '250mm (10") Steel / Stainless Screen';
        casingCode = "250mm";
        pump = "15 kW – 22 kW 3-Phase High-Head Submersible";
        tank = "100,000L+ Steel Sectional Reservoir";
      } else if (demand <= 8000) {
        pump = "1.1 kW – 1.5 kW Solar Direct Submersible";
        tank = "5,000L – 10,000L Buffer Tank";
      }

      let minDepth = 70;
      let maxDepth = 120;
      if (terrain === "sedimentary") {
        minDepth = 55;
        maxDepth = 105;
      } else if (terrain === "fractured") {
        minDepth = 95;
        maxDepth = 175;
      } else {
        minDepth = 85;
        maxDepth = 155;
      }

      if (selectedSector === "municipal" || demand >= 80000) {
        minDepth += 40;
        maxDepth += 75;
      } else if (selectedSector === "agricultural" && demand >= 45000) {
        minDepth += 20;
        maxDepth += 40;
      }

      const depthText = minDepth + "m – " + maxDepth + "m";

      if (outCasing) outCasing.textContent = casing;
      if (outDepth) outDepth.textContent = depthText;
      if (outPump) outPump.textContent = pump;
      if (outTank) outTank.textContent = tank;

      if (outNote) {
        outNote.textContent =
          "Target sustained test yield >= " +
          Math.ceil(demand / 8).toLocaleString() +
          " L/hr (8-hr pumping cycle) with 2D ERT geophysical siting prior to drilling.";
      }

      if (bookLink) {
        const params = new URLSearchParams({
          service: "turnkey-drilling",
          sector: selectedSector,
          demand: String(demand),
          casing: casingCode,
          depth: depthText
        });
        bookLink.setAttribute("href", "/booking?" + params.toString());
      }
    }

    sectorBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        selectedSector = btn.dataset.estSector;
        sectorBtns.forEach(function (b) {
          b.classList.toggle("is-active", b === btn);
          b.setAttribute("aria-pressed", b === btn ? "true" : "false");
        });
        computeSpecs();
      });
    });

    if (demandRange) demandRange.addEventListener("input", computeSpecs);
    if (terrainSelect) terrainSelect.addEventListener("change", computeSpecs);

    computeSpecs();
  }

  /* ------------------------------------------------------------------------
     Our Work Page: Sector Filter + Project Completion Modal
     ------------------------------------------------------------------------ */
  function initProjectsFilterAndModal() {
    const grid = qs("[data-projects-grid]");
    if (!grid) return;

    const filterBtns = qsa("[data-project-filter]");
    const items = qsa("[data-project-sector]", grid);
    const countEl = qs("[data-project-count]");

    function applyFilter(sector) {
      let visible = 0;
      items.forEach(function (item) {
        const match = sector === "all" || item.dataset.projectSector === sector;
        item.hidden = !match;
        if (match) visible += 1;
      });
      if (countEl) {
        countEl.textContent = "Showing " + visible + " of " + items.length + " deployments";
      }
      filterBtns.forEach(function (btn) {
        const active = btn.dataset.projectFilter === sector;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", active ? "true" : "false");
      });
    }

    filterBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyFilter(btn.dataset.projectFilter);
      });
    });

    const modal = qs("#project-modal");
    if (!modal) return;

    const mCode = qs("[data-pm-code]", modal);
    const mTitle = qs("[data-pm-title]", modal);
    const mImg = qs("[data-pm-img]", modal);
    const mLoc = qs("[data-pm-location]", modal);
    const mDepth = qs("[data-pm-depth]", modal);
    const mYield = qs("[data-pm-yield]", modal);
    const mCasing = qs("[data-pm-casing]", modal);
    const mSwl = qs("[data-pm-swl]", modal);
    const mDays = qs("[data-pm-days]", modal);
    const mSummary = qs("[data-pm-summary]", modal);
    const mLithology = qs("[data-pm-lithology]", modal);
    const mBook = qs("[data-pm-book]", modal);
    const closeBtn = qs("[data-modal-close]", modal);
    let lastTrigger = null;

    function openProjectModal(trigger) {
      lastTrigger = trigger;
      const item = trigger.closest("[data-project-sector]");
      if (!item) return;

      if (mCode) mCode.textContent = item.dataset.code || "";
      if (mTitle) mTitle.textContent = item.dataset.title || "";
      if (mImg) {
        mImg.src = item.dataset.img || "";
        mImg.alt = item.dataset.title || "Project image";
      }
      if (mLoc) mLoc.textContent = item.dataset.location || "";
      if (mDepth) mDepth.textContent = item.dataset.depth || "";
      if (mYield) mYield.textContent = item.dataset.yield || "";
      if (mCasing) mCasing.textContent = item.dataset.casing || "";
      if (mSwl) mSwl.textContent = item.dataset.swl || "";
      if (mDays) mDays.textContent = item.dataset.days || "";
      if (mSummary) mSummary.textContent = item.dataset.summary || "";
      if (mLithology) mLithology.textContent = item.dataset.lithology || "";
      if (mBook) {
        mBook.href = "/booking?service=turnkey-drilling&sector=" + encodeURIComponent(item.dataset.projectSector || "commercial");
      }

      modal.hidden = false;
      document.body.style.overflow = "hidden";
      if (closeBtn) closeBtn.focus();
    }

    function closeProjectModal() {
      modal.hidden = true;
      document.body.style.overflow = "";
      if (lastTrigger) lastTrigger.focus();
    }

    qsa("[data-open-project-modal]", grid).forEach(function (btn) {
      btn.addEventListener("click", function () {
        openProjectModal(btn);
      });
    });

    if (closeBtn) closeBtn.addEventListener("click", closeProjectModal);
    modal.addEventListener("click", function (e) {
      if (e.target === modal) closeProjectModal();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !modal.hidden) closeProjectModal();
    });

    applyFilter("all");
  }

  /* ------------------------------------------------------------------------
     Coverage Page: Interactive Zone Explorer
     ------------------------------------------------------------------------ */
  function initCoverageExplorer() {
    const explorer = qs("[data-coverage-explorer]");
    if (!explorer) return;

    const zones = {
      A: {
        code: "Zone A (Customizable Territory Placeholder)",
        name: "Metro & Commercial Corridor",
        formation: "Alluvial overburden transitioning to fractured sandstone & gneiss",
        depth: "90m – 165m",
        sla: "24 hr Mobilization",
        depot: "Central HQ Rig Depot — Bay 01–03",
        yieldRange: "8,000 – 22,000 L/hr",
        rigs: "RIG-01 Compact Urban & RIG-04 Heavy DTH",
        notes: "Compact urban access packages available for tight commercial yards and gates (>= 3.2m)."
      },
      B: {
        code: "Zone B (Customizable Territory Placeholder)",
        name: "Northern Highland Ridge",
        formation: "Hard crystalline granite & fractured basaltic ridges",
        depth: "120m – 220m",
        sla: "36 – 48 hr Mobilization",
        depot: "North Ridge Field Yard",
        yieldRange: "5,500 – 16,000 L/hr",
        rigs: "RIG-04 High-Pressure DTH Hammer (24-bar)",
        notes: "2D ERT dipole-dipole resistivity profiling strongly recommended prior to drilling to pinpoint deep fault intersections."
      },
      C: {
        code: "Zone C (Customizable Territory Placeholder)",
        name: "Central Agricultural Basin",
        formation: "Deep stratified sand/gravel aquifers & weathered limestone",
        depth: "75m – 150m",
        sla: "24 – 48 hr Mobilization",
        depot: "Central Basin Agri-Support Unit",
        yieldRange: "18,000 – 55,000 L/hr",
        rigs: "RIG-07 Dual-Rotary Mud/Air + Gravel Pack Rig",
        notes: "Engineered for high-output solar irrigation boreholes with continuous stainless steel wedge-wire well screens."
      },
      D: {
        code: "Zone D (Customizable Territory Placeholder)",
        name: "Coastal Sedimentary Plain",
        formation: "Unconsolidated marine sands, clay aquitards & fresh-saline lenses",
        depth: "60m – 140m",
        sla: "48 hr Mobilization",
        depot: "Coastal Engineering Staging Bay",
        yieldRange: "10,000 – 28,000 L/hr",
        rigs: "RIG-07 Mud Rotary + Salinity EC Logger",
        notes: "Includes downhole electrical conductivity (EC) profiling and double-grout sanitary sealing to prevent brackish intrusion."
      },
      E: {
        code: "Zone E (Customizable Territory Placeholder)",
        name: "Industrial & Mining Belt",
        formation: "Deep meta-sediments, dolomitic karst & confined bedrock",
        depth: "150m – 320m",
        sla: "48 – 72 hr Mobilization",
        depot: "Heavy Fleet Industrial Terminal",
        yieldRange: "24,000 – 68,000 L/hr",
        rigs: "RIG-09 Deep-Capacity 350m Heavy Unit",
        notes: "Full 24–72 hour constant-rate step drawdown testing and accredited ICP-MS industrial water quality assay included."
      }
    };

    const zoneBtns = qsa("[data-zone-select]", explorer);
    const svgNodes = qsa("[data-zone-node]", explorer);

    const outCode = qs("[data-cov-code]", explorer);
    const outName = qs("[data-cov-name]", explorer);
    const outFormation = qs("[data-cov-formation]", explorer);
    const outDepth = qs("[data-cov-depth]", explorer);
    const outSla = qs("[data-cov-sla]", explorer);
    const outDepot = qs("[data-cov-depot]", explorer);
    const outYield = qs("[data-cov-yield]", explorer);
    const outRigs = qs("[data-cov-rigs]", explorer);
    const outNotes = qs("[data-cov-notes]", explorer);
    const outLink = qs("[data-cov-book]", explorer);

    function selectZone(id) {
      const z = zones[id];
      if (!z) return;

      zoneBtns.forEach(function (btn) {
        const active = btn.dataset.zoneSelect === id;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", active ? "true" : "false");
      });

      svgNodes.forEach(function (node) {
        const active = node.dataset.zoneNode === id;
        const circle = qs(".zone-ring", node);
        const core = qs(".zone-core", node);
        if (circle) {
          circle.setAttribute("stroke", active ? "#0284C7" : "#CBD5E1");
          circle.setAttribute("stroke-width", active ? "2.5" : "1.2");
          circle.setAttribute("fill", active ? "#E0F2FE" : "#FFFFFF");
        }
        if (core) {
          core.setAttribute("fill", active ? "#0284C7" : "#0A0A0A");
        }
      });

      if (outCode) outCode.textContent = z.code;
      if (outName) outName.textContent = z.name;
      if (outFormation) outFormation.textContent = z.formation;
      if (outDepth) outDepth.textContent = z.depth;
      if (outSla) outSla.textContent = z.sla;
      if (outDepot) outDepot.textContent = z.depot;
      if (outYield) outYield.textContent = z.yieldRange;
      if (outRigs) outRigs.textContent = z.rigs;
      if (outNotes) outNotes.textContent = z.notes;
      if (outLink) {
        outLink.href = "/booking?zone=" + encodeURIComponent("zone-" + id.toLowerCase());
        outLink.textContent = "Book Survey in Zone " + id;
      }
    }

    zoneBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        selectZone(btn.dataset.zoneSelect);
      });
    });

    svgNodes.forEach(function (node) {
      node.addEventListener("click", function () {
        selectZone(node.dataset.zoneNode);
      });
      node.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          selectZone(node.dataset.zoneNode);
        }
      });
    });

    selectZone("A");
  }

  /* ------------------------------------------------------------------------
     Media Hub: Photo Filter + Lightbox + Zero-404 Video Field-Reel Modal
     ------------------------------------------------------------------------ */
  function initMediaHub() {
    const photoGrid = qs("[data-photo-grid]");
    const photoFilterBtns = qsa("[data-photo-filter]");
    const photoTiles = photoGrid ? qsa("[data-photo-cat]", photoGrid) : [];

    if (photoFilterBtns.length && photoTiles.length) {
      photoFilterBtns.forEach(function (btn) {
        btn.addEventListener("click", function () {
          const cat = btn.dataset.photoFilter;
          photoFilterBtns.forEach(function (b) {
            const active = b === btn;
            b.classList.toggle("is-active", active);
            b.setAttribute("aria-pressed", active ? "true" : "false");
          });
          photoTiles.forEach(function (tile) {
            tile.hidden = !(cat === "all" || tile.dataset.photoCat === cat);
          });
        });
      });
    }

    const lightbox = qs("#photo-lightbox");
    const zoomBtns = qsa("[data-lightbox-open]");
    if (lightbox && zoomBtns.length) {
      const lbImg = qs("[data-lb-img]", lightbox);
      const lbTitle = qs("[data-lb-title]", lightbox);
      const lbCaption = qs("[data-lb-caption]", lightbox);
      const lbPrev = qs("[data-lb-prev]", lightbox);
      const lbNext = qs("[data-lb-next]", lightbox);
      const lbClose = qs("[data-modal-close]", lightbox);
      let currentIdx = 0;
      let lastFocus = null;

      function visibleButtons() {
        return zoomBtns.filter(function (b) {
          const tile = b.closest("[data-photo-cat]");
          return !tile || !tile.hidden;
        });
      }

      function renderSlide(idx) {
        const list = visibleButtons();
        if (!list.length) return;
        currentIdx = (idx + list.length) % list.length;
        const btn = list[currentIdx];
        if (lbImg) {
          lbImg.src = btn.dataset.imgSrc || "";
          lbImg.alt = btn.dataset.imgTitle || "";
        }
        if (lbTitle) lbTitle.textContent = btn.dataset.imgTitle || "";
        if (lbCaption) lbCaption.textContent = btn.dataset.imgCaption || "";
      }

      function openLightbox(btn) {
        lastFocus = btn;
        const list = visibleButtons();
        const idx = Math.max(0, list.indexOf(btn));
        renderSlide(idx);
        lightbox.hidden = false;
        document.body.style.overflow = "hidden";
        if (lbClose) lbClose.focus();
      }

      function closeLightbox() {
        lightbox.hidden = true;
        document.body.style.overflow = "";
        if (lastFocus) lastFocus.focus();
      }

      zoomBtns.forEach(function (btn) {
        btn.addEventListener("click", function () { openLightbox(btn); });
      });
      if (lbPrev) lbPrev.addEventListener("click", function () { renderSlide(currentIdx - 1); });
      if (lbNext) lbNext.addEventListener("click", function () { renderSlide(currentIdx + 1); });
      if (lbClose) lbClose.addEventListener("click", closeLightbox);
      lightbox.addEventListener("click", function (e) {
        if (e.target === lightbox) closeLightbox();
      });
      document.addEventListener("keydown", function (e) {
        if (lightbox.hidden) return;
        if (e.key === "Escape") closeLightbox();
        if (e.key === "ArrowLeft") renderSlide(currentIdx - 1);
        if (e.key === "ArrowRight") renderSlide(currentIdx + 1);
      });
    }
  }

  const DISPATCH_EMAIL = "seboreholehaulageservices@gmail.com";
  const FORMSUBMIT_ENDPOINT = "https://formsubmit.co/ajax/" + DISPATCH_EMAIL;

  function buildMailtoHref(subject, bodyLines) {
    return (
      "mailto:" +
      DISPATCH_EMAIL +
      "?subject=" +
      encodeURIComponent(subject) +
      "&body=" +
      encodeURIComponent(bodyLines.join("\n"))
    );
  }

  function sendDispatchEmail(options) {
    const mailtoUrl = buildMailtoHref(options.subject, options.bodyLines);
    if (options.mailtoBtn) {
      options.mailtoBtn.setAttribute("href", mailtoUrl);
    }

    if (options.submitBtn) {
      options.submitBtn.disabled = true;
      options.submitBtn.dataset.originalLabel = options.submitBtn.textContent;
      options.submitBtn.textContent = options.sendingLabel || "Sending...";
    }

    const canPost = window.location.protocol === "http:" || window.location.protocol === "https:";
    const finalize = function (delivered, fallbackReason) {
      if (options.submitBtn) {
        options.submitBtn.disabled = false;
        if (options.submitBtn.dataset.originalLabel) {
          options.submitBtn.textContent = options.submitBtn.dataset.originalLabel;
        }
      }
      if (typeof options.onComplete === "function") {
        options.onComplete(delivered);
      }
      if (options.statusEl) {
        options.statusEl.textContent = delivered
          ? ("Sent straight to " + DISPATCH_EMAIL + ". (First-time setup on a live website: open seboreholehaulageservices@gmail.com once and confirm the FormSubmit activation email.)")
          : (fallbackReason + " Pre-filled email for " + DISPATCH_EMAIL + " is ready below.");
      }
      if (!delivered && options.mailtoBtn && window.location.protocol === "file:") {
        options.mailtoBtn.click();
      }
    };

    if (!canPost) {
      finalize(false, "Local file preview cannot run background email APIs — opened your email app.");
      return;
    }

    fetch(FORMSUBMIT_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify(options.payload)
    })
      .then(function (res) {
        return res.json().then(function (data) {
          return { ok: res.ok, data: data };
        });
      })
      .then(function (result) {
        const ok = Boolean(result.ok && (result.data.success === true || result.data.success === "true"));
        finalize(
          ok,
          ok ? "" : "Auto-send was blocked by the browser or network — click 'Send via Email App' below."
        );
      })
      .catch(function () {
        finalize(false, "Offline or network error — click 'Send via Email App' below.");
      });
  }

  /* ------------------------------------------------------------------------
     Connect Page: Inquiry Form Validation & FAQ Accordion
     ------------------------------------------------------------------------ */
  function initConnectPage() {
    const triggers = qsa("[data-accordion-trigger]");
    triggers.forEach(function (btn) {
      btn.addEventListener("click", function () {
        const panelId = btn.getAttribute("aria-controls");
        const panel = panelId ? document.getElementById(panelId) : null;
        const expanded = btn.getAttribute("aria-expanded") === "true";
        btn.setAttribute("aria-expanded", expanded ? "false" : "true");
        if (panel) panel.hidden = expanded;
      });
    });

    const form = qs("#connect-inquiry-form");
    const confirmation = qs("#inquiry-confirmation");
    if (!form || !confirmation) return;

    const urlParams = new URLSearchParams(window.location.search);
    const pTopic = urlParams.get("topic");
    const pMachine = urlParams.get("machine");
    const pItem = urlParams.get("item");
    const topicSelect = qs("#inq-topic", form);
    const msgBox = qs("#inq-msg", form);
    if (pTopic && topicSelect) {
      const hasTopic = qsa("option", topicSelect).some(function (o) { return o.value === pTopic; });
      if (hasTopic) topicSelect.value = pTopic;
    }
    if ((pMachine || pItem) && msgBox && !msgBox.value) {
      const inquiryLabel = pItem
        ? ("Tool / Spare Part Inquiry: " + pItem)
        : ("Machine Purchase Inquiry: " + pMachine);
      msgBox.value = inquiryLabel + " — Please share pricing, stock availability, and delivery terms.";
    }

    const resetBtn = qs("[data-inquiry-reset]");

    function validateField(el) {
      const errEl = qs('[data-error-for="' + el.id + '"]');
      let msg = "";
      const val = el.value.trim();

      if (el.hasAttribute("required") && !val) {
        msg = "This field is required.";
      } else if (el.type === "email" && val && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        msg = "Enter a valid email address.";
      } else if (el.type === "tel" && val && val.replace(/\D/g, "").length < 7) {
        msg = "Enter a valid contact phone number.";
      }

      el.setAttribute("aria-invalid", msg ? "true" : "false");
      if (errEl) errEl.textContent = msg;
      return !msg;
    }

    qsa("input, select, textarea", form).forEach(function (el) {
      el.addEventListener("blur", function () { validateField(el); });
      el.addEventListener("input", function () {
        if (el.getAttribute("aria-invalid") === "true") validateField(el);
      });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const fields = qsa("input, select, textarea", form);
      let firstInvalid = null;
      let allValid = true;

      fields.forEach(function (el) {
        if (!validateField(el)) {
          allValid = false;
          if (!firstInvalid) firstInvalid = el;
        }
      });

      if (!allValid) {
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const refId = "REQ-2026-" + Math.floor(1000 + Math.random() * 9000);
      const nameVal = (qs("#inq-name").value || "").trim();
      const orgVal = (qs("#inq-org") ? qs("#inq-org").value : "").trim() || "Individual / Not specified";
      const emailVal = (qs("#inq-email").value || "").trim();
      const phoneVal = (qs("#inq-phone").value || "").trim();
      const topicEl = qs("#inq-topic");
      const topicVal = topicEl ? topicEl.options[topicEl.selectedIndex].text : "";
      const zoneEl = qs("#inq-zone");
      const zoneVal = zoneEl ? (zoneEl.value || "").trim() : "";
      const messageVal = (qs("#inq-msg").value || "").trim();

      sendDispatchEmail({
        submitBtn: qs('button[type="submit"]', form),
        sendingLabel: "Sending Inquiry...",
        statusEl: qs("[data-inq-email-status]", confirmation),
        mailtoBtn: qs("[data-mailto-inquiry]", confirmation),
        subject: "New Dispatch Inquiry (" + refId + ") — " + topicVal,
        bodyLines: [
          "SE BOREHOLE — NEW DISPATCH INQUIRY",
          "Reference ID: " + refId,
          "Topic: " + topicVal,
          "Service Region: " + zoneVal,
          "Client Name: " + nameVal,
          "Organization: " + orgVal,
          "Email: " + emailVal,
          "Phone / WhatsApp: " + phoneVal,
          "",
          "Message:",
          messageVal
        ],
        payload: {
          _subject: "New Dispatch Inquiry (" + refId + ") — " + topicVal,
          _template: "table",
          _replyto: emailVal,
          _captcha: "false",
          Reference: refId,
          Topic: topicVal,
          Service_Region: zoneVal,
          Client_Name: nameVal,
          Organization: orgVal,
          Email: emailVal,
          Phone: phoneVal,
          Message: messageVal
        },
        onComplete: function () {
          const outRef = qs("[data-inq-ref]", confirmation);
          const outSummary = qs("[data-inq-summary]", confirmation);
          if (outRef) outRef.textContent = refId;
          if (outSummary) {
            outSummary.innerHTML =
              "<strong>" + escapeHtml(nameVal) + "</strong> — Your dispatch inquiry for <strong>" +
              escapeHtml(topicVal) + "</strong> (" + escapeHtml(zoneVal) + ") has been logged for <strong>" +
              escapeHtml(DISPATCH_EMAIL) + "</strong>.";
          }
          form.hidden = true;
          confirmation.hidden = false;
          confirmation.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
      });
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        form.reset();
        qsa("[aria-invalid]", form).forEach(function (el) { el.setAttribute("aria-invalid", "false"); });
        qsa(".field__error", form).forEach(function (err) { err.textContent = ""; });
        confirmation.hidden = true;
        form.hidden = false;
      });
    }
  }

  /* ------------------------------------------------------------------------
     Booking Page: URL Prefill, Live Summary, Dossier & .ics Export
     ------------------------------------------------------------------------ */
  function initBookingPage() {
    const form = qs("#booking-form");
    if (!form) return;

    const dossier = qs("#booking-dossier");
    const prefillBanner = qs("#prefill-banner");
    const prefillSummary = qs("[data-prefill-text]", prefillBanner);
    const dateInput = qs("#bk-date");
    const zoneSelect = qs("#bk-zone");

    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const dd = String(today.getDate()).padStart(2, "0");
    const todayStr = yyyy + "-" + mm + "-" + dd;
    if (dateInput) {
      dateInput.min = todayStr;
      if (!dateInput.value) {
        const nextDate = new Date(today.getTime() + 2 * 86400000);
        dateInput.value =
          nextDate.getFullYear() +
          "-" +
          String(nextDate.getMonth() + 1).padStart(2, "0") +
          "-" +
          String(nextDate.getDate()).padStart(2, "0");
      }
    }

    const zoneMobilization = {
      "zone-a": "24 hrs (Metro & Commercial Corridor)",
      "zone-b": "36–48 hrs (Northern Highland Ridge)",
      "zone-c": "24–48 hrs (Central Agricultural Basin)",
      "zone-d": "48 hrs (Coastal Sedimentary Plain)",
      "zone-e": "48–72 hrs (Industrial & Mining Belt)"
    };

    const serviceLabels = {
      "geophysical-survey": "Detecting of Underground Water",
      "turnkey-drilling": "Borehole Drilling",
      "pump-solar": "Pump Installation",
      "water-treatment": "Water, Iron & Salt Treatment / Pure Water Machine",
      "plumbing-tanks": "General Plumbing & Overhead Storage Tanks",
      "yield-rehab": "Yield Testing & Rehabilitation"
    };

    const params = new URLSearchParams(window.location.search);
    const paramNotes = [];

    const pService = params.get("service");
    if (pService) {
      const radio = qs('input[name="service"][value="' + pService + '"]', form);
      if (radio) {
        radio.checked = true;
        paramNotes.push("Service: " + (serviceLabels[pService] || pService));
      }
    }

    const pZone = params.get("zone");
    if (pZone && zoneSelect) {
      zoneSelect.value = pZone;
      paramNotes.push("Region: " + pZone);
    }

    const pSector = params.get("sector");
    const propertySelect = qs("#bk-property");
    if (pSector && propertySelect) {
      const hasProp = qsa("option", propertySelect).some(function (opt) { return opt.value === pSector; });
      if (hasProp) {
        propertySelect.value = pSector;
        paramNotes.push("Sector: " + propertySelect.options[propertySelect.selectedIndex].text);
      }
    }

    const pDemand = params.get("demand");
    const pCasing = params.get("casing");
    const pDepth = params.get("depth");
    const notesEl = qs("#bk-notes");
    if ((pDemand || pCasing || pDepth) && notesEl && !notesEl.value) {
      const specLines = [];
      if (pDemand) specLines.push("Daily Demand: " + Number(pDemand).toLocaleString() + " L/day");
      if (pCasing) specLines.push("Est. Casing: " + pCasing);
      if (pDepth) specLines.push("Target Depth: " + pDepth);
      notesEl.value = "Estimator Specs -> " + specLines.join(" | ");
      paramNotes.push(specLines.join(" • "));
    }

    if (paramNotes.length && prefillBanner && prefillSummary) {
      prefillBanner.hidden = false;
      prefillSummary.textContent = paramNotes.join(" | ");
    }

    const sumService = qs("[data-sum-service]");
    const sumProperty = qs("[data-sum-property]");
    const sumZone = qs("[data-sum-zone]");
    const sumMob = qs("[data-sum-mob]");
    const sumDate = qs("[data-sum-date]");
    const sumWindow = qs("[data-sum-window]");
    const sumAccess = qs("[data-sum-access]");

    function updateSummary() {
      const checkedService = qs('input[name="service"]:checked', form);
      const serviceVal = checkedService ? checkedService.value : "geophysical-survey";
      const propText = propertySelect ? propertySelect.options[propertySelect.selectedIndex].text : "Commercial";
      const zoneText = zoneSelect && zoneSelect.value ? zoneSelect.value.trim() : "Enter region";
      const dateVal = dateInput ? dateInput.value : "TBD";
      const winEl = qs("#bk-window");
      const winText = winEl ? winEl.options[winEl.selectedIndex].text : "Morning (08:00–11:00)";
      const gateOk = qs("#bk-gate") ? qs("#bk-gate").checked : false;
      const overheadOk = qs("#bk-overhead") ? qs("#bk-overhead").checked : false;

      if (sumService) sumService.textContent = serviceLabels[serviceVal] || serviceVal;
      if (sumProperty) sumProperty.textContent = propText;
      if (sumZone) sumZone.textContent = zoneText;
      if (sumMob) sumMob.textContent = "Confirmed on dispatch review";
      if (sumDate) sumDate.textContent = dateVal || "Select date";
      if (sumWindow) sumWindow.textContent = winText;
      if (sumAccess) {
        if (gateOk && overheadOk) sumAccess.textContent = "Rig Access Verified";
        else if (gateOk || overheadOk) sumAccess.textContent = "Partial Access — Field Check";
        else sumAccess.textContent = "Pending Site Check";
      }
    }

    qsa("input, select, textarea", form).forEach(function (el) {
      el.addEventListener("input", updateSummary);
      el.addEventListener("change", updateSummary);
    });
    updateSummary();

    function validateField(el) {
      if (el.type === "radio" || el.type === "checkbox") return true;
      const errEl = qs('[data-error-for="' + el.id + '"]');
      let msg = "";
      const val = el.value.trim();

      if (el.hasAttribute("required") && !val) {
        msg = "Required field.";
      } else if (el.id === "bk-date" && val && val < todayStr) {
        msg = "Please select today or a future date.";
      } else if (el.type === "email" && val && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        msg = "Enter a valid email address.";
      } else if (el.type === "tel" && val && val.replace(/\D/g, "").length < 7) {
        msg = "Enter a valid phone number.";
      }

      el.setAttribute("aria-invalid", msg ? "true" : "false");
      if (errEl) errEl.textContent = msg;
      return !msg;
    }

    qsa("input, select, textarea", form).forEach(function (el) {
      el.addEventListener("blur", function () { validateField(el); });
      el.addEventListener("input", function () {
        if (el.getAttribute("aria-invalid") === "true") validateField(el);
      });
    });

    let lastConfirmedBooking = null;

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const fields = qsa("input, select, textarea", form);
      let firstInvalid = null;
      let valid = true;

      fields.forEach(function (el) {
        if (!validateField(el)) {
          valid = false;
          if (!firstInvalid) firstInvalid = el;
        }
      });

      if (!valid) {
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const checkedService = qs('input[name="service"]:checked', form);
      const serviceVal = checkedService ? checkedService.value : "geophysical-survey";
      const refId = "SEB-2026-" + Math.floor(1000 + Math.random() * 9000);
      const nowStamp = new Date().toLocaleString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });

      const gateOk = qs("#bk-gate") ? qs("#bk-gate").checked : false;
      const overheadOk = qs("#bk-overhead") ? qs("#bk-overhead").checked : false;
      const booking = {
        refId: refId,
        timestamp: nowStamp,
        service: serviceLabels[serviceVal] || serviceVal,
        property: propertySelect ? propertySelect.options[propertySelect.selectedIndex].text : "",
        zone: zoneSelect && zoneSelect.value ? zoneSelect.value.trim() : "",
        mobilization: "Confirmed upon dispatch review",
        address: qs("#bk-address").value.trim(),
        date: qs("#bk-date").value,
        windowCode: qs("#bk-window").value,
        windowText: qs("#bk-window").options[qs("#bk-window").selectedIndex].text,
        name: qs("#bk-name").value.trim(),
        phone: qs("#bk-phone").value.trim(),
        email: qs("#bk-email").value.trim(),
        notes: (qs("#bk-notes").value || "").trim() || "Standard pre-drilling site review."
      };

      lastConfirmedBooking = booking;

      sendDispatchEmail({
        submitBtn: qs('button[type="submit"]', form),
        sendingLabel: "Sending Booking...",
        statusEl: dossier ? qs("[data-dos-email-status]", dossier) : null,
        mailtoBtn: dossier ? qs("[data-mailto-booking]", dossier) : null,
        subject: "New Survey / Drilling Booking (" + booking.refId + ") — " + booking.service,
        bodyLines: [
          "SE BOREHOLE — NEW BOOKING CONFIRMATION",
          "Reference ID: " + booking.refId,
          "Logged: " + booking.timestamp,
          "Service: " + booking.service,
          "Sector: " + booking.property,
          "Service Region: " + booking.zone,
          "Site Address / GPS: " + booking.address,
          "Preferred Date: " + booking.date,
          "Arrival Window: " + booking.windowText,
          "Gate Access >= 3.2m: " + (gateOk ? "Yes" : "No"),
          "Overhead Clearance >= 11m: " + (overheadOk ? "Yes" : "No"),
          "Client Name: " + booking.name,
          "Phone / WhatsApp: " + booking.phone,
          "Client Email: " + booking.email,
          "",
          "Notes:",
          booking.notes
        ],
        payload: {
          _subject: "New Survey / Drilling Booking (" + booking.refId + ") — " + booking.service,
          _template: "table",
          _replyto: booking.email,
          _captcha: "false",
          Reference: booking.refId,
          Service: booking.service,
          Sector: booking.property,
          Service_Region: booking.zone,
          Mobilization_Estimate: booking.mobilization,
          Site_Address: booking.address,
          Preferred_Date: booking.date,
          Arrival_Window: booking.windowText,
          Gate_Access_3_2m: gateOk ? "Yes" : "No",
          Overhead_Clearance_11m: overheadOk ? "Yes" : "No",
          Client_Name: booking.name,
          Phone: booking.phone,
          Client_Email: booking.email,
          Notes: booking.notes
        },
        onComplete: function () {
          if (dossier) {
            qs("[data-dos-ref]", dossier).textContent = booking.refId;
            qs("[data-dos-time]", dossier).textContent = "Logged: " + booking.timestamp;
            qs("[data-dos-service]", dossier).textContent = booking.service;
            qs("[data-dos-property]", dossier).textContent = booking.property;
            qs("[data-dos-zone]", dossier).textContent = booking.zone;
            qs("[data-dos-mob]", dossier).textContent = booking.mobilization;
            qs("[data-dos-address]", dossier).textContent = booking.address;
            qs("[data-dos-schedule]", dossier).textContent = booking.date + " (" + booking.windowText + ")";
            qs("[data-dos-client]", dossier).textContent = booking.name + " | " + booking.phone + " | " + booking.email;
            qs("[data-dos-notes]", dossier).textContent = booking.notes;

            form.hidden = true;
            dossier.hidden = false;
            dossier.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        }
      });
    });

    const icsBtn = qs("[data-download-ics]");
    if (icsBtn) {
      icsBtn.addEventListener("click", function () {
        if (!lastConfirmedBooking) return;
        const b = lastConfirmedBooking;
        const cleanDate = b.date.replace(/-/g, "");
        let startTime = "080000";
        let endTime = "110000";
        if (b.windowCode === "midday") {
          startTime = "113000";
          endTime = "143000";
        } else if (b.windowCode === "afternoon") {
          startTime = "150000";
          endTime = "173000";
        }

        const dtStamp = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
        const icsLines = [
          "BEGIN:VCALENDAR",
          "VERSION:2.0",
          "PRODID:-//SE Borehole Engineering//Dispatch Scheduler//EN",
          "CALSCALE:GREGORIAN",
          "BEGIN:VEVENT",
          "UID:" + b.refId + "@seborehole",
          "DTSTAMP:" + dtStamp,
          "DTSTART:" + cleanDate + "T" + startTime,
          "DTEND:" + cleanDate + "T" + endTime,
          "SUMMARY:SE Borehole Survey - " + b.service + " (" + b.refId + ")",
          "LOCATION:" + b.address.replace(/,/g, "\\,"),
          "DESCRIPTION:Reference: " + b.refId + "\\nClient: " + b.name + "\\nRegion: " + b.zone + "\\nTel: 0246992626 / 0556739208\\nEmail: seboreholehaulageservices@gmail.com\\nLocation: Accra-Taifa Market-Pentecost, Opposite Acasa Plus Ventures",
          "STATUS:CONFIRMED",
          "END:VEVENT",
          "END:VCALENDAR"
        ].join("\r\n");

        const blob = new Blob([icsLines], { type: "text/calendar;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = b.refId + "-site-survey.ics";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      });
    }

    const printBtn = qs("[data-print-dossier]");
    if (printBtn) {
      printBtn.addEventListener("click", function () {
        window.print();
      });
    }

    const editBtn = qs("[data-booking-reset]");
    if (editBtn && dossier) {
      editBtn.addEventListener("click", function () {
        dossier.hidden = true;
        form.hidden = false;
        form.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    initMobileNav();
    initScrollReveal();
    initAquiferVisualizer();
    initServiceEstimator();
    initProjectsFilterAndModal();
    initCoverageExplorer();
    initMediaHub();
    initConnectPage();
    initBookingPage();
  });
})();
