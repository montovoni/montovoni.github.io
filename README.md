## Como publicar

1. Crie um repositório no GitHub, por exemplo `montovoni.github.io` (esse nome específico publica direto na raiz do seu usuário) ou qualquer outro nome, como `portfolio`.
2. Suba estes 3 arquivos (`index.html`, `style.css`, `script.js`) para a raiz do repositório.
3. Em alguns minutos o site fica no ar em `https://SEU-USUARIO.github.io`.

## Estrutura

- `index.html` - seções (Sobre, Stack, Experiência, Portfólio, Contato)
- `processos.html` + `processos.js` - processos fechados por empresa, com filtro por tipo e atalhos por módulo
- `dados/experiencia.json` - empresas, cargos e destaques (a seção Experiência é montada a partir dele)
- `dados/processos-tron.json` - processos da Tron Informática (número e tipo, agrupados por projeto e módulo)
- `style.css` - tema escuro
- `script.js` - menu mobile, animação ao rolar, seção Experiência e cálculo de períodos

As páginas leem os arquivos de `dados/` com `fetch`, então precisam ser abertas por um servidor
(GitHub Pages ou `py -m http.server`), não direto pelo arquivo.

## Editar conteúdo

**Nova empresa:** acrescente uma entrada no início de `empresas` em `dados/experiencia.json` e
preencha `fim` (AAAA-MM) e o `fim` do último cargo da empresa anterior. Durações, "hoje", o cargo
atual e os anos de carreira são calculados pelas datas.

**Processos de outra empresa:** crie `dados/processos-<empresa>.json` no mesmo formato do arquivo da
Tron (`link` com `{id}` no lugar do número) e informe o caminho em `processos` na empresa. Com mais
de uma empresa, a página de processos mostra um seletor de empresa.

Os textos e links de contato estão no `index.html`. Os números da seção `#portfolio` foram levantados
do histórico de tarefas e apontamentos de horas da Tron; para atualizar, troque os valores no HTML.
