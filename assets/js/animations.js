(() => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  if (reducedMotion || !gsap || !ScrollTrigger) return;

  gsap.registerPlugin(ScrollTrigger);
  document.documentElement.classList.add("js-ready");

  const revealText = (elements, trigger, start = "top 88%", stagger = 0.08) => {
    const targets = gsap.utils.toArray(elements).filter((element) => element.textContent.trim());
    if (!targets.length || !trigger) return;

    gsap.fromTo(targets, { y: 22, autoAlpha: 0 }, {
      y: 0,
      autoAlpha: 1,
      duration: 0.7,
      stagger,
      ease: "power3.out",
      scrollTrigger: { trigger, start, once: true }
    });
  };

  const revealTextNow = (elements, stagger = 0.08) => {
    const targets = gsap.utils.toArray(elements).filter((element) => element.textContent.trim());
    if (!targets.length) return;

    gsap.fromTo(targets, { y: 18, autoAlpha: 0 }, {
      y: 0,
      autoAlpha: 1,
      duration: 0.55,
      stagger,
      ease: "power3.out"
    });
  };

  const typeTitle = (element, trigger, start = "top 86%") => {
    if (!element || !trigger) return;

    const accessibleTitle = element.innerText.trim().replace(/\s+/g, " ");
    const textWalker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    const textNodes = [];
    while (textWalker.nextNode()) textNodes.push(textWalker.currentNode);

    const characters = [];
    textNodes.forEach((textNode) => {
      const fragment = document.createDocumentFragment();
      Array.from(textNode.textContent).forEach((character) => {
        if (/\s/.test(character)) {
          fragment.append(document.createTextNode(character));
          return;
        }

        const characterElement = document.createElement("span");
        characterElement.setAttribute("aria-hidden", "true");
        characterElement.textContent = character;
        fragment.append(characterElement);
        characters.push(characterElement);
      });
      textNode.replaceWith(fragment);
    });

    element.setAttribute("aria-label", accessibleTitle);
    gsap.fromTo(characters, { autoAlpha: 0 }, {
      autoAlpha: 1,
      duration: 0.01,
      stagger: 0.035,
      ease: "none",
      scrollTrigger: { trigger, start, once: true }
    });
  };

  const workflow = document.querySelector(".how-it-works");
  if (workflow) {
    const workflowBars = gsap.utils.toArray(workflow.querySelectorAll(".workflow-bar"));
    const workflowPhases = gsap.utils.toArray(workflow.querySelectorAll(".workflow-step"));
    typeTitle(workflow.querySelector(".workflow-topline h2"), workflow, "top 84%");
    revealText(workflow.querySelectorAll(".workflow-topline p"), workflow, "top 84%");
    gsap.fromTo(workflowBars, { scaleX: 0 }, {
      scaleX: 1,
      duration: 0.8,
      stagger: 0.16,
      ease: "power3.out",
      scrollTrigger: { trigger: workflow, start: "top 78%", once: true }
    });
    workflowPhases.forEach((phase) => {
      revealText(phase.querySelectorAll("h3, p"), phase, "top 88%", 0.1);
    });
  }

  const deliveryFlow = document.querySelector(".delivery-flow");
  if (deliveryFlow) {
    const deliverySection = document.querySelector("#services");
    const deliveryViewport = deliveryFlow.querySelector(".delivery-viewport");
    const deliveryTrack = deliveryFlow.querySelector(".delivery-track");
    const deliverySteps = gsap.utils.toArray(deliveryFlow.querySelectorAll(".delivery-step"));
    const deliveryCount = deliveryFlow.querySelector(".delivery-count");
    const deliveryProgress = deliveryFlow.querySelector(".delivery-progress-track i");
    const deliveryMotion = gsap.matchMedia();
    const animatedDeliverySteps = new Set();

    deliveryMotion.add("(min-width: 761px)", () => {
      const getTravelDistance = () => Math.max(0, deliveryTrack.scrollWidth - deliveryViewport.clientWidth);
      if (!getTravelDistance()) return undefined;

      deliveryFlow.classList.add("is-enhanced");
      let activeDeliveryIndex = -1;
      const updateDeliveryStep = (progress) => {
        const activeIndex = Math.min(deliverySteps.length - 1, Math.floor(progress * deliverySteps.length));
        if (activeIndex !== activeDeliveryIndex) {
          deliverySteps.forEach((step, index) => {
            step.classList.toggle("is-current", index === activeIndex);
            if (index === activeIndex) step.setAttribute("aria-current", "step");
            else step.removeAttribute("aria-current");
          });
          if (deliveryCount) {
            deliveryCount.textContent = `${String(activeIndex + 1).padStart(2, "0")} / ${String(deliverySteps.length).padStart(2, "0")}`;
          }
          activeDeliveryIndex = activeIndex;
        }
        if (!animatedDeliverySteps.has(activeIndex)) {
          revealTextNow(deliverySteps[activeIndex].querySelectorAll(".delivery-step-number, h3, p"));
          animatedDeliverySteps.add(activeIndex);
        }
        if (deliveryProgress) gsap.set(deliveryProgress, { scaleX: progress });
      };

      gsap.to(deliveryTrack, {
        x: () => -getTravelDistance(),
        ease: "none",
        scrollTrigger: {
          trigger: deliverySection,
          start: "top top+=92",
          end: () => `+=${getTravelDistance() + window.innerHeight * 0.35}`,
          pin: deliverySection,
          pinSpacing: true,
          scrub: 0.7,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          start: "center center",
          onUpdate: (self) => updateDeliveryStep(self.progress)
        }
      });

      return () => {
        deliveryFlow.classList.remove("is-enhanced");
        deliverySteps.forEach((step, index) => {
          step.classList.toggle("is-current", index === 0);
          if (index === 0) step.setAttribute("aria-current", "step");
          else step.removeAttribute("aria-current");
        });
        if (deliveryCount) deliveryCount.textContent = `01 / ${String(deliverySteps.length).padStart(2, "0")}`;
        if (deliveryProgress) gsap.set(deliveryProgress, { scaleX: 0 });
        gsap.set(deliveryTrack, { clearProps: "transform" });
      };
    });

    deliveryMotion.add("(max-width: 760px)", () => {
      deliverySteps.forEach((step) => {
        revealText(step.querySelectorAll(".delivery-step-number, h3, p"), step, "top 88%");
      });
    });
  }

  const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
  intro.from(".site-header .wordmark, .header-actions", { y: -18, opacity: 0, duration: 0.7 })
    .from(".hero-code-label", { y: 10, opacity: 0, duration: 0.4 }, "-=0.2")
    .from(".hero-eyebrow, .hero-statement, .hero-summary, .hero-actions, .hero-contact-details, .hero-proof", { y: 16, opacity: 0, duration: 0.5, stagger: 0.1 }, "-=0.2")
    .from(".hero-profile-panel", { x: 42, opacity: 0, duration: 0.85, ease: "power3.out" }, "-=0.35")
    .from(".hero-panel-copy > *, .hero-resume-card > *, .hero-panel-footer > *", { y: 12, opacity: 0, duration: 0.42, stagger: 0.045 }, "-=0.45")
    .from(".hero-meta", { y: 8, opacity: 0, duration: 0.4 }, "-=0.25");

  const overview = document.querySelector("#overview");
  if (overview) {
    typeTitle(overview.querySelector(".display-heading"), overview);
    revealText(overview.querySelectorAll(".intro-copy p, .intro-copy a"), overview, "top 86%");
  }

  const about = document.querySelector("#about");
  if (about) {
    typeTitle(about.querySelector(".profile-copy > .display-heading"), about);
    revealText(about.querySelectorAll(".profile-copy > p, .profile-copy > .text-link, .portrait-caption"), about, "top 86%");
    revealText(about.querySelectorAll(".profile-facts > div"), about.querySelector(".profile-facts"), "top 88%", 0.12);
    revealText(about.querySelectorAll(".profile-skills > h3"), about.querySelector(".profile-skills"), "top 90%");
    about.querySelectorAll(".skill-group").forEach((group) => {
      revealText(group.querySelectorAll(".eyebrow, .skill-tags li"), group, "top 90%", 0.025);
    });
  }

  const work = document.querySelector("#work");
  if (work) {
    typeTitle(work.querySelector(".section-title-row .display-heading"), work);
    revealText(work.querySelectorAll(".section-title-row .section-aside"), work, "top 86%");
    work.querySelectorAll(".project-card").forEach((card) => {
      revealText(card.querySelectorAll(".project-category, .project-copy h3, .project-description, .project-tech-list li, .project-year"), card, "top 88%", 0.045);
    });
  }

  const services = document.querySelector("#services");
  if (services) {
    typeTitle(services.querySelector(".services-heading .display-heading"), services);
    revealText(services.querySelectorAll(".services-heading > p"), services, "top 86%");
  }

  const process = document.querySelector("#process");
  if (process) {
    typeTitle(process.querySelector(".process-heading .display-heading"), process);
    revealText(process.querySelectorAll(".process-heading > p"), process, "top 86%");
    process.querySelectorAll(".timeline-step").forEach((step) => {
      revealText(step.querySelectorAll(".timeline-week, h3, p"), step, "top 88%", 0.08);
    });
  }

  const achievements = document.querySelector("#achievements");
  if (achievements) {
    typeTitle(achievements.querySelector(".achievements-heading .display-heading"), achievements);
    revealText(achievements.querySelectorAll(".achievements-heading > p"), achievements, "top 86%");
    achievements.querySelectorAll(".achievement-card").forEach((card) => {
      revealText(card.querySelectorAll(".achievement-number, h3, p"), card, "top 88%", 0.08);
    });
  }

  const pricing = document.querySelector("#pricing");
  if (pricing) {
    typeTitle(pricing.querySelector(".pricing-heading .display-heading"), pricing);
    revealText(pricing.querySelectorAll(".pricing-heading > p"), pricing, "top 86%");
    pricing.querySelectorAll(".pricing-card").forEach((card) => {
      revealText(card.querySelectorAll(".pricing-type, h3, p, .pricing-value"), card, "top 88%", 0.08);
    });
  }

  const contact = document.querySelector("#contact");
  if (contact) {
    typeTitle(contact.querySelector(".contact-main h2"), contact);
    revealText(contact.querySelectorAll(".contact-main .eyebrow, .contact-button, .contact-details a"), contact, "top 86%");
  }

  const footer = document.querySelector(".site-footer");
  if (footer) {
    revealText(footer.querySelectorAll(".footer-wordmark, .footer-links a, .copyright"), footer, "top 96%", 0.04);
  }

  gsap.utils.toArray(".project-visual").forEach((visual) => {
    gsap.fromTo(visual, { clipPath: "inset(8% 0 0 0)" }, {
      clipPath: "inset(0% 0 0 0)",
      duration: 1.1,
      ease: "power2.out",
      scrollTrigger: { trigger: visual, start: "top 88%", once: true }
    });
  });

  const responsiveMotion = gsap.matchMedia();
  responsiveMotion.add("(min-width: 761px)", () => {
    gsap.fromTo(".timeline-track span", { scaleX: 0 }, {
      scaleX: 1,
      ease: "none",
      scrollTrigger: { trigger: ".timeline", start: "top 75%", end: "bottom 65%", scrub: 0.7 }
    });
  });
  responsiveMotion.add("(max-width: 760px)", () => {
    gsap.fromTo(".timeline-track span", { scaleY: 0 }, {
      scaleY: 1,
      ease: "none",
      scrollTrigger: { trigger: ".timeline", start: "top 75%", end: "bottom 65%", scrub: 0.7 }
    });
  });

  window.addEventListener("load", () => ScrollTrigger.refresh(), { once: true });
})();
