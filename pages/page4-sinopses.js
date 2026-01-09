window.Page4 = {
    init(container) {
        this.container = container;
        this.render();
    },

    render() {
        const state = window.Store.getState();
        const execState = state.executionState || { mode: 'global', selectedStoryId: null };
        const mode = state.promptMode || 'full';

        // Select Options for Stories
        const stories = state.narrativeLine.stories || [];
        const storyOptions = stories.map((s, idx) =>
            `<option value="${s.id}" ${execState.selectedStoryId === s.id ? 'selected' : ''}>História ${idx + 1} — ${s.name || "(sem nome)"}</option>`
        ).join('');

        this.container.innerHTML = `
            <div id="page-4" class="planner-page">
                <!-- Navigation / Focus Selector -->
                <div class="execution-nav" style="margin-bottom: 2rem; display: flex; gap: 1rem; align-items: center; background: var(--card-bg); padding: 1rem; border-radius: 12px; border: 1px solid var(--glass-border);">
                    <div style="display: flex; gap: 0.5rem; align-items: center;">
                        <span style="color: var(--text-dim); font-size: 0.9rem; font-weight: 600;">Foco atual:</span>
                        <div class="focus-switch" style="display: flex; background: rgba(0,0,0,0.3); border-radius: 8px; padding: 4px;">
                            <button class="focus-btn ${execState.mode === 'global' ? 'active' : ''}" data-mode="global" style="padding: 0.4rem 1rem; border: none; background: ${execState.mode === 'global' ? 'var(--accent-primary)' : 'transparent'}; color: ${execState.mode === 'global' ? 'white' : 'var(--text-dim)'}; border-radius: 6px; cursor: pointer; transition: all 0.2s;">
                                Linha Narrativa
                            </button>
                            <button class="focus-btn ${execState.mode === 'story' ? 'active' : ''}" data-mode="story" style="padding: 0.4rem 1rem; border: none; background: ${execState.mode === 'story' ? 'var(--accent-primary)' : 'transparent'}; color: ${execState.mode === 'story' ? 'white' : 'var(--text-dim)'}; border-radius: 6px; cursor: pointer; transition: all 0.2s;">
                                História Específica
                            </button>
                        </div>
                    </div>

                    ${execState.mode === 'story' ? `
                        <div class="story-selector" style="flex-grow: 1; animation: fadeIn 0.3s ease;">
                            <select id="story-select" style="width: 100%; background: rgba(255,255,255,0.05); border: 1px solid var(--glass-border); padding: 0.5rem; color: var(--text-main); border-radius: 8px; outline: none;">
                                <option value="" disabled ${!execState.selectedStoryId ? 'selected' : ''}>Selecione uma história...</option>
                                ${storyOptions}
                            </select>
                        </div>
                    ` : ''}
                </div>

                <!-- Content Area -->
                <div class="config-content" style="animation: slideIn 0.3s ease;">
                    ${execState.mode === 'global' ? this.renderGlobalFocus(state) : this.renderStoryFocus(state, execState.selectedStoryId)}
                </div>

                <!-- Prompt Action -->
                <div class="prompt-actions" style="margin-top: 3rem; border-top: 1px dashed var(--glass-border); padding-top: 2rem;">
                     <button id="btn-copy-execution-prompt" class="btn-prompt">
                        <svg viewBox="0 0 24 24" width="24" height="24">
                            <path fill="currentColor" d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/>
                        </svg>
                        <span class="btn-text">Copiar Prompt de Execução (${mode === 'summary' ? 'Resu.' : 'Comp.'})</span>
                    </button>
                </div>
            </div>
        `;

        this.bindEvents();
    },

    renderGlobalFocus(state) {
        const ctx = state.narrativeContext;
        const line = state.narrativeLine;

        return `
            <h3 style="color: var(--accent-primary); font-family: var(--font-heading); margin-bottom: 1.5rem;">Foco: Visão Global da Linha Narrativa</h3>
            <div class="context-form">
                <div class="form-group" style="grid-column: span 2;">
                    <label>Nome da Linha Narrativa</label>
                    <input type="text" id="exec-title" value="${line.title}" style="background: var(--card-bg); border: 1px solid var(--glass-border); border-radius: 8px; padding: 0.8rem; color: var(--text-main); outline: none;">
                </div>
                 <div class="form-group" style="grid-column: span 2;">
                    <label>Sinopse Global</label>
                    <textarea id="exec-sinopse" rows="3" placeholder="Resumo breve da linha narrativa...">${ctx.sinopse || ""}</textarea>
                </div>
                 <div class="form-group">
                    <label>Público-alvo</label>
                    <textarea id="exec-publicoAlvo" rows="2">${ctx.publicoAlvo}</textarea>
                </div>
                <div class="form-group">
                    <label>Persona</label>
                    <textarea id="exec-persona" rows="2">${ctx.persona}</textarea>
                </div>
                <div class="form-group">
                    <label>Produto / Projeto</label>
                    <textarea id="exec-produto" rows="2">${ctx.produto}</textarea>
                </div>
                <div class="form-group">
                    <label>Personagem / Voz</label>
                    <textarea id="exec-personagem" rows="2">${ctx.personagem}</textarea>
                </div>
                <div class="form-group">
                    <label>Aprendizagem Pretendida</label>
                    <textarea id="exec-aprendizagem" rows="2">${ctx.aprendizagemPretendida}</textarea>
                </div>
                <div class="form-group">
                    <label>Comentários Globais</label>
                    <textarea id="exec-comentarios" rows="3">${ctx.comentarios}</textarea>
                </div>
            </div>
        `;
    },

    renderStoryFocus(state, storyId) {
        if (!storyId) return `<div style="text-align:center; padding: 2rem; color: var(--text-dim);">Selecione uma história para editar.</div>`;

        const story = state.narrativeLine.stories.find(s => s.id === storyId);
        if (!story) return `<div style="color: var(--accent-error);">História não encontrada.</div>`;

        const details = state.narrativesDetail[storyId] || { demonstracao: "", transformacao: "", contribuicaoGlobal: "", comentarios: "", sinopse: "" };

        return `
            <div style="background: rgba(99, 102, 241, 0.05); padding: 1.5rem; border-radius: 12px; border: 1px solid rgba(99, 102, 241, 0.2); margin-bottom: 2rem;">
                <div class="form-group">
                    <label style="color: var(--accent-primary);">Nome da História (${story.weeks} semanas)</label>
                    <input type="text" class="story-name-edit" data-id="${story.id}" value="${story.name || ""}" placeholder="Nome da história..." style="width: 100%; background: transparent; border: none; border-bottom: 1px solid var(--accent-primary); color: var(--text-main); font-family: var(--font-heading); font-size: 1.5rem; padding: 0.5rem 0; outline: none;">
                </div>
            </div>

            <div class="context-form">
                <div class="form-group" style="grid-column: span 2;">
                    <label>Sinopse da História</label>
                    <textarea class="story-detail-input" data-field="sinopse" rows="3" placeholder="Resumo breve desta história...">${details.sinopse || ""}</textarea>
                </div>
                <div class="form-group">
                    <label>O que esta história pretende demonstrar</label>
                    <textarea class="story-detail-input" data-field="demonstracao" rows="3">${details.demonstracao}</textarea>
                </div>
                <div class="form-group">
                    <label>Transformação pretendida no público</label>
                    <textarea class="story-detail-input" data-field="transformacao" rows="3">${details.transformacao}</textarea>
                </div>
                <div class="form-group">
                    <label>Contribuição para a história global</label>
                    <textarea class="story-detail-input" data-field="contribuicaoGlobal" rows="3">${details.contribuicaoGlobal}</textarea>
                </div>
                <div class="form-group">
                    <label>Comentários específicos</label>
                    <textarea class="story-detail-input" data-field="comentarios" rows="3">${details.comentarios}</textarea>
                </div>
            </div>
        `;
    },

    bindEvents() {
        const state = window.Store.getState();

        // Focus Switches
        this.container.querySelectorAll('.focus-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const newMode = e.currentTarget.dataset.mode;
                window.Store.setState({
                    executionState: { ...state.executionState, mode: newMode }
                });
                this.render();
            });
        });

        // Story Select
        const storySelect = this.container.querySelector('#story-select');
        if (storySelect) {
            storySelect.addEventListener('change', (e) => {
                window.Store.setState({
                    executionState: { ...state.executionState, selectedStoryId: e.target.value }
                });
                this.render();
            });
        }

        // Global Fields Binding
        if (state.executionState.mode === 'global') {
            const bindGlobal = (id, obj, prop) => {
                const el = this.container.querySelector(`#${id}`);
                if (el) el.addEventListener('input', (e) => {
                    if (obj === 'narrativeLine') {
                        window.Store.setState({ narrativeLine: { ...state.narrativeLine, [prop]: e.target.value } });
                    } else {
                        window.Store.setState({ narrativeContext: { ...state.narrativeContext, [prop]: e.target.value } });
                    }
                });
            };
            bindGlobal('exec-title', 'narrativeLine', 'title');
            bindGlobal('exec-sinopse', 'narrativeContext', 'sinopse'); // Bind Sinopse
            bindGlobal('exec-publicoAlvo', 'narrativeContext', 'publicoAlvo');
            bindGlobal('exec-persona', 'narrativeContext', 'persona');
            bindGlobal('exec-produto', 'narrativeContext', 'produto');
            bindGlobal('exec-personagem', 'narrativeContext', 'personagem');
            bindGlobal('exec-aprendizagem', 'narrativeContext', 'aprendizagemPretendida');
            bindGlobal('exec-comentarios', 'narrativeContext', 'comentarios');
        }

        // Story Fields Binding
        if (state.executionState.mode === 'story') {
            const storyId = state.executionState.selectedStoryId;
            if (storyId) {
                // Name update
                this.container.querySelectorAll('.story-name-edit').forEach(input => {
                    input.addEventListener('input', (e) => {
                        const newName = e.target.value;
                        const updatedStories = state.narrativeLine.stories.map(s =>
                            s.id === storyId ? { ...s, name: newName } : s
                        );
                        window.Store.setState({
                            narrativeLine: { ...state.narrativeLine, stories: updatedStories }
                        });
                    });
                });

                // Details update
                this.container.querySelectorAll('.story-detail-input').forEach(input => {
                    input.addEventListener('input', (e) => {
                        const field = e.target.dataset.field;
                        const currentDetails = state.narrativesDetail[storyId] || {};
                        window.Store.setState({
                            narrativesDetail: {
                                ...state.narrativesDetail,
                                [storyId]: { ...currentDetails, [field]: e.target.value }
                            }
                        });
                    });
                });
            }
        }

        // Copy Prompt
        const btnCopy = this.container.querySelector('#btn-copy-execution-prompt');
        if (btnCopy) {
            btnCopy.addEventListener('click', () => this.generateAndCopyPrompt());
        }
    },

    generateAndCopyPrompt() {
        const state = window.Store.getState();
        const mode = state.promptMode || 'full';
        const execState = state.executionState;

        // 1. Base Prompt (Unified Logic with Page 3)
        let baseText = "";
        if (mode === 'full') {
            baseText = window.PromptBuilder.build(state, true); // Ensure this returns clean text
        } else {
            const summary = state.narrativeContext.summaryInput?.trim();
            baseText = summary
                ? `${summary}\n\n---\n\nContinuação do planeamento narrativo:\n\n`
                : "Continuação do planeamento narrativo:\n\n";
        }

        // 2. Append accumulated context up to Page 3 (Narratives definitions)
        let contextSoFar = baseText;

        // Append Stories Summary (Page 3 Data)
        let p3Text = "\nDefinição das narrativas (Estado Atual):\n";
        const details = state.narrativesDetail || {};
        const getVal = (val) => val?.trim() || "informação em falta";

        state.narrativeLine.stories.forEach((story, idx) => {
            const d = details[story.id] || {};
            p3Text += `\nNarrativa ${idx + 1}: ${story.name || "(sem nome)"} (${story.weeks} semanas)
Sinopse: ${getVal(d.sinopse)}
Demonstração: ${getVal(d.demonstracao)}
Transformação: ${getVal(d.transformacao)}
Contribuição: ${getVal(d.contribuicaoGlobal)}
Comentários: ${getVal(d.comentarios)}\n`;
        });

        contextSoFar += p3Text + "\n---\n\n";

        // 3. Append Specific Focus Block
        let finalPrompt = contextSoFar;

        if (execState.mode === 'global') {
            finalPrompt += `Foco atual: Linha Narrativa

Pretendo agora trabalhar a linha narrativa como um todo.
Com base em tudo o que foi definido até agora, ajuda-me a:
- analisar a coerência global da linha narrativa,
- identificar lacunas ou redundâncias,
- sugerir ajustes de alto nível,
- reforçar a progressão ao longo do ano.
- PREENCHER QUAISQUER CAMPOS com 'informação em falta', sugerindo conteúdo coerente.

Informação atual da linha narrativa:
Nome: ${getVal(state.narrativeLine.title)}
Sinopse Global: ${getVal(state.narrativeContext.sinopse)}
Público-alvo: ${getVal(state.narrativeContext.publicoAlvo)}
Persona: ${getVal(state.narrativeContext.persona)}
Produto: ${getVal(state.narrativeContext.produto)}
Voz: ${getVal(state.narrativeContext.personagem)}
Aprendizagem: ${getVal(state.narrativeContext.aprendizagemPretendida)}
Comentários: ${getVal(state.narrativeContext.comentarios)}`;

        } else if (execState.mode === 'story') {
            const sId = execState.selectedStoryId;
            const story = state.narrativeLine.stories.find(s => s.id === sId);
            const d = details[sId] || {};

            if (story) {
                finalPrompt += `Foco atual: História específica

História ${story.name || "(sem nome)"}, ${story.weeks} semanas

Pretendo agora trabalhar esta história em detalhe.
Com base em tudo o que foi definido até agora, ajuda-me a:
- definir uma sinopse sólida se estiver em falta,
- aprofundar o objetivo desta história,
- clarificar a transformação pretendida,
- alinhar esta história com a narrativa anual.
- PREENCHER QUAISQUER CAMPOS com 'informação em falta'.

Informação atual da história:
Sinopse: ${getVal(d.sinopse)}
Demonstração: ${getVal(d.demonstracao)}
Transformação: ${getVal(d.transformacao)}
Contribuição: ${getVal(d.contribuicaoGlobal)}
Comentários: ${getVal(d.comentarios)}`;
            } else {
                finalPrompt += "\nERRO: História não selecionada.";
            }
        }

        if (finalPrompt.includes("informação em falta")) {
            finalPrompt += "\n\nInstrução final:\n";
            finalPrompt += "- Propor nomes concretos e sugestivos caso a Linha Narrativa ou as Histórias tenham nomes genéricos (ex: \"História 1\", \"Narrativa sem nome\").\n";
            finalPrompt += "- Agora quero que preenchas os campos que tem informação em falta. Podes começar a preencher agora.";
        }

        navigator.clipboard.writeText(finalPrompt).then(() => {
            const btn = this.container.querySelector('#btn-copy-execution-prompt');
            const btnText = btn.querySelector('.btn-text');
            const originalText = btnText.textContent;
            btnText.textContent = "Copiado!";
            btn.classList.add('btn-success-temporary');
            setTimeout(() => {
                btnText.textContent = originalText;
                btn.classList.remove('btn-success-temporary');
            }, 2000);
        });
    }
};
