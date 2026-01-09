window.Page2 = {
    init(container) {
        this.container = container;
        this.render();
    },

    render() {
        const state = Store.getState();
        const summary = this.getSummaryHtml(state);

        this.container.innerHTML = `
            <div id="page-2" class="planner-page">
                <div class="page-nav">
                    <button class="btn-ghost" data-link="page1">
                        <svg viewBox="0 0 24 24" width="20" height="20">
                            <path fill="currentColor" d="M15.41 16.59L10.83 12l4.58-4.59L14 6l-6 6 6 6 1.41-1.41z"/>
                        </svg>
                        Voltar à Estrutura
                    </button>
                </div>

                <section class="summary-block">
                    <h3>Resumo da Linha Narrativa</h3>
                    <div id="narrative-summary-text" class="summary-text">${summary}</div>
                </section>

                <section class="context-form">
                    <div class="form-group">
                        <label>Público-alvo</label>
                        <textarea id="ctx-publicoAlvo" rows="2" placeholder="Quem vai ler ou ouvir esta narrativa?">${state.narrativeContext.publicoAlvo}</textarea>
                    </div>
                    <div class="form-group">
                        <label>Persona</label>
                        <textarea id="ctx-persona" rows="2" placeholder="Personificação do público ideal...">${state.narrativeContext.persona}</textarea>
                    </div>
                    <div class="form-group">
                        <label>Produto ou projeto promovido</label>
                        <textarea id="ctx-produto" rows="2" placeholder="O que está a ser vendido ou comunicado?">${state.narrativeContext.produto}</textarea>
                    </div>
                    <div class="form-group">
                        <label>A minha personagem (voz/identidade)</label>
                        <textarea id="ctx-personagem" rows="2" placeholder="Qual é a tua voz nesta narrativa?">${state.narrativeContext.personagem}</textarea>
                    </div>
                    <div class="form-group">
                        <label>O que o público deve aprender da minha personagem</label>
                        <textarea id="ctx-aprendizagem" rows="2" placeholder="Qual é a ideia chave sobre ti?">${state.narrativeContext.aprendizagemPretendida}</textarea>
                    </div>
                    <div class="form-group">
                        <label>Comentários adicionais</label>
                        <textarea id="ctx-comentarios" rows="3" placeholder="Contexto extra para o ChatGPT...">${state.narrativeContext.comentarios}</textarea>
                    </div>
                </section>

                <div class="prompt-actions">
                    <button id="btn-copy-prompt" class="btn-prompt">
                        <svg viewBox="0 0 24 24" width="24" height="24">
                            <path fill="currentColor" d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/>
                        </svg>
                        <span class="btn-text">Copiar Prompt para ChatGPT</span>
                    </button>
                </div>
                </div>
            </div>
        `;

        this.bindEvents();
    },

    getSummaryHtml(state) {
        const title = state.narrativeLine.title || "(Linha sem nome)";
        const totalWeeks = state.narrativeLine.config.totalTarget;
        const numStories = state.narrativeLine.stories.length;
        const storiesList = state.narrativeLine.stories.map((s, idx) => `- História ${idx + 1}: ${s.name || "(sem nome)"}, duração ${s.weeks} semanas`).join('<br>');

        return `
            <div style="opacity: 0.8; font-size: 0.9em; margin-bottom: 15px;">
                <strong>Contexto:</strong> Construção de linha narrativa anual contínua.<br>
                <strong>Nome:</strong> ${title}<br>
                <strong>Estrutura:</strong> ${totalWeeks} semanas, ${numStories} histórias.
            </div>
            <div style="border-top: 1px solid rgba(255,255,255,0.1); padding-top: 15px;">
                ${storiesList}
            </div>
        `;
    },

    bindEvents() {
        const state = Store.getState();

        const inputs = [
            { id: 'ctx-publicoAlvo', prop: 'publicoAlvo' },
            { id: 'ctx-persona', prop: 'persona' },
            { id: 'ctx-produto', prop: 'produto' },
            { id: 'ctx-personagem', prop: 'personagem' },
            { id: 'ctx-aprendizagem', prop: 'aprendizagemPretendida' },
            { id: 'ctx-comentarios', prop: 'comentarios' }
        ];

        inputs.forEach(input => {
            this.container.querySelector(`#${input.id}`).addEventListener('input', (e) => {
                Store.setState({ narrativeContext: { ...state.narrativeContext, [input.prop]: e.target.value } });
            });
        });

        this.container.querySelector('#btn-copy-prompt').addEventListener('click', () => {
            const prompt = PromptBuilder.build(Store.getState());
            navigator.clipboard.writeText(prompt).then(() => {
                const btn = this.container.querySelector('#btn-copy-prompt');
                const btnText = btn.querySelector('.btn-text');
                const originalText = btnText.textContent;
                btnText.textContent = "Prompt Copiado!";
                btn.classList.add('btn-success-temporary');
                setTimeout(() => {
                    btnText.textContent = originalText;
                    btn.classList.remove('btn-success-temporary');
                }, 2000);
            });
        });

        this.container.querySelector('[data-link]').addEventListener('click', (e) => {
            window.Router.goToPage(e.currentTarget.dataset.link);
        });
    }
};
