const pista = document.querySelector(".pista");
const abas = [...document.querySelectorAll("[data-ir]")];
const anterior = document.getElementById("ant");
const proximo = document.getElementById("prox");

if (pista && abas.length) {
  const total = abas.length;
  const atual = () => Math.round(pista.scrollLeft / pista.clientWidth);
  const ir = (indice) => pista.scrollTo({ left: ((indice + total) % total) * pista.clientWidth, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  const marcar = () => {
    const indice = Math.min(atual(), total - 1);
    abas.forEach((aba, i) => {
      if (i === indice) aba.setAttribute("aria-current", "true");
      else aba.removeAttribute("aria-current");
    });
  };

  abas.forEach((aba) => aba.addEventListener("click", () => ir(Number(aba.dataset.ir))));
  anterior?.addEventListener("click", () => ir(atual() - 1));
  proximo?.addEventListener("click", () => ir(atual() + 1));
  pista.addEventListener("scroll", marcar, { passive: true });
  window.addEventListener("resize", marcar);
  marcar();
}
