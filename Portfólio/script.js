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

const elementoPosY = document.querySelector("#pY");
const fundo = document.querySelector("#habilidades");
const corOriginal = fundo ? fundo.style.backgroundColor : "";
const p1 = document.querySelectorAll("#habilidades .secao-indice");
const itensDd = document.querySelectorAll('.competencia-linha dd');

window.addEventListener("scroll", () => {
  const posicaoY = Math.trunc(window.scrollY);

  if (elementoPosY) {
    elementoPosY.textContent = posicaoY;
  }

  if (fundo) {
    if (posicaoY > 1000 && posicaoY < 2210) {
      fundo.style.backgroundColor = "var(--vermelho)";
      fundo.style.boxShadow = "0px 0px 12px var(--vermelho-escuro)"
      p1.forEach((p1) => { p1.style.color = "var(--papel)"; });
      itensDd.forEach((itensDd) => { itensDd.style.color = "var(--papel)"; });
      fundo.style.color = "var(--papel)";
    } else {
      fundo.style.backgroundColor = corOriginal;
      p1.forEach((p1) => { p1.style.color = "var(--vermelho)"; });
      itensDd.forEach((dd) => { dd.style.color = "var(--vermelho)"; });
      fundo.style.color = "var(--tinta-suave)"
      fundo.style.boxShadow = ""
    }
  }
});
