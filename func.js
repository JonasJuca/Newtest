document.addEventListener("DOMContentLoaded", () => {
  // ====== queries protegidas ======
  const carousel = document.querySelector(".carousel");
  const btnNext = document.querySelector(".next");
  const btnPrev = document.querySelector(".prev");
  const openMobile = document.querySelector(".mobile-menu-btn");
  const closeMobile = document.querySelector(".close-mobile");
  const mobileNav = document.querySelector(".mobile-nav");
  const blurOverlay = document.querySelector(".blur-overlay");
  const alertButton = document.getElementById("alertButton");
  const sendButton = document.getElementById("sendButton");

  // ====== CAROUSEL (só se existir) ======
  if (carousel) {
    let angle = 0;
    const items = document.querySelectorAll(".carousel .item"); // ✅ Corrigido

    function updateActive() {
      // calcula índice do item da frente
      let index = ((-angle / 90) % items.length); // ✅ sinal invertido
      if (index < 0) index += items.length; // corrige negativos
      items.forEach((item, i) => {
        if (i === index) item.classList.add("active");
        else item.classList.remove("active");
      });
    }

    function rotateNext() {
      angle -= 90;
      carousel.style.transform = `rotateY(${angle}deg)`;
      updateActive();
    }

    function rotatePrev() {
      angle += 90;
      carousel.style.transform = `rotateY(${angle}deg)`;
      updateActive();
    }

    if (btnNext) btnNext.addEventListener("click", rotateNext);
    if (btnPrev) btnPrev.addEventListener("click", rotatePrev);

    // drag / pointer
    let isPointerDown = false;
    let startX = 0;
    let lastX = 0;
    const SWIPE_THRESHOLD = 50;

    carousel.style.userSelect = "none";
    carousel.style.touchAction = "pan-y";

    // impede imagens de capturar arrasto
    carousel.querySelectorAll("img").forEach(img => img.style.pointerEvents = "none");

    carousel.addEventListener("pointerdown", (e) => {
      isPointerDown = true;
      startX = e.clientX;
      lastX = startX;
      try { carousel.setPointerCapture(e.pointerId); } catch {}
      clearInterval(autoRotate);
    });

    carousel.addEventListener("pointermove", (e) => {
      if (!isPointerDown) return;
      lastX = e.clientX;
    });

    carousel.addEventListener("pointerup", (e) => {
      if (!isPointerDown) return;
      isPointerDown = false;
      const diff = startX - lastX;
      if (Math.abs(diff) > SWIPE_THRESHOLD) {
        if (diff > 0) rotateNext(); else rotatePrev();
      }
      try { carousel.releasePointerCapture(e.pointerId); } catch {}
      autoRotate = setInterval(rotateNext, 5000);
    });

    carousel.addEventListener("pointercancel", () => {
      isPointerDown = false;
      autoRotate = setInterval(rotateNext, 5000);
    });

    let autoRotate = setInterval(rotateNext, 5000);

    // inicializa active
    updateActive();
  } else {
    console.warn("Carousel não encontrado — funcionalidades de rotação/arrastar desativadas.");
  }

  // ====== REVEAL (IntersectionObserver) ======
  const reveals = document.querySelectorAll(".reveal");
  if (reveals && reveals.length) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) entry.target.classList.add("active");
      });
    }, { threshold: 0.2 });
    reveals.forEach(r => observer.observe(r));
  }

  // ====== MENU MOBILE (proteções) ======
  if (openMobile && closeMobile && mobileNav) {
    openMobile.addEventListener("click", (e) => {
      e.stopPropagation();
      mobileNav.style.right = "0";
      openMobile.style.display = "none";
      document.body.classList.add("page-blur");
      if (blurOverlay) blurOverlay.classList.add("active");
    });

    closeMobile.addEventListener("click", (e) => {
      e.stopPropagation();
      mobileNav.style.right = "-100%";
      openMobile.style.display = "block";
      document.body.classList.remove("page-blur");
      if (blurOverlay) blurOverlay.classList.remove("active");
    });

    document.addEventListener("click", (event) => {
      const clicouDentroDoMenu = mobileNav.contains(event.target);
      const clicouNoBotao = openMobile.contains(event.target);
      if (!clicouDentroDoMenu && !clicouNoBotao) {
        mobileNav.style.right = "-100%";
        openMobile.style.display = "flex";
      }
    });
  } else {
    console.warn("Elementos de menu mobile ausentes — funcionalidades de menu desativadas.");
  }

  if (blurOverlay && mobileNav) {
    blurOverlay.addEventListener("click", () => {
      mobileNav.style.right = "-100%";
      blurOverlay.classList.remove("active");
      if (openMobile) openMobile.style.display = "flex";
    });
  }

  // ====== SEND BUTTON (exemplo de toast) ======
  function showAlert(message, type) {
    const alertBox = document.getElementById("custom-alert");
    alertBox.textContent = message;
    alertBox.classList.remove("hidden", "success", "error");
    alertBox.classList.add(type);
    setTimeout(() => { alertBox.classList.add("show"); }, 10);
    setTimeout(() => {
      alertBox.classList.remove("show");
      setTimeout(() => { alertBox.classList.add("hidden"); }, 400);
    }, 3000);
  }

  const emailInput = document.getElementById("e-mail");
  const fileInput = document.getElementById("file");
  const fileNameDisplay = document.getElementById("file-name");

  fileInput.addEventListener("change", function () {
    const file = fileInput.files[0];
    if (file) {
      fileNameDisplay.textContent = "📎!";
      fileNameDisplay.classList.add("show");
    } else {
      fileNameDisplay.textContent = "";
      fileNameDisplay.classList.remove("show");
    }
  });

  sendButton.addEventListener("click", function () {
    const email = emailInput.value.trim();
    const file = fileInput.files[0];

    if (email.length < 8 || !email.includes("@")) {
      showAlert("😪 E-MAIL INVÁLIDO! DIGITE UM E-MAIL VÁLIDO.", "error");
      return;
    }

    if (email.length < 8 || !email.includes(".com")) {
      showAlert("😪 E-MAIL INVÁLIDO! DIGITE UM E-MAIL VÁLIDO.", "error");
      return;
    }

    if (file) console.log("Arquivo selecionado:", file.name);
    else console.log("Nenhum arquivo foi enviado");

    showAlert("E-mail enviado com sucesso!🎉😄", "success");
  });
}); // DOMContentLoaded end