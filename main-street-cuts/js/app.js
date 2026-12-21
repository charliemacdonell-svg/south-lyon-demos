(function () {
  const header = document.querySelector(".site-header");
  const navToggle = document.querySelector(".nav-toggle");
  const mobileNav = document.getElementById("mobile-nav");
  const tabs = Array.from(document.querySelectorAll(".tab"));
  const panels = Array.from(document.querySelectorAll(".service-panel"));
  const modal = document.getElementById("booking-modal");
  const form = document.getElementById("booking-form");
  const formWrap = document.getElementById("booking-form-wrap");
  const confirmWrap = document.getElementById("booking-confirm");
  const confirmCopy = document.getElementById("confirm-copy");
  const errorEl = document.getElementById("booking-error");
  const dateInput = document.getElementById("booking-date");
  const stylistSelect = document.getElementById("booking-stylist");
  const lightbox = document.getElementById("lightbox");
  const lightboxImage = document.getElementById("lightbox-image");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const heroHours = document.getElementById("hero-hours");
  const openStatus = document.getElementById("open-status");

  const hoursByDay = {
    0: { label: "Sunday", text: "10:00 AM – 3:00 PM", open: 10, close: 15 },
    1: { label: "Monday", text: "Closed", open: null, close: null },
    2: { label: "Tuesday", text: "9:00 AM – 7:00 PM", open: 9, close: 19 },
    3: { label: "Wednesday", text: "9:00 AM – 7:00 PM", open: 9, close: 19 },
    4: { label: "Thursday", text: "9:00 AM – 7:00 PM", open: 9, close: 19 },
    5: { label: "Friday", text: "9:00 AM – 7:00 PM", open: 9, close: 19 },
    6: { label: "Saturday", text: "8:00 AM – 5:00 PM", open: 8, close: 17 },
  };

  let lastFocus = null;

  function setHeaderState() {
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }

  function closeMobileNav() {
    mobileNav.hidden = true;
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Open menu");
  }

  function openMobileNav() {
    mobileNav.hidden = false;
    navToggle.setAttribute("aria-expanded", "true");
    navToggle.setAttribute("aria-label", "Close menu");
  }

  function activateTab(name) {
    tabs.forEach(function (tab) {
      const selected = tab.dataset.tab === name;
      tab.classList.toggle("is-active", selected);
      tab.setAttribute("aria-selected", selected ? "true" : "false");
      tab.tabIndex = selected ? 0 : -1;
    });
    panels.forEach(function (panel) {
      const selected = panel.dataset.panel === name;
      panel.classList.toggle("is-active", selected);
      panel.hidden = !selected;
    });
  }

  function detroitNow() {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Detroit",
      weekday: "short",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts(new Date());
    const map = {};
    parts.forEach(function (part) {
      map[part.type] = part.value;
    });
    const weekday = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[map.weekday];
    return {
      day: weekday,
      hour: Number(map.hour) + Number(map.minute) / 60,
      iso: map.year + "-" + map.month + "-" + map.day,
    };
  }

  function todayISO() {
    return detroitNow().iso;
  }

  function updateHours() {
    const now = detroitNow();
    const today = hoursByDay[now.day];
    heroHours.textContent = "Today · " + today.label + " " + today.text;

    document.querySelectorAll(".hours-table tr").forEach(function (row) {
      row.classList.toggle("is-today", Number(row.dataset.day) === now.day);
    });

    if (today.open === null) {
      openStatus.textContent = "Closed today. Walk-ins resume Tuesday at 9:00 AM.";
      return;
    }

    const hour = now.hour;
    if (hour >= today.open && hour < today.close) {
      openStatus.textContent = "Open now. Walk-ins are welcome, based on chair availability.";
    } else if (hour < today.open) {
      openStatus.textContent = "Opens today at " + today.text.split(" – ")[0] + ". Walk-ins welcome after that.";
    } else {
      openStatus.textContent = "Closed for the day. Walk-ins welcome during the next open hours.";
    }
  }

  function getFocusable(container) {
    return Array.from(
      container.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')
    ).filter(function (el) {
      return !el.hasAttribute("disabled") && el.offsetParent !== null;
    });
  }

  function openBooking(stylist) {
    lastFocus = document.activeElement;
    closeMobileNav();
    form.reset();
    errorEl.hidden = true;
    formWrap.hidden = false;
    confirmWrap.hidden = true;
    dateInput.min = todayISO();
    if (stylist) {
      stylistSelect.value = stylist;
    }
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    const first = document.getElementById("booking-service");
    first.focus();
  }

  function closeBooking() {
    modal.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus && typeof lastFocus.focus === "function") {
      lastFocus.focus();
    }
  }

  function openLightbox(src, caption, alt) {
    lastFocus = document.activeElement;
    lightboxImage.src = src;
    lightboxImage.alt = alt || caption || "Gallery image";
    lightboxCaption.textContent = caption || "";
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    lightbox.querySelector(".lightbox-close").focus();
  }

  function closeLightbox() {
    lightbox.hidden = true;
    lightboxImage.removeAttribute("src");
    document.body.style.overflow = "";
    if (lastFocus && typeof lastFocus.focus === "function") {
      lastFocus.focus();
    }
  }

  function digits(value) {
    return value.replace(/\D/g, "");
  }

  function validateForm() {
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const phone = String(data.get("phone") || "").trim();
    const service = String(data.get("service") || "");
    const stylist = String(data.get("stylist") || "");
    const date = String(data.get("date") || "");
    const windowName = String(data.get("window") || "");

    if (!service || !stylist || !date || !windowName || !name || !phone) {
      return "Please complete every field before sending the request.";
    }
    if (name.length < 2) {
      return "Please enter your name.";
    }
    if (digits(phone).length < 10) {
      return "Please enter a phone number with at least 10 digits.";
    }
    if (date < todayISO()) {
      return "Please choose today or a later date.";
    }

    const chosen = new Date(date + "T12:00:00");
    if (chosen.getDay() === 1) {
      return "The shop is closed on Mondays. Please choose another day.";
    }
    if (chosen.getDay() === 0 && windowName === "Evening") {
      return "Sunday hours end at 3:00 PM. Please choose Morning or Afternoon.";
    }
    if (chosen.getDay() === 6 && windowName === "Evening") {
      return "Saturday hours end at 5:00 PM. Please choose Morning or Afternoon.";
    }

    return "";
  }

  function formatDate(iso) {
    const date = new Date(iso + "T12:00:00");
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    });
  }

  navToggle.addEventListener("click", function () {
    if (mobileNav.hidden) {
      openMobileNav();
    } else {
      closeMobileNav();
    }
  });

  mobileNav.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", closeMobileNav);
  });

  tabs.forEach(function (tab, index) {
    tab.addEventListener("click", function () {
      activateTab(tab.dataset.tab);
    });
    tab.addEventListener("keydown", function (event) {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") {
        return;
      }
      event.preventDefault();
      const next = event.key === "ArrowRight" ? (index + 1) % tabs.length : (index - 1 + tabs.length) % tabs.length;
      tabs[next].focus();
      activateTab(tabs[next].dataset.tab);
    });
  });

  document.querySelectorAll("[data-open-booking]").forEach(function (button) {
    button.addEventListener("click", function () {
      openBooking(button.dataset.stylist || "");
    });
  });

  document.querySelectorAll("[data-close-booking]").forEach(function (button) {
    button.addEventListener("click", closeBooking);
  });

  modal.addEventListener("click", function (event) {
    if (event.target === modal) {
      closeBooking();
    }
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    const message = validateForm();
    if (message) {
      errorEl.hidden = false;
      errorEl.textContent = message;
      return;
    }

    const data = new FormData(form);
    const name = String(data.get("name")).trim();
    confirmCopy.textContent =
      "Thanks, " +
      name +
      ". We have your request for " +
      data.get("service") +
      " with " +
      data.get("stylist") +
      " on " +
      formatDate(String(data.get("date"))) +
      ", " +
      String(data.get("window")).toLowerCase() +
      ". The shop will call " +
      data.get("phone") +
      " to confirm.";
    formWrap.hidden = true;
    confirmWrap.hidden = false;
    document.getElementById("confirm-title").focus?.();
    confirmWrap.querySelector("button").focus();
  });

  document.querySelectorAll(".gallery-item").forEach(function (item) {
    item.addEventListener("click", function () {
      const img = item.querySelector("img");
      openLightbox(item.dataset.full, item.dataset.caption, img ? img.alt : "");
    });
  });

  lightbox.querySelector(".lightbox-close").addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", function (event) {
    if (event.target === lightbox) {
      closeLightbox();
    }
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      if (!lightbox.hidden) {
        closeLightbox();
      } else if (!modal.hidden) {
        closeBooking();
      } else if (!mobileNav.hidden) {
        closeMobileNav();
      }
    }

    if (event.key === "Tab" && !modal.hidden) {
      const focusable = getFocusable(modal);
      if (!focusable.length) {
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  window.addEventListener("scroll", setHeaderState, { passive: true });
  setHeaderState();
  updateHours();
  dateInput.min = todayISO();
})();
