const semMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Índice lateral: o ponto acompanha a seção em leitura. */
{
  const indice = document.querySelector('.indice');
  const marca = indice.querySelector('.marca');
  const links = [...indice.querySelectorAll('a')];
  let ativo = links[0];

  function posicionar() {
    const x = ativo.offsetLeft + ativo.offsetWidth + 7;
    const y = ativo.offsetTop + ativo.offsetHeight / 2;
    marca.style.transform = `translate(${x}px, ${y}px)`;
    if (!marca.classList.contains('pronta')) {
      marca.offsetWidth; // aplica a posição inicial antes de ligar a transição
      marca.classList.add('pronta');
    }
  }

  function ativar(link) {
    ativo.removeAttribute('aria-current');
    ativo = link;
    ativo.setAttribute('aria-current', 'true');
    posicionar();
    if (indice.scrollWidth > indice.clientWidth) {
      indice.scrollTo({
        left: link.offsetLeft - (indice.clientWidth - link.offsetWidth) / 2,
        behavior: semMovimento ? 'auto' : 'smooth',
      });
    }
  }

  // A linha de leitura fica a 25% do topo: seções curtas ainda a cruzam em telas altas.
  const leitura = new IntersectionObserver((entradas) => {
    for (const { isIntersecting, target } of entradas) {
      if (isIntersecting) ativar(links.find((link) => link.hash === `#${target.id}`));
    }
  }, { rootMargin: '-25% 0px -75% 0px' });
  document.querySelectorAll('main > section').forEach((secao) => leitura.observe(secao));

  // O fundo escurece quando o contato chega ao meio da tela.
  new IntersectionObserver(([{ isIntersecting }]) => {
    document.body.classList.toggle('escuro', isIntersecting);
  }, { rootMargin: '-50% 0px -50% 0px' }).observe(document.querySelector('#contato'));

  addEventListener('resize', posicionar);
  document.fonts?.ready.then(posicionar);
}

/* Entrada: só esconde o que ainda está fora da tela. */
if (!semMovimento) {
  const vigia = new IntersectionObserver((entradas) => {
    entradas.filter((e) => e.isIntersecting).forEach(({ target }, ordem) => {
      target.style.setProperty('--ordem', ordem);
      target.classList.add('entrou');
      target.classList.remove('espera');
      vigia.unobserve(target);
    });
  }, { rootMargin: '0px 0px -8% 0px' });

  document.querySelectorAll('[data-entra]').forEach((el) => {
    if (el.getBoundingClientRect().top < innerHeight) return;
    el.classList.add('espera');
    vigia.observe(el);
  });
}

/* Copiar e-mail */
{
  const botao = document.querySelector('.copiar');
  const texto = botao.textContent;
  botao.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(botao.dataset.email);
      botao.textContent = 'E-mail copiado';
    } catch {
      botao.textContent = 'Não foi possível copiar';
    }
    setTimeout(() => { botao.textContent = texto; }, 2000);
  });
}
