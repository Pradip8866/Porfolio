(() => {
  const pageLoader = document.querySelector(".page-loader");
  const menuButton = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".primary-nav");
  const year = document.querySelector("#current-year");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const deliveryViewport = document.querySelector(".delivery-viewport");

  if (pageLoader) {
    const loaderStartedAt = performance.now();
    let loaderFinished = false;
    let loaderFallback;
    const finishLoading = () => {
      if (loaderFinished) return;
      loaderFinished = true;
      window.clearTimeout(loaderFallback);
      const minimumDuration = Math.max(0, 750 - (performance.now() - loaderStartedAt));
      window.setTimeout(() => {
        pageLoader.classList.add("is-loaded");
        window.setTimeout(() => pageLoader.remove(), 600);
      }, minimumDuration);
    };

    loaderFallback = window.setTimeout(finishLoading, 8000);
    if (document.readyState === "complete") finishLoading();
    else window.addEventListener("load", finishLoading, { once: true });
  }

  if (year) year.textContent = String(new Date().getFullYear());

  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.querySelectorAll(".project-visual").forEach((projectLink) => {
      const viewCursor = document.createElement("span");
      viewCursor.className = "project-view-cursor";
      viewCursor.setAttribute("aria-hidden", "true");
      viewCursor.textContent = "VIEW ↗";
      projectLink.append(viewCursor);

      projectLink.addEventListener("pointermove", (event) => {
        const bounds = projectLink.getBoundingClientRect();
        viewCursor.style.left = `${event.clientX - bounds.left}px`;
        viewCursor.style.top = `${event.clientY - bounds.top}px`;
        projectLink.classList.add("is-pointer-active");
      });
      projectLink.addEventListener("pointerleave", () => {
        projectLink.classList.remove("is-pointer-active");
      });
    });
  }

  if (deliveryViewport) {
    const deliverySteps = [...deliveryViewport.querySelectorAll(".delivery-step")];
    const deliveryCount = document.querySelector(".delivery-count");
    const deliveryProgress = document.querySelector(".delivery-progress-track i");
    const updateDeliveryPosition = () => {
      const viewportCenter = deliveryViewport.scrollLeft + deliveryViewport.clientWidth / 2;
      const activeIndex = deliverySteps.reduce((closestIndex, step, index) => {
        const closestDistance = Math.abs(deliverySteps[closestIndex].offsetLeft + deliverySteps[closestIndex].offsetWidth / 2 - viewportCenter);
        const distance = Math.abs(step.offsetLeft + step.offsetWidth / 2 - viewportCenter);
        return distance < closestDistance ? index : closestIndex;
      }, 0);

      deliverySteps.forEach((step, index) => {
        step.classList.toggle("is-current", index === activeIndex);
        if (index === activeIndex) step.setAttribute("aria-current", "step");
        else step.removeAttribute("aria-current");
      });
      if (deliveryCount) {
        deliveryCount.textContent = `${String(activeIndex + 1).padStart(2, "0")} / ${String(deliverySteps.length).padStart(2, "0")}`;
      }
      if (deliveryProgress) {
        const progress = activeIndex / Math.max(1, deliverySteps.length - 1);
        deliveryProgress.style.transform = `scaleX(${progress})`;
      }
    };

    deliveryViewport.addEventListener("scroll", updateDeliveryPosition, { passive: true });
  }

  const closeMenu = () => {
    if (!menuButton || !nav) return;
    menuButton.setAttribute("aria-expanded", "false");
    nav.classList.remove("is-open");
    document.body.classList.remove("menu-open");
  };

  if (menuButton && nav) {
    menuButton.addEventListener("click", () => {
      const isOpen = menuButton.getAttribute("aria-expanded") === "true";
      menuButton.setAttribute("aria-expanded", String(!isOpen));
      nav.classList.toggle("is-open", !isOpen);
      document.body.classList.toggle("menu-open", !isOpen);
    });

    nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 760) closeMenu();
    });
  }

  document.querySelectorAll(".faq-item").forEach((item) => {
    item.addEventListener("toggle", () => {
      if (!item.open) return;
      document.querySelectorAll(".faq-item[open]").forEach((other) => {
        if (other !== item) other.open = false;
      });
    });
  });

  if (!reducedMotion && window.Lenis) {
    const lenis = new window.Lenis({
      duration: 1.05,
      smoothWheel: false,
      wheelMultiplier: 0.9,
      anchors: false
    });
    window.portfolioLenis = lenis;
    if (window.gsap && window.ScrollTrigger) {
      lenis.on("scroll", window.ScrollTrigger.update);
      window.gsap.ticker.add((time) => lenis.raf(time * 1000));
      window.gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (time) => {
        lenis.raf(time);
        window.requestAnimationFrame(raf);
      };
      window.requestAnimationFrame(raf);
    }
  }
})();
