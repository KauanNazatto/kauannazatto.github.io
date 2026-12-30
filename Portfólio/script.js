const raiz = document.documentElement;
const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
raiz.classList.add("js");

const links = [...document.querySelectorAll("nav a")];
const secoes = links.map((a) => document.querySelector(a.hash));
let agendado = false;

function aoRolar() {
  const limite = raiz.scrollHeight - innerHeight;
  raiz.style.setProperty("--progresso", limite > 0 ? scrollY / limite : 0);

  let ativa = -1;

  secoes.forEach((s, i) => {
    if (s && s.getBoundingClientRect().top < innerHeight * 0.4) {
      ativa = i;
    }
  });

  if (scrollY >= limite - 4) ativa = links.length - 1;

  links.forEach((a, i) => {
    a.toggleAttribute("aria-current", i === ativa);
  });

  agendado = false;
}

addEventListener("scroll", () => {
  if (!agendado) {
    agendado = true;
    requestAnimationFrame(aoRolar);
  }
}, { passive: true });

addEventListener("resize", aoRolar);
aoRolar();

const competencias = document.querySelector("#habilidades");

if (competencias) {
  new IntersectionObserver(([e]) => {
    competencias.classList.toggle("destaque", e.isIntersecting);
  }, {
    rootMargin: "-40% 0px -40% 0px"
  }).observe(competencias);
}

if (!reduzir) {
  const revelador = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => {
      if (!e.isIntersecting) return;

      e.target.classList.add("visivel");
      revelador.unobserve(e.target);
    });
  }, {
    threshold: 0.15
  });

  document.querySelectorAll(
    ".secao-cabecalho, .sobre-texto, .competencia-linha, .footer-principal"
  ).forEach((el) => {
    el.classList.add("revelar");
    revelador.observe(el);
  });
}

const pista = document.querySelector(".pista");
const slides = [...document.querySelectorAll(".slide")];
const abas = [...document.querySelectorAll("[data-ir]")];

if (pista && slides.length) {
  let indice = 0;

  const posicao = (i) => {
    return slides[i].offsetLeft - slides[0].offsetLeft;
  };

  const marcar = (i) => {
    indice = i;

    slides.forEach((s, n) => {
      s.classList.toggle("ativo", n === i);
    });

    abas.forEach((a, n) => {
      a.toggleAttribute("aria-current", n === i);
    });
  };

  const ir = (i) => {
    const destino = (i + slides.length) % slides.length;

    pista.scrollTo({
      left: posicao(destino),
      behavior: reduzir ? "auto" : "smooth"
    });
  };

  pista.addEventListener("scroll", () => {
    const distancia = (i) => Math.abs(posicao(i) - pista.scrollLeft);

    const perto = slides.reduce((melhor, _, i) => {
      return distancia(i) < distancia(melhor) ? i : melhor;
    }, 0);

    if (perto !== indice) marcar(perto);
  }, { passive: true });

  abas.forEach((a) => {
    a.addEventListener("click", () => ir(Number(a.dataset.ir)));
  });

  document.getElementById("ant")?.addEventListener("click", () => {
    ir(indice - 1);
  });

  document.getElementById("prox")?.addEventListener("click", () => {
    ir(indice + 1);
  });

  pista.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;

    e.preventDefault();

    ir(indice + (e.key === "ArrowRight" ? 1 : -1));
  });

  addEventListener("resize", () => {
    pista.scrollTo({ left: posicao(indice) });
  });

  marcar(0);
}

const hero = document.querySelector(".hero");

if (hero && !reduzir) {
  hero.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;

    const r = hero.getBoundingClientRect();

    hero.style.setProperty("--mx", (e.clientX - r.left) / r.width - 0.5);
    hero.style.setProperty("--my", (e.clientY - r.top) / r.height - 0.5);
  });
}

const canvas = document.getElementById("canvas");
const ctx = canvas?.getContext("2d", {
  willReadFrequently: true
});

const figura = canvas?.closest("figure");
const foto = figura?.querySelector("img");

if (ctx && foto && !reduzir) {
  const iniciar = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    requestAnimationFrame(() => {
    figura.classList.add("interativa");
});

    const larguraAlvo = (canvas.clientWidth || foto.clientWidth) * dpr;
    const alturaAlvo = (canvas.clientHeight || foto.clientHeight) * dpr;

    const escala = Math.min(
      larguraAlvo / foto.naturalWidth,
      alturaAlvo / foto.naturalHeight,
      1
    );

    canvas.width = Math.max(1, Math.floor(foto.naturalWidth * escala));
    canvas.height = Math.max(1, Math.floor(foto.naturalHeight * escala));

    const passo = Math.max(1, Math.round(canvas.width / 220));

    const desenharFoto = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(foto, 0, 0, canvas.width, canvas.height);
    };

    desenharFoto();

    let pixels;

    try {
      pixels = ctx.getImageData(
        0,
        0,
        canvas.width,
        canvas.height
      ).data;
    } catch {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    const pontos = [];

    for (let y = 0; y < canvas.height; y += passo) {
      for (let x = 0; x < canvas.width; x += passo) {
        const i = (y * canvas.width + x) * 4;

        if (pixels[i + 3] < 128) continue;

        const cor = `rgb(${pixels[i]},${pixels[i + 1]},${pixels[i + 2]})`;

        pontos.push({
          x,
          y,
          ox: x,
          oy: y,
          vx: 0,
          vy: 0,
          cor
        });
      }
    }

    figura.classList.add("interativa");

    let toque = null;
    let quadro = 0;

    const raio = canvas.width / 10;

    const animar = () => {
      let movendo = false;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (const p of pontos) {
        if (toque) {
          const dx = p.x - toque.x;
          const dy = p.y - toque.y;
          const d = Math.hypot(dx, dy);

          if (d > 0 && d < raio) {
            const f = ((raio - d) / raio) * 1.5;

            p.vx += (dx / d) * f;
            p.vy += (dy / d) * f;
          }
        }

        p.vx = (p.vx + (p.ox - p.x) * 0.09) * 0.85;
        p.vy = (p.vy + (p.oy - p.y) * 0.09) * 0.85;

        p.x += p.vx;
        p.y += p.vy;

        if (Math.abs(p.vx) + Math.abs(p.vy) > 0.05) {
          movendo = true;
        }

        ctx.fillStyle = p.cor;
        ctx.fillRect(p.x, p.y, passo, passo);
      }

      if (toque || movendo) {
        quadro = requestAnimationFrame(animar);
      } else {
        quadro = 0;
        desenharFoto();
      }
    };

    const tocar = (e) => {
      const r = canvas.getBoundingClientRect();

      const escalaX = canvas.width / r.width;
      const escalaY = canvas.height / r.height;

      toque = {
        x: (e.clientX - r.left) * escalaX,
        y: (e.clientY - r.top) * escalaY
      };

      if (!quadro) {
        quadro = requestAnimationFrame(animar);
      }
    };

    const soltar = () => {
      toque = null;
    };

    canvas.addEventListener("pointermove", tocar);
    canvas.addEventListener("pointerdown", tocar);
    canvas.addEventListener("pointerleave", soltar);
    canvas.addEventListener("pointercancel", soltar);

    canvas.addEventListener("pointerup", (e) => {
      if (e.pointerType !== "mouse") soltar();
    });
  };

  if (foto.complete && foto.naturalWidth) {
    iniciar();
  } else {
    foto.addEventListener("load", iniciar, { once: true });
  }
}

