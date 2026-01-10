# Arquitetura Técnica — Snowflake Planner

Este documento descreve como a aplicação está programada, focando-se no motor global e na lógica específica das páginas.

## 1. O Core (Lógica Central)

A aplicação segue uma arquitetura modular "Vanilla First", sem dependências externas.

### Store (`core/store.js`)
Gere o estado único da aplicação.
- **Persistência:** Utiliza `localStorage` sob a chave `snowflake_planner_v1`.
- **Reatividade:** Emite um evento `state-changed` sempre que o estado é atualizado, permitindo que componentes reajam a mudanças.
- **Métodos:** `getState()`, `setState()` (merge parcial) e `replaceState()` (importação total).

### Router (`core/router.js`)
Controla a navegação entre as 5 páginas do planeador.
- **Mapeamento:** Liga `pageId` aos objetos globais (ex: `window.Page1`).
- **Ciclo de Vida:** Chama `.init()` no objeto da página ao navegar, passando o contentor DOM.

### PromptBuilder (`core/promptBuilder.js`)
O motor que agrega todos os dados do formulário e os transforma num prompt estruturado. Implementa a hierarquia de contexto solicitada.

---

## 2. Programação da Página 5 (Posts) — `pages/page5-posts.js`

A Página 5 é o componente mais dinâmico da aplicação.

### Lógica de Visualização Condicional
A página implementa o conceito de "Foco Progressivo":
- **`syncAllPosts()`**: Garante que o número de posts na memória corresponde sempre ao número de semanas definido na Página 1 para a história ativa.
- **Renderização da Descrição:** As caixas de "Conteúdo Final" e os respetivos botões de cópia só são injetados no HTML se `isStoryComplete` for verdadeiro (todos os posts com título e sinopse preenchidos).

### Otimização de Performance (Input)
Para evitar a perda de foco ao digitar:
- O listener de `input` atualiza o estado (`Store.setState`).
- O `render()` completo (que reconstrói o DOM) só é disparado quando o estado de completude muda.
- Em alterações normais de texto, apenas o `updateStatusUI()` é chamado para atualizar o distintivo de status via seletores cirúrgicos.

### Gerador de Prompts (3 Níveis)
Implementado via `generateAndCopyPostPrompt`:
1. **Contexto Global:** Puxa dados da `narrativeLine` e `narrativeContext`.
2. **Contexto Intermédio:** Filtra a história ativa via `selectedStoryId`.
3. **Contexto Imediato:** Extrai o título, sinopse e (opcionalmente) o conteúdo já decidido do post.

---

## 3. PWA e Offline (`sw.js`)

A aplicação funciona como uma PWA instalável:
- **Estratégia de Cache:** "Cache-First" para assets estáticos.
- **Manifest:** Define o comportamento *standalone* e as cores da marca.
- **Atualização:** Incrementar o `CACHE_NAME` no `sw.js` força o browser a atualizar os recursos (ex: quando o ícone muda).

## 4. Estilos e UX (`style.css`)

- **Design System:** Baseado em variáveis CSS (`--accent-primary`, `--card-bg`).
- **Glassmorphism:** Uso intensivo de `backdrop-filter: blur` e transparências.
- **Animações:** `keyframes` simples para transições suaves entre páginas e estados.
