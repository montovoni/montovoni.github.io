const navToggle = document.getElementById('navToggle');
const navLinks = document.querySelector('.nav-links');

navToggle.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  navToggle.setAttribute('aria-expanded', String(isOpen));
});

navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
  });
});

const io = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in');
      io.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

const observarReveal = raiz => raiz.querySelectorAll('.reveal').forEach(el => io.observe(el));
observarReveal(document);

/* ---------- Datas (AAAA-MM) ---------- */

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

const hojeAAAAMM = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};

const mesAno = aaaamm => {
  const [a, m] = aaaamm.split('-').map(Number);
  return `${MESES[m - 1]}/${a}`;
};

// meses contados como no LinkedIn: o mês de início e o de fim entram
const totalMeses = (inicio, fim) => {
  const [a1, m1] = inicio.split('-').map(Number);
  const [a2, m2] = (fim || hojeAAAAMM()).split('-').map(Number);
  return Math.max(1, (a2 - a1) * 12 + (m2 - m1) + 1);
};

const duracao = (inicio, fim) => {
  const t = totalMeses(inicio, fim);
  const anos = Math.floor(t / 12);
  const meses = t % 12;
  const partes = [];
  if (anos) partes.push(anos + (anos === 1 ? ' ano' : ' anos'));
  if (meses) partes.push(meses + (meses === 1 ? ' mês' : ' meses'));
  return partes.join(' e ');
};

const periodo = (inicio, fim) => `${mesAno(inicio)} – ${fim ? mesAno(fim) : 'hoje'}`;

const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ---------- Experiência (dados/experiencia.json) ---------- */

const cartaoEmpresa = e => {
  const atual = !e.fim;
  const cargoAtual = e.cargos[e.cargos.length - 1];
  const host = e.site ? e.site.replace(/^https?:\/\//, '').replace(/\/$/, '') : '';

  const cargos = e.cargos.map(c => `
        <li${c.fim ? '' : ' class="current"'}>
          <span class="career-period">${periodo(c.inicio, c.fim)} · ${duracao(c.inicio, c.fim)}</span>
          <strong>${esc(c.titulo)}</strong>
          <span class="career-mode">${esc(c.modalidade || '')}</span>
        </li>`).join('');

  const destaques = (e.destaques || []).map((d, i) => `
        <li>
          <span class="num">${String(i + 1).padStart(2, '0')}</span>
          <div><strong>${esc(d.titulo)}</strong> ${esc(d.texto)}</div>
        </li>`).join('');

  return `
    <div class="exp-card reveal">
      <div class="exp-top">
        <div><h3>${esc(e.nome)}</h3></div>
        ${host ? `<a href="${esc(e.site)}" target="_blank" rel="noopener" class="pill-link">${esc(host)} ↗</a>` : ''}
      </div>
      <div class="exp-meta">
        <div><span class="meta-label">${atual ? 'CARGO ATUAL' : 'ÚLTIMO CARGO'}</span><span class="meta-value">${esc(cargoAtual.titulo)}</span></div>
        <div><span class="meta-label">ÁREA</span><span class="meta-value">${esc(e.area || '')}</span></div>
        <div><span class="meta-label">PERÍODO</span><span class="meta-value">${periodo(e.inicio, e.fim)} · ${duracao(e.inicio, e.fim)}</span></div>
        <div><span class="meta-label">LOCAL</span><span class="meta-value">${esc(e.local || '')}</span></div>
      </div>
      ${e.cargos.length > 1 ? `<ol class="career">${cargos}\n      </ol>` : ''}
      ${destaques ? `<ol class="exp-list">${destaques}\n      </ol>` : ''}
    </div>`;
};

const carregarExperiencia = () => fetch('dados/experiencia.json').then(r => r.json());

const lista = document.getElementById('experiencias');
if (lista || document.querySelector('[data-anos-desde], [data-empresa-atual]')) {
  carregarExperiencia().then(({ empresas }) => {
    if (lista) {
      lista.innerHTML = empresas.map(cartaoEmpresa).join('');
      observarReveal(lista);
    }

    // anos de carreira contados a partir da primeira empresa
    const primeira = empresas.map(e => e.inicio).sort()[0];
    document.querySelectorAll('[data-anos-desde]').forEach(el => {
      el.textContent = Math.floor(totalMeses(primeira) / 12);
    });

    const atual = empresas.find(e => !e.fim);
    document.querySelectorAll('[data-empresa-atual]').forEach(el => {
      el.textContent = atual ? `${atual.nome} · ${atual.area}` : 'Disponível para novos projetos';
    });
  }).catch(() => {
    if (lista) lista.innerHTML = '<p class="footnote">Não foi possível carregar a experiência.</p>';
  });
}
