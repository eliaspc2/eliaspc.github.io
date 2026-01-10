# Guia de Desenvolvimento

Este guia destina-se a quem deseja manter ou expandir o Snowflake Planner.

## Como adicionar uma nova Página

1. Crie o ficheiro em `/pages/[nome].js`.
2. Defina o objeto global:
   ```javascript
   window.PageX = {
       init(container) {
           this.container = container;
           this.render();
       },
       render() {
           this.container.innerHTML = "<h1>Nova Página</h1>";
       }
   };
   ```
3. Registe a página no `core/router.js`.
4. Adicione o botão correspondente no `index.html`.

## Gerir o Estado

Sempre que precisar de guardar um novo dado:
1. Adicione a chave padrão no `core/store.js` (dentro de `initialState`).
2. Utilize `window.Store.setState({ suaChave: valor })` para atualizar.
3. Se quiser que a UI mude automaticamente, ouça o evento:
   ```javascript
   window.addEventListener('state-changed', (e) => {
       // Reagir ao novo estado e.detail
   });
   ```

## Ativos e Ícones

- Para mudar o ícone PWA, substitua os ficheiros em `/icons`.
- **Importante:** Após mudar ícones ou ficheiros estáticos, altere a versão do cache em `sw.js` (ex: `snowflake-v2` para `snowflake-v3`) para que os utilizadores vejam as mudanças.

## Markdown Parser

A lógica de exportação e importação de ficheiros `.md` reside em `app.js`. Se adicionar novos campos às páginas, deve atualizar os métodos de exportação e o parser de importação nesse ficheiro para garantir que nada se perde.
