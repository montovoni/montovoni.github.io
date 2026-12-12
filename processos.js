// Página de processos: monta a lista a partir de dados/processos-<empresa>.json.
// As empresas com lista de processos vêm de dados/experiencia.json (campo "processos").

(() => {
  const $ = id => document.getElementById(id);
  const plural = n => n + (n === 1 ? ' PROCESSO' : ' PROCESSOS');
  const ORDEM_TIPOS = ['bug', 'checklist', 'melhoria', 'duvida', 'sugestao', 'atividade', 'performance', 'outros'];

  let dados = null;
  let tipoAtual = 'todos';

  const linkDe = id => dados.link.replace('{id}', id);

  const lista = itens => `
        <ul class="proc-links">${[...itens].sort((a, b) => b[0] - a[0]).map(([id, tipo]) => `
          <li data-tipo="${tipo}"><a href="${linkDe(id)}" target="_blank" rel="noopener">${linkDe(id)}</a></li>`).join('')}
        </ul>`;

  const contar = g => (g.modulos || [g]).reduce((n, m) => n + m.itens.length, 0);

  const desenhar = () => {
    // "Outros" fica sempre por último entre os submódulos
    const grupos = [...dados.grupos].sort((a, b) => contar(b) - contar(a));

    $('procGrupos').innerHTML = grupos.map(g => {
      const corpo = g.modulos
        ? [...g.modulos]
            .sort((a, b) => (a.nome === 'Outros') - (b.nome === 'Outros') || b.itens.length - a.itens.length)
            .map(m => `
      <details class="proc-module">
        <summary>${m.nome}<span>${m.itens.length}</span></summary>${lista(m.itens)}
      </details>`).join('')
        : lista(g.itens);
      return `
    <section class="proc-group" id="${g.id}">
      <div class="proc-head">
        <h2>${g.nome}</h2>
        <span class="badge">${plural(contar(g))}</span>
      </div>${corpo}
    </section>`;
    }).join('');

    $('procIndice').innerHTML = grupos.map(g => `<a href="#${g.id}">${g.nome}<span>${contar(g)}</span></a>`).join('');

    // botões de tipo: só os que existem nesta empresa
    const porTipo = {};
    dados.grupos.forEach(g => (g.modulos || [g]).forEach(m => m.itens.forEach(([, t]) => { porTipo[t] = (porTipo[t] || 0) + 1; })));
    const total = Object.values(porTipo).reduce((a, b) => a + b, 0);
    const tipos = ORDEM_TIPOS.filter(t => porTipo[t]);
    $('procFiltro').innerHTML = [`<button type="button" data-filtro="todos" aria-pressed="true">Todos<span>${total}</span></button>`]
      .concat(tipos.map(t => `<button type="button" data-filtro="${t}" aria-pressed="false">${dados.tipos[t] || t}<span>${porTipo[t]}</span></button>`))
      .join('');

    $('procTag').textContent = `${dados.fonte} · ${dados.empresa}`;
    $('procFonte').textContent = `${dados.fonte} da ${dados.empresa}`;
    tipoAtual = 'todos';
    aplicarFiltro();
  };

  const aplicarFiltro = () => {
    $('procFiltro').querySelectorAll('button').forEach(b => {
      b.setAttribute('aria-pressed', String(b.dataset.filtro === tipoAtual));
    });

    let total = 0;
    document.querySelectorAll('.proc-group').forEach(grupo => {
      grupo.querySelectorAll('li[data-tipo]').forEach(li => {
        li.hidden = tipoAtual !== 'todos' && li.dataset.tipo !== tipoAtual;
      });
      let nGrupo = 0;
      const modulos = grupo.querySelectorAll('.proc-module');
      if (modulos.length) {
        modulos.forEach(m => {
          const n = m.querySelectorAll('li[data-tipo]:not([hidden])').length;
          m.querySelector('summary span').textContent = n;
          m.hidden = n === 0;
          // filtrando, abre os submódulos com poucos itens para já mostrar os links
          m.open = tipoAtual !== 'todos' && n <= 15;
          nGrupo += n;
        });
      } else {
        nGrupo = grupo.querySelectorAll('li[data-tipo]:not([hidden])').length;
      }
      grupo.querySelector('.proc-head .badge').textContent = plural(nGrupo);
      grupo.hidden = nGrupo === 0;
      const atalho = document.querySelector(`#procIndice a[href="#${grupo.id}"]`);
      if (atalho) {
        atalho.querySelector('span').textContent = nGrupo;
        atalho.hidden = nGrupo === 0;
      }
      total += nGrupo;
    });
    $('procTotal').textContent = total;
  };

  $('procFiltro').addEventListener('click', e => {
    const b = e.target.closest('button[data-filtro]');
    if (!b) return;
    tipoAtual = b.dataset.filtro;
    aplicarFiltro();
  });

  const abrirEmpresa = async empresa => {
    $('procEmpresas').querySelectorAll('button').forEach(b => {
      b.setAttribute('aria-pressed', String(b.dataset.empresa === empresa.id));
    });
    dados = await fetch(empresa.processos).then(r => r.json());
    desenhar();
    const url = new URL(location);
    url.searchParams.set('empresa', empresa.id);
    history.replaceState(null, '', url);
  };

  fetch('dados/experiencia.json')
    .then(r => r.json())
    .then(({ empresas }) => {
      const comProcessos = empresas.filter(e => e.processos);
      // seletor de empresa só aparece quando houver mais de uma
      if (comProcessos.length > 1) {
        $('procEmpresasBloco').hidden = false;
        $('procEmpresas').innerHTML = comProcessos
          .map(e => `<button type="button" data-empresa="${e.id}" aria-pressed="false">${e.nome}</button>`).join('');
        $('procEmpresas').addEventListener('click', ev => {
          const b = ev.target.closest('button[data-empresa]');
          if (b) abrirEmpresa(comProcessos.find(e => e.id === b.dataset.empresa));
        });
      }
      const pedida = new URLSearchParams(location.search).get('empresa');
      return abrirEmpresa(comProcessos.find(e => e.id === pedida) || comProcessos[0]);
    })
    .catch(() => {
      $('procGrupos').innerHTML = '<p class="footnote">Não foi possível carregar a lista de processos.</p>';
    });
})();
