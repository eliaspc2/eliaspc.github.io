window.Page3 = {
    init(container) {
        this.container = container;
        this.render();
    },

    render() {
        const globalState = window.Store.getState();
        const active = window.Store.getActiveNarrative();
        if (!active) return;

        const mode = active.promptMode || 'full';
        const summaryText = active.context.summaryInput || "";

        this.container.innerHTML = `
            <div id="page-3" class="planner-page">
                <div class="page-header-actions" style="display: flex; justify-content: flex-end; margin-bottom: 1rem;">
                    <button id="btn-toggle-mode" class="btn-ghost ${mode === 'summary' ? 'active-mode' : ''}" style="border-color: ${mode === 'summary' ? 'var(--accent-primary)' : 'var(--glass-border)'}">
                        ${mode === 'summary' ? 'Modo: Resumido Ativo' : 'Inserir prompt resumido'}
                    </button>
                </div>

                ${mode === 'summary' ? `
                    <div class="summary-input-container" style="width: 100%; margin-bottom: 3rem; animation: fadeIn 0.3s ease;">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.8rem;">
                            <label style="color: var(--accent-primary); font-size: 0.9rem;"> Cole aqui o resumo fornecido pelo ChatGPT:</label>
                            <button id="btn-copy-base-prompt" class="btn-ghost" style="font-size: 0.8rem; padding: 0.3rem 0.8rem; height: auto;">
                                <svg viewBox="0 0 24 24" width="14" height="14" style="margin-right: 6px; opacity: 0.7;">
                                    <path fill="currentColor" d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/>
                                </svg>
                                Copiar Prompt Anterior (P1+P2)
                            </button>
                        </div>
                        <textarea id="summary-input" rows="6" class="context-input" style="width: 100%; border: 1px solid var(--glass-border); background: rgba(0,0,0,0.2); border-radius: 8px; padding: 1rem; color: var(--text-main); font-family: inherit;" placeholder="Resumo do contexto anterior...">${summaryText}</textarea>
                    </div>
                ` : ''}

                <div class="intro-block" style="margin-bottom: 3rem; text-align: center; opacity: 0.8;">
                    <p>Agora vamos definir o papel de cada narrativa dentro da história do ano.<br>
                    Cada narrativa contribui para demonstrar algo específico ao longo do percurso anual.</p>
                </div>

                <div id="narratives-container"></div>

                <div class="prompt-actions" style="margin-top: 4rem;">
                    <button id="btn-copy-final-prompt" class="btn-prompt">
                        <svg viewBox="0 0 24 24" width="24" height="24">
                            <path fill="currentColor" d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/>
                        </svg>
                        <span class="btn-text">Copiar Prompt ${mode === 'summary' ? '(Resumido)' : '(Completo)'} para ChatGPT</span>
                    </button>
                </div>
            </div>
        `;

        this.renderNarratives(active);
        this.bindEvents(active, globalState);
    },

    renderNarratives(active) {
        const container = this.container.querySelector('#narratives-container');
        const details = active.narrativesDetail || {};

        active.structure.stories.forEach((story, index) => {
            const detail = details[story.id] || { demonstracao: "", transformacao: "", contribuicaoGlobal: "", comentarios: "" };

            const card = document.createElement('div');
            card.className = 'narrative-detail-card';
            card.style.cssText = `
                background: rgba(255, 255, 255, 0.02);
                border: 1px solid var(--glass-border);
                border-radius: 12px;
                padding: 1.5rem;
                margin-bottom: 2rem;
            `;

            card.innerHTML = `
                <div style="display: flex; gap: 1rem; align-items: center; margin-bottom: 1.5rem;">
                   <span style="color: var(--accent-primary); font-family: var(--font-heading); font-weight: 700; font-size: 1.1rem; min-width: 100px;">Narrativa ${index + 1}:</span>
                   <input type="text" class="story-title-input" data-id="${story.id}" value="${story.name}" placeholder="Nome da história..." 
                          style="flex-grow: 1; background: rgba(255,255,255,0.05); border: 1px solid var(--glass-border); border-radius: 8px; padding: 0.5rem 1rem; color: var(--text-main); font-family: var(--font-heading); font-size: 1.1rem; outline: none;">
                   <span style="color: var(--text-dim); font-size: 0.9rem; white-space: nowrap;">(${story.weeks} semanas)</span>
                </div>
                
                <div class="context-form" style="margin-bottom: 0;">
                    <div class="form-group">
                        <label>O que esta narrativa pretende demonstrar</label>
                        <textarea data-id="${story.id}" data-field="demonstracao" rows="2" placeholder="O ponto principal desta história...">${detail.demonstracao}</textarea>
                    </div>
                    <div class="form-group">
                        <label>Que ideia, transformação ou perceção deve ficar clara</label>
                        <textarea data-id="${story.id}" data-field="transformacao" rows="2" placeholder="O impacto no público...">${detail.transformacao}</textarea>
                    </div>
                    <div class="form-group">
                        <label>Contribuição para a história global</label>
                        <textarea data-id="${story.id}" data-field="contribuicaoGlobal" rows="2" placeholder="Como isto liga ao todo...">${detail.contribuicaoGlobal}</textarea>
                    </div>
                    <div class="form-group">
                        <label>Comentários específicos</label>
                        <textarea data-id="${story.id}" data-field="comentarios" rows="2" placeholder="Notas extra...">${detail.comentarios}</textarea>
                    </div>
                </div>
            `;
            container.appendChild(card);
        });
    },

    bindEvents(active, globalState) {
        // Edit Story Titles
        this.container.querySelectorAll('.story-title-input').forEach(input => {
            input.addEventListener('input', (e) => {
                const id = e.target.dataset.id;
                const stories = [...active.structure.stories];
                const storyIndex = stories.findIndex(s => s.id === id);
                if (storyIndex !== -1) {
                    stories[storyIndex].name = e.target.value;
                    window.Store.setState({ narrativeLine: { stories } });
                }
            });
        });

        // Toggle Prompt Mode
        this.container.querySelector('#btn-toggle-mode').addEventListener('click', () => {
            const newState = active.promptMode === 'summary' ? 'full' : 'summary';
            window.Store.setState({ promptMode: newState });
            this.render();
        });

        // Summary Input
        const summaryInput = this.container.querySelector('#summary-input');
        if (summaryInput) {
            summaryInput.addEventListener('input', (e) => {
                window.Store.setState({
                    narrativeContext: {
                        ...active.context,
                        summaryInput: e.target.value
                    }
                });
            });
        }

        // Textareas inputs
        this.container.querySelectorAll('textarea[data-id]').forEach(area => {
            area.addEventListener('input', (e) => {
                const id = e.target.dataset.id;
                const field = e.target.dataset.field;
                const currentDetail = active.narrativesDetail[id] || {};

                window.Store.setState({
                    narrativesDetail: {
                        ...active.narrativesDetail,
                        [id]: { ...currentDetail, [field]: e.target.value }
                    }
                });
            });
        });

        // Copy Base Prompt Button
        const btnCopyBase = this.container.querySelector('#btn-copy-base-prompt');
        if (btnCopyBase) {
            btnCopyBase.addEventListener('click', () => {
                let basePrompt = window.PromptBuilder.build(window.Store.getState(), true);
                basePrompt += "\n\nInstrução final:\nEste prompt está a ficar muito grande. Preciso que faças um resumo do mesmo, mantendo a informação essencial.";
                navigator.clipboard.writeText(basePrompt).then(() => {
                    const originalHTML = btnCopyBase.innerHTML;
                    btnCopyBase.innerHTML = `
                            <svg viewBox="0 0 24 24" width="14" height="14" style="margin-right: 6px; opacity: 0.7;">
                                <path fill="currentColor" d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                            </svg>
                            Copiado!
                    `;
                    btnCopyBase.classList.add("btn-success-temporary-small");
                    setTimeout(() => {
                        btnCopyBase.innerHTML = originalHTML;
                        btnCopyBase.classList.remove("btn-success-temporary-small");
                    }, 2000);
                });
            });
        }

        // Copy Prompt
        this.container.querySelector('#btn-copy-final-prompt').addEventListener('click', () => {
            this.copyPrompt();
        });
    },

    copyPrompt() {
        const globalState = window.Store.getState();
        const active = window.Store.getActiveNarrative();
        const mode = active.promptMode;

        let baseText = "";

        if (mode === 'full') {
            baseText = window.PromptBuilder.build(globalState, true);
            baseText += "\n\n---\n\n";
        } else {
            const summary = active.context.summaryInput?.trim();
            if (summary) {
                baseText = `${summary}\n\n---\n\nContinuação do planeamento narrativo:\n\n`;
            } else {
                baseText = "Continuação do planeamento narrativo (Contexto Resumido não fornecido):\n\n";
            }
        }

        let p3Text = "Definição das narrativas que compõem a história do ano:\n\n";
        const details = active.narrativesDetail || {};
        const getVal = (val) => val?.trim() || "informação em falta";

        active.structure.stories.forEach((story, idx) => {
            const d = details[story.id] || {};
            p3Text += `Narrativa ${idx + 1} — ${story.name || "(sem nome)"}, ${story.weeks} semanas
O que pretende demonstrar:
${getVal(d.demonstracao)}

Transformação pretendida no público:
${getVal(d.transformacao)}

Contribuição para a narrativa anual:
${getVal(d.contribuicaoGlobal)}

Comentários:
${getVal(d.comentarios)}

`;
        });

        let finalPrompt = baseText + p3Text;

        if (finalPrompt.includes("informação em falta")) {
            finalPrompt += "\nInstrução final:\n";
            finalPrompt += "- Propor nomes concretos e sugestivos caso a Linha Narrativa ou as Histórias tenham nomes genéricos (ex: \"História 1\", \"Narrativa sem nome\").\n";
            finalPrompt += "- Agora quero que preenchas os campos que tem informação em falta. Podes começar a preencher agora.";
        }

        navigator.clipboard.writeText(finalPrompt).then(() => {
            const btn = this.container.querySelector('#btn-copy-final-prompt');
            const btnText = btn.querySelector('.btn-text');
            const originalText = btnText.textContent;
            btnText.textContent = "Prompt Copiado!";
            btn.classList.add('btn-success-temporary');
            setTimeout(() => {
                btnText.textContent = originalText;
                btn.classList.remove('btn-success-temporary');
            }, 2000);
        });
    }
};
