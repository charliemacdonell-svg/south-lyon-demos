(function () {
  const navToggle = document.querySelector(".nav-toggle");
  const siteNav = document.querySelector("#site-nav");
  const estimateForm = document.querySelector("#estimate-form");
  const formSuccess = document.querySelector("#form-success");
  const formError = document.querySelector("#form-error");
  const submitBtn = document.querySelector("#submit-btn");
  const resetFormBtn = document.querySelector("#reset-form");
  const citySelect = document.querySelector("#city");
  const serviceSelect = document.querySelector("#service");

  const cities = {
    "south-lyon": {
      name: "South Lyon",
      kicker: "Home base",
      copy: "Our shop sits on Pontiac Trail, so South Lyon calls are usually first on the board. We cover downtown, Salem Township edges, and the newer neighborhoods toward Ten Mile.",
      arrival: "Same day, often within 2 hours",
      calls: "Furnace repair, AC replacement, tune-ups",
      roads: "Pontiac Trail, 10 Mile, Dixboro",
      photo: "/south-lyon-demos/huron-valley-hvac/assets/images/home-south-lyon.jpg",
      alt: "Suburban home in the South Lyon service area",
    },
    brighton: {
      name: "Brighton",
      kicker: "Livingston County",
      copy: "Brighton homeowners call us for lake-house humidity, aging furnaces near downtown, and AC replacements in the neighborhoods off Grand River and Lee Road.",
      arrival: "Same day for most repair calls",
      calls: "AC replacement, humidity control, furnace service",
      roads: "Grand River, Lee Road, Brighton Road",
      photo: "/south-lyon-demos/huron-valley-hvac/assets/images/home-brighton.jpg",
      alt: "Two-story home typical of Brighton neighborhoods",
    },
    novi: {
      name: "Novi",
      kicker: "Oakland County",
      copy: "From newer subdivisions near Twelve Oaks to established streets off Novi Road, we handle high-efficiency replacements, smart thermostats, and commercial rooftop units.",
      arrival: "Same day or next morning",
      calls: "High-efficiency installs, commercial HVAC, IAQ",
      roads: "Novi Road, Grand River, 12 Mile",
      photo: "/south-lyon-demos/huron-valley-hvac/assets/images/home-northville.jpg",
      alt: "Brick home representative of Novi and Northville neighborhoods",
    },
    northville: {
      name: "Northville",
      kicker: "Historic downtown & townships",
      copy: "Northville homes often mix older ductwork with newer additions. We diagnose uneven rooms, quiet noisy equipment, and keep both downtown and township houses comfortable.",
      arrival: "Same day for no-heat and no-cool calls",
      calls: "Duct repairs, furnace replacement, air quality",
      roads: "Center Street, 7 Mile, Beck Road",
      photo: "/south-lyon-demos/huron-valley-hvac/assets/images/home-northville.jpg",
      alt: "Brick suburban home in the Northville service area",
    },
    milford: {
      name: "Milford",
      kicker: "Village & township",
      copy: "Milford calls often come from village homes and township properties that need reliable heat through long winter nights. We stock common furnace parts for those runs.",
      arrival: "Same day when trucks are northbound",
      calls: "Furnace repair, tune-ups, emergency heat",
      roads: "Main Street, Milford Road, GM Road",
      photo: "/south-lyon-demos/huron-valley-hvac/assets/images/home-brighton.jpg",
      alt: "Suburban home typical of the Milford service area",
    },
    wixom: {
      name: "Wixom",
      kicker: "Homes & light commercial",
      copy: "Wixom mixes family neighborhoods with shops and light industrial buildings. We service both household systems and rooftop units without a long wait for a specialist.",
      arrival: "Same day for residential and many commercial calls",
      calls: "Commercial HVAC, AC service, maintenance plans",
      roads: "Wixom Road, Pontiac Trail, Beck Road",
      photo: "/south-lyon-demos/huron-valley-hvac/assets/images/commercial-hvac.jpg",
      alt: "Commercial interior served by Wixom HVAC maintenance",
    },
  };

  function closeNav() {
    if (!navToggle || !siteNav) return;
    siteNav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Open menu");
  }

  if (navToggle && siteNav) {
    navToggle.addEventListener("click", function () {
      const open = siteNav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });

    siteNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeNav);
    });
  }

  function setCity(cityId) {
    const city = cities[cityId];
    if (!city) return;

    document.querySelectorAll(".city-chip, .map-pin").forEach(function (el) {
      const active = el.getAttribute("data-city") === cityId;
      el.classList.toggle("is-active", active);
      if (el.classList.contains("city-chip")) {
        el.setAttribute("aria-selected", String(active));
      }
    });

    const photo = document.querySelector("#area-photo");
    photo.src = city.photo;
    photo.alt = city.alt;
    document.querySelector("#area-kicker").textContent = city.kicker;
    document.querySelector("#area-city").textContent = city.name;
    document.querySelector("#area-copy").textContent = city.copy;
    document.querySelector("#area-arrival").textContent = city.arrival;
    document.querySelector("#area-calls").textContent = city.calls;
    document.querySelector("#area-roads").textContent = city.roads;
    document.querySelector("#area-cta").textContent = "Request service in " + city.name;

    if (citySelect) {
      citySelect.value = city.name;
    }
  }

  document.querySelectorAll(".city-chip, .map-pin").forEach(function (el) {
    el.addEventListener("click", function () {
      setCity(el.getAttribute("data-city"));
    });
    el.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        setCity(el.getAttribute("data-city"));
      }
    });
  });

  document.querySelectorAll("[data-service]").forEach(function (link) {
    link.addEventListener("click", function () {
      const service = link.getAttribute("data-service");
      if (serviceSelect && service) {
        serviceSelect.value = service;
      }
    });
  });

  function updateSubmitLabel() {
    const emergency = document.querySelector('input[name="urgency"]:checked');
    if (!submitBtn || !emergency) return;
    submitBtn.textContent =
      emergency.value === "emergency" ? "Request Emergency Dispatch" : "Request Free Estimate";
  }

  document.querySelectorAll('input[name="urgency"]').forEach(function (input) {
    input.addEventListener("change", updateSubmitLabel);
  });

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  function isValidPhone(value) {
    return value.replace(/\D/g, "").length >= 10;
  }

  if (estimateForm) {
    estimateForm.addEventListener("submit", function (event) {
      event.preventDefault();
      formError.hidden = true;

      const data = new FormData(estimateForm);
      const name = String(data.get("name") || "").trim();
      const phone = String(data.get("phone") || "").trim();
      const email = String(data.get("email") || "").trim();
      const service = String(data.get("service") || "").trim();
      const city = String(data.get("city") || "").trim();
      const urgency = String(data.get("urgency") || "standard");

      ["#service", "#city", "#name"].forEach(function (selector) {
        const field = document.querySelector(selector);
        field.classList.toggle("is-invalid", !String(field.value || "").trim());
      });

      if (!service || !city || !name) {
        formError.textContent = "Please add your name, city, and the service you need.";
        formError.hidden = false;
        return;
      }

      if (!phone && !email) {
        formError.textContent = "Please share a phone number or email so we can confirm the visit.";
        formError.hidden = false;
        return;
      }

      if (phone && !isValidPhone(phone)) {
        formError.textContent = "Please enter a 10-digit phone number.";
        formError.hidden = false;
        return;
      }

      if (email && !isValidEmail(email)) {
        formError.textContent = "Please enter a valid email address.";
        formError.hidden = false;
        return;
      }

      document.querySelector("#success-name").textContent = name.split(" ")[0];
      document.querySelector("#success-service").textContent = service;
      document.querySelector("#success-urgency").textContent =
        urgency === "emergency" ? "Emergency dispatch" : "Standard visit";
      document.querySelector("#success-city").textContent = city;
      document.querySelector("#success-contact").textContent = [phone, email].filter(Boolean).join(" • ");
      document.querySelector("#success-copy").textContent =
        urgency === "emergency"
          ? "This demo request is marked emergency. In a live site, the on-call technician would be notified immediately."
          : "A Huron Valley coordinator will call to confirm the visit window.";

      estimateForm.hidden = true;
      formSuccess.hidden = false;
      formSuccess.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

  if (resetFormBtn) {
    resetFormBtn.addEventListener("click", function () {
      estimateForm.reset();
      updateSubmitLabel();
      formSuccess.hidden = true;
      estimateForm.hidden = false;
      formError.hidden = true;
      estimateForm.querySelectorAll(".is-invalid").forEach(function (field) {
        field.classList.remove("is-invalid");
      });
    });
  }

  const mobileCta = document.querySelector(".mobile-cta");
  if (mobileCta) {
    const syncMobileCta = function () {
      mobileCta.classList.toggle("is-visible", window.scrollY > 220);
    };
    syncMobileCta();
    window.addEventListener("scroll", syncMobileCta, { passive: true });
  }
})();
