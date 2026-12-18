/* ==========================================================================
   Travelia interactions
   ========================================================================== */

(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const desktopQuery = window.matchMedia("(min-width: 961px)");

  const header = document.querySelector("[data-header]");
  const navToggle = document.querySelector("[data-nav-toggle]");
  const nav = document.querySelector("[data-nav]");
  const navLabel = document.querySelector("[data-nav-label]");

  const setNavState = (isOpen) => {
    if (!navToggle || !nav) return;

    navToggle.setAttribute("aria-expanded", String(isOpen));
    document.body.classList.toggle("nav-open", isOpen);

    if (navLabel) {
      navLabel.textContent = isOpen ? "Close menu" : "Open menu";
    }
  };

  const closeNav = () => setNavState(false);

  if (navToggle && nav) {
    navToggle.addEventListener("click", () => {
      setNavState(navToggle.getAttribute("aria-expanded") !== "true");
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeNav);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeNav();
    });

    document.addEventListener("click", (event) => {
      if (!document.body.classList.contains("nav-open")) return;
      if (header && header.contains(event.target)) return;
      closeNav();
    });

    desktopQuery.addEventListener("change", (event) => {
      if (event.matches) closeNav();
    });
  }

  if (header) {
    const updateHeader = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };

    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });
  }

  /* Same-page navigation -------------------------------------------------- */

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const hash = link.getAttribute("href");

      if (!hash || hash === "#") return;

      const target = document.querySelector(hash);
      if (!target) return;

      event.preventDefault();
      closeNav();

      target.scrollIntoView({
        behavior: prefersReducedMotion.matches ? "auto" : "smooth",
        block: "start",
      });

      target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });

      if (window.history && window.history.replaceState) {
        try {
          window.history.replaceState(null, "", hash);
        } catch (error) {
          /* Some browsers restrict history updates on file:// URLs. */
        }
      }
    });
  });

  /* Destination filtering ------------------------------------------------- */

  const finder = document.querySelector("[data-trip-finder]");
  const destinationCards = Array.from(
    document.querySelectorAll(".destination-card[data-destination]")
  );
  const filterStatus = document.querySelector("[data-filter-status]");
  const filterText = document.querySelector("[data-filter-text]");
  const clearFilterButton = document.querySelector("[data-clear-filter]");
  const destinationsSection = document.querySelector("#destinations");

  const applyDestinationFilter = (destination, shouldScroll = false) => {
    if (!destinationCards.length) return;

    const showAll = !destination || destination === "any";
    const matchingCard = destinationCards.find(
      (card) => card.dataset.destination === destination
    );

    destinationCards.forEach((card) => {
      card.hidden = !showAll && card.dataset.destination !== destination;
    });

    if (filterStatus) {
      filterStatus.hidden = showAll;

      if (!showAll) {
        filterStatus.setAttribute("tabindex", "-1");
      }
    }

    if (filterText && !showAll && matchingCard) {
      const destinationName = matchingCard.querySelector("h3")?.textContent || destination;
      filterText.textContent = `Showing journeys to ${destinationName}.`;
    }

    if (shouldScroll && destinationsSection) {
      destinationsSection.scrollIntoView({
        behavior: prefersReducedMotion.matches ? "auto" : "smooth",
        block: "start",
      });
    }

    if (!showAll && filterStatus) {
      filterStatus.focus({ preventScroll: true });
    }
  };

  if (finder) {
    finder.addEventListener("submit", (event) => {
      event.preventDefault();
      const select = finder.querySelector("select");
      applyDestinationFilter(select ? select.value : "any", true);
    });
  }

  if (clearFilterButton) {
    clearFilterButton.addEventListener("click", () => {
      applyDestinationFilter("any");

      if (finder) {
        const select = finder.querySelector("select");
        if (select) select.value = "any";
      }
    });
  }

  /* Journey details dialog ------------------------------------------------ */

  const journeyData = {
    switzerland: {
      type: "Destination",
      title: "Switzerland",
      image: "images/switzerland.jpg",
      imageAlt:
        "Snow-capped Swiss Alps rising above green meadows and a still mountain lake",
      description:
        "Seven days between lakes, villages and high mountain railways. This is a trip for slow breakfasts, long walks and the kind of train journey where you keep forgetting to read your book.",
      duration: "7 days",
      best: "June to September",
      style: "Small group or private",
      price: "From $1,890 per person",
      subject: "Plan a trip to Switzerland",
      highlights: [
        "Two nights in a car-free alpine village",
        "A first-class ride on the Glacier Express",
        "Lake swims and meadow walks with a local guide",
        "A free afternoon in Lucerne",
      ],
    },
    bali: {
      type: "Destination",
      title: "Bali",
      image: "images/bali.jpg",
      imageAlt:
        "A Balinese water temple reflected in a calm lake with misty mountains behind",
      description:
        "Nine days of rice terraces, temple mornings and a quiet stretch of coast to come back to. We balance the places everyone should see with the smaller, slower corners that make Bali feel like more than a postcard.",
      duration: "9 days",
      best: "April to October",
      style: "Private journey",
      price: "From $1,640 per person",
      subject: "Plan a trip to Bali",
      highlights: [
        "Sunrise at a water temple before the crowds arrive",
        "A private cooking afternoon in a family home",
        "Two nights in the quieter north of the island",
        "A coastal stay with time built in for doing nothing",
      ],
    },
    paris: {
      type: "Destination",
      title: "Paris",
      image: "images/paris.jpg",
      imageAlt: "The Eiffel Tower rising above the River Seine at sunset in Paris",
      description:
        "Five days of neighborhood bakeries, long museum afternoons and an evening walk along the Seine. We plan around your appetite for art, food and wandering rather than sending you to every famous door.",
      duration: "5 days",
      best: "April to June, September to October",
      style: "Private journey",
      price: "From $1,280 per person",
      subject: "Plan a trip to Paris",
      highlights: [
        "A bakery and market walk in the Marais",
        "Skip-the-line access to one major museum",
        "A candlelit dinner away from the tourist trail",
        "A flexible day for your own discoveries",
      ],
    },
    maldives: {
      type: "Destination",
      title: "Maldives",
      image: "images/maldives.jpg",
      imageAlt:
        "Aerial view of overwater villas in a bright turquoise lagoon in the Maldives",
      description:
        "Seven barefoot days in warm water, with a private villa and nowhere else to be. We help you choose the right island for your pace, whether that means a house reef, a spa and long lunches or a little more life beyond the resort.",
      duration: "7 days",
      best: "November to April",
      style: "Private journey",
      price: "From $2,760 per person",
      subject: "Plan a trip to the Maldives",
      highlights: [
        "A seaplane transfer with views over the atolls",
        "Seven nights in an overwater villa",
        "A private sandbank picnic",
        "Two guided snorkel trips on the house reef",
      ],
    },
    turkey: {
      type: "Destination",
      title: "Turkey",
      image: "images/turkey.jpg",
      imageAlt:
        "Galata Tower and the rooftops of Istanbul with birds crossing a golden evening sky",
      description:
        "Eight days between Istanbul's layered history and the strange, beautiful landscape of Cappadocia. Long lunches, ferry rides and a balloon flight at dawn are all part of the plan, with enough space to follow your curiosity.",
      duration: "8 days",
      best: "April to June, September to November",
      style: "Small group",
      price: "From $1,520 per person",
      subject: "Plan a trip to Turkey",
      highlights: [
        "A guided morning through Istanbul's old city",
        "A Bosphorus ferry ride at golden hour",
        "Two nights in a cave hotel in Cappadocia",
        "A sunrise hot-air balloon flight",
      ],
    },
    italy: {
      type: "Destination",
      title: "Italy",
      image: "images/italy.jpg",
      imageAlt: "The colorful cliffside village of Manarola on the Italian Riviera",
      description:
        "Ten days of coastal villages, hilltop dinners and just enough time to get gloriously lost. We travel by train where it makes sense, stay in places with a little character and keep the itinerary light enough for a long lunch.",
      duration: "10 days",
      best: "May to June, September",
      style: "Small group or private",
      price: "From $1,960 per person",
      subject: "Plan a trip to Italy",
      highlights: [
        "Three nights on the Italian Riviera",
        "A private wine tasting in Tuscany",
        "A cooking class with a local nonna",
        "Slow train journeys between regions",
      ],
    },
    alpine: {
      type: "Signature journey",
      title: "The Alpine Slow Lane",
      image: "images/switzerland.jpg",
      imageAlt: "Snow-capped Swiss mountains above a green valley",
      description:
        "Eight days of lake boats, mountain railways and long lunches in villages where the postcard view is simply the window. A small-group journey through Switzerland and northern Italy with a pace that leaves room to breathe.",
      duration: "8 days",
      best: "June to September",
      style: "Small group, max 12",
      price: "From $2,480 per person",
      subject: "The Alpine Slow Lane package",
      highlights: [
        "Seven nights in handpicked alpine stays",
        "Glacier Express and lake steamer tickets",
        "Two guided walks with a local naturalist",
        "Most meals, transfers and rail travel included",
      ],
    },
    aegean: {
      type: "Signature journey",
      title: "Aegean in No Hurry",
      image: "images/greece.jpg",
      imageAlt:
        "Whitewashed steps leading down to the blue Aegean Sea in Santorini, Greece",
      description:
        "Six unhurried days between two islands, with a private boat afternoon and enough free time to find your own favorite taverna. Designed for travelers who would rather know one place well than tick off five.",
      duration: "6 days",
      best: "May to October",
      style: "Private journey",
      price: "From $1,760 per person",
      subject: "The Aegean in No Hurry package",
      highlights: [
        "Two island stays with private transfers",
        "A half-day boat trip with a local skipper",
        "A sunset dinner reserved in advance",
        "One completely free day on each island",
      ],
    },
    iceland: {
      type: "Signature journey",
      title: "Fire, Ice & Quiet",
      image: "images/iceland.jpg",
      imageAlt: "Vestrahorn mountain reflected on a black sand beach in Iceland",
      description:
        "Seven days along Iceland's south coast, with glacier walks, hot springs and evenings spent waiting for the sky to put on a show. Small groups, local guides and a route that leaves space for the weather to change the plan.",
      duration: "7 days",
      best: "September to March",
      style: "Small group, max 10",
      price: "From $2,950 per person",
      subject: "The Fire, Ice & Quiet package",
      highlights: [
        "A guided glacier hike with all equipment",
        "Two nights in a quiet countryside hotel",
        "Hot spring soak and a local food dinner",
        "Flexible evenings for northern lights",
      ],
    },
  };

  const dialog = document.querySelector("#trip-dialog");
  const dialogImage = document.querySelector("#trip-dialog-image");
  const dialogType = document.querySelector("#trip-dialog-type");
  const dialogTitle = document.querySelector("#trip-dialog-title");
  const dialogDescription = document.querySelector("#trip-dialog-description");
  const dialogDuration = document.querySelector("#trip-dialog-duration");
  const dialogBest = document.querySelector("#trip-dialog-best");
  const dialogStyle = document.querySelector("#trip-dialog-style");
  const dialogHighlights = document.querySelector("#trip-dialog-highlights");
  const dialogPrice = document.querySelector("#trip-dialog-price");
  const dialogPlan = document.querySelector("#trip-dialog-plan");
  const dialogClose = document.querySelector("[data-dialog-close]");
  const dialogPanel = dialog?.querySelector(".dialog-panel");

  const fallbackToContact = (subject) => {
    window.location.href = `contact.html?subject=${encodeURIComponent(subject)}`;
  };

  const openJourney = (journey) => {
    if (!journey) return;

    if (!dialog || typeof dialog.showModal !== "function") {
      fallbackToContact(journey.subject);
      return;
    }

    if (dialogImage) {
      dialogImage.src = journey.image;
      dialogImage.alt = journey.imageAlt;
    }

    if (dialogType) dialogType.textContent = journey.type;
    if (dialogTitle) dialogTitle.textContent = journey.title;
    if (dialogDescription) dialogDescription.textContent = journey.description;
    if (dialogDuration) dialogDuration.textContent = journey.duration;
    if (dialogBest) dialogBest.textContent = journey.best;
    if (dialogStyle) dialogStyle.textContent = journey.style;
    if (dialogPrice) dialogPrice.textContent = journey.price;

    if (dialogHighlights) {
      dialogHighlights.replaceChildren(
        ...journey.highlights.map((highlight) => {
          const item = document.createElement("li");
          item.textContent = highlight;
          return item;
        })
      );
    }

    if (dialogPlan) {
      dialogPlan.href = `contact.html?subject=${encodeURIComponent(journey.subject)}`;
    }

    if (dialogPanel) dialogPanel.scrollTop = 0;

    document.body.classList.add("dialog-open");
    dialog.showModal();
  };

  destinationCards.forEach((card) => {
    card.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (typeof event.button === "number" && event.button !== 0) return;

      const journey = journeyData[card.dataset.destination];
      if (!journey) return;

      event.preventDefault();
      openJourney(journey);
    });
  });

  document.querySelectorAll("[data-package]").forEach((button) => {
    button.addEventListener("click", () => {
      openJourney(journeyData[button.dataset.package]);
    });
  });

  if (dialog) {
    if (dialogClose) {
      dialogClose.addEventListener("click", () => dialog.close());
    }

    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });

    dialog.addEventListener("close", () => {
      document.body.classList.remove("dialog-open");
    });
  }

  /* Circular image preview ------------------------------------------------ */

  const imagePreview = (() => {
    const preview = document.createElement("dialog");

    if (typeof preview.showModal !== "function") return null;

    preview.className = "image-preview-dialog";
    preview.id = "image-preview";
    preview.setAttribute("aria-label", "Image preview");

    const backdrop = document.createElement("div");
    backdrop.className = "image-preview-backdrop";
    backdrop.setAttribute("aria-hidden", "true");

    const closeButton = document.createElement("button");
    closeButton.className = "image-preview-close";
    closeButton.type = "button";
    closeButton.setAttribute("aria-label", "Close image preview");
    closeButton.innerHTML =
      '<svg class="icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';

    const figure = document.createElement("figure");
    figure.className = "image-preview-figure";

    const image = document.createElement("img");
    image.className = "image-preview-image";
    image.alt = "";
    image.decoding = "async";

    figure.append(image);
    preview.append(backdrop, closeButton, figure);
    document.body.append(preview);

    return { preview, backdrop, closeButton, image };
  })();

  if (imagePreview) {
    const { preview, backdrop, closeButton, image } = imagePreview;
    const PREVIEW_CLOSE_MS = 240;
    let closeTimer = 0;

    const finishClose = () => {
      window.clearTimeout(closeTimer);
      closeTimer = 0;
      preview.classList.remove("is-open", "is-closing");
      document.body.classList.remove("image-preview-open");
      if (preview.open) preview.close();
      image.removeAttribute("src");
      image.alt = "";
    };

    const closePreview = () => {
      if (!preview.open || preview.classList.contains("is-closing")) return;

      preview.classList.remove("is-open");
      preview.classList.add("is-closing");

      window.clearTimeout(closeTimer);
      closeTimer = window.setTimeout(
        finishClose,
        prefersReducedMotion.matches ? 0 : PREVIEW_CLOSE_MS
      );
    };

    const openPreview = (sourceImage) => {
      const src = sourceImage.currentSrc || sourceImage.src;
      if (!src) return;

      window.clearTimeout(closeTimer);
      closeTimer = 0;

      const alt = sourceImage.alt || "";
      image.src = src;
      image.alt = alt;
      preview.setAttribute(
        "aria-label",
        alt ? `Image preview: ${alt}` : "Image preview"
      );

      preview.classList.remove("is-open", "is-closing");
      if (!preview.open) preview.showModal();
      /* Restart the entrance animation when switching images quickly. */
      void preview.offsetWidth;
      preview.classList.add("is-open");
      document.body.classList.add("image-preview-open");
      closeButton.focus({ preventScroll: true });
    };

    /* Capture phase lets card images open the preview without following the
       parent link or opening the journey dialog underneath. */
    document.addEventListener(
      "click",
      (event) => {
        if (!(event.target instanceof Element)) return;
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        if (document.body.classList.contains("nav-open")) return;

        const targetImage = event.target.closest("img");
        if (targetImage) {
          if (targetImage.closest(".image-preview-dialog")) return;

          if (targetImage.complete && targetImage.naturalWidth === 0) return;

          event.preventDefault();
          event.stopPropagation();
          openPreview(targetImage);
          return;
        }

        /* Hero photos sit behind layout layers, so clicking their visible
           background area opens the same circular preview. */
        const hero = event.target.closest(".hero, .contact-hero");
        if (!hero) return;

        const isHeroBackdrop =
          event.target === hero ||
          event.target.classList.contains("hero-shade") ||
          event.target.classList.contains("contact-hero-shade") ||
          event.target.classList.contains("hero-inner") ||
          event.target.classList.contains("contact-hero-inner");

        if (!isHeroBackdrop) return;

        const heroImage = hero.querySelector("img");
        if (!heroImage) return;

        event.preventDefault();
        event.stopPropagation();
        openPreview(heroImage);
      },
      true
    );

    preview.addEventListener("click", (event) => {
      if (event.target === preview || event.target === backdrop) {
        closePreview();
      }
    });

    closeButton.addEventListener("click", closePreview);

    preview.addEventListener("cancel", (event) => {
      event.preventDefault();
      closePreview();
    });

    preview.addEventListener("close", () => {
      window.clearTimeout(closeTimer);
      closeTimer = 0;
      preview.classList.remove("is-open", "is-closing");
      document.body.classList.remove("image-preview-open");
      image.removeAttribute("src");
      image.alt = "";
    });

    document.querySelectorAll("img").forEach((img) => {
      if (!img.closest(".image-preview-dialog")) {
        img.classList.add("is-previewable");
      }
    });

    window.addEventListener("pagehide", () => {
      window.clearTimeout(closeTimer);
    });
  }

  /* Contact form ---------------------------------------------------------- */

  const form = document.querySelector("#contact-form");

  if (form) {
    const fields = Array.from(form.querySelectorAll("input, textarea"));
    const formStatus = document.querySelector("#form-status");
    const nameField = form.querySelector('[name="name"]');
    const subjectField = form.querySelector('[name="subject"]');
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    const getErrorMessage = (field) => {
      const value = field.value.trim();

      if (field.name === "name") {
        if (!value) return "Please tell us your name.";
        if (value.length < 2) return "Your name needs at least two characters.";
      }

      if (field.name === "email") {
        if (!value) return "Please enter your email address.";
        if (!emailPattern.test(value)) return "Please enter a valid email address.";
      }

      if (field.name === "subject") {
        if (!value) return "Please add a subject.";
        if (value.length < 3) return "Please use at least three characters for the subject.";
      }

      if (field.name === "message") {
        if (!value) return "Please write a short message.";
        if (value.length < 20) return "Please add a little more detail (at least 20 characters).";
      }

      return "";
    };

    const setFieldState = (field, message) => {
      const error = document.querySelector(`#${field.id}-error`);

      if (message) {
        field.setAttribute("aria-invalid", "true");
        if (error) error.textContent = message;
        return false;
      }

      field.removeAttribute("aria-invalid");
      if (error) error.textContent = "";
      return true;
    };

    const validateField = (field) => setFieldState(field, getErrorMessage(field));

    fields.forEach((field) => {
      field.addEventListener("blur", () => validateField(field));

      field.addEventListener("input", () => {
        if (field.getAttribute("aria-invalid") === "true") {
          validateField(field);
        }

        if (formStatus) {
          formStatus.className = "form-status";
          formStatus.textContent = "";
        }
      });
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      let firstInvalidField = null;

      fields.forEach((field) => {
        const isValid = validateField(field);
        if (!isValid && !firstInvalidField) firstInvalidField = field;
      });

      if (firstInvalidField) {
        if (formStatus) {
          formStatus.className = "form-status is-error";
          formStatus.textContent = "Please check the highlighted fields and try again.";
        }
        firstInvalidField.focus();
        return;
      }

      const firstName = nameField ? nameField.value.trim() : "there";

      form.reset();
      fields.forEach((field) => setFieldState(field, ""));

      if (formStatus) {
        formStatus.className = "form-status is-success";
        formStatus.textContent = `Thanks, ${firstName}. Your message has been received. A travel designer will reply within one working day.`;
        formStatus.scrollIntoView({
          behavior: prefersReducedMotion.matches ? "auto" : "smooth",
          block: "nearest",
        });
      }
    });

    const subjectFromUrl = new URLSearchParams(window.location.search).get("subject");

    if (subjectFromUrl && subjectField) {
      subjectField.value = subjectFromUrl;
    }
  }

  /* Footer year ----------------------------------------------------------- */

  document.querySelectorAll("[data-year]").forEach((element) => {
    element.textContent = new Date().getFullYear();
  });
})();
