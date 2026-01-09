window.Page1 = {
    init(container) {
        this.container = container;
        this.render();
    },

    render() {
        const state = Store.getState();
        const { used, remaining } = Calculations.calculateTotals(state);

        this.container.innerHTML = `
            <div id="page-1" class="planner-page">
                <section class="setup-block">
                    <h2 class="setup-title">Como queres estruturar a tua narrativa?</h2>
                    <div class="setup-options">
                        <label class="setup-option">
                            <input type="radio" name="setupMode" value="manual" ${state.narrativeLine.setupMode === 'manual' ? 'checked' : ''}>
                            <div class="option-content">
                                <span class="option-label">Manual</span>
                                <span class="option-desc">Tu defines cada história</span>
                            </div>
                        </label>
                        <label class="setup-option">
                            <input type="radio" name="setupMode" value="byStories" ${state.narrativeLine.setupMode === 'byStories' ? 'checked' : ''}>
                            <div class="option-content">
                                <span class="option-label">Por nº de histórias</span>
                                <span class="option-desc">Divide as semanas</span>
                            </div>
                        </label>
                        <label class="setup-option">
                            <input type="radio" name="setupMode" value="byWeeks" ${state.narrativeLine.setupMode === 'byWeeks' ? 'checked' : ''}>
                            <div class="option-content">
                                <span class="option-label">Por duração fixa</span>
                                <span class="option-desc">Semanas por história</span>
                            </div>
                        </label>
                    </div>

                    <div id="setup-config-panel" class="setup-config-panel ${state.narrativeLine.setupMode === 'manual' ? 'hidden' : ''}">
                        <div id="config-byStories" class="config-group ${state.narrativeLine.setupMode !== 'byStories' ? 'hidden' : ''}">
                            <label>Total de histórias:</label>
                            <div class="input-with-button">
                                <input type="number" id="input-totalStories" min="1" max="52" value="${state.narrativeLine.setupConfig.totalStories}">
                                <button id="btn-generate-stories" class="btn-small">Gerar</button>
                            </div>
                        </div>
                        <div id="config-byWeeks" class="config-group ${state.narrativeLine.setupMode !== 'byWeeks' ? 'hidden' : ''}">
                            <label>Semanas por história:</label>
                            <div class="input-with-button">
                                <input type="number" id="input-fixedWeeks" min="1" max="52" value="${state.narrativeLine.setupConfig.fixedWeeks}">
                                <button id="btn-generate-weeks" class="btn-small">Gerar</button>
                            </div>
                        </div>
                    </div>
                </section>

                <div id="stories-list" class="stories-list"></div>

                <div class="page-actions">
                    <button id="add-story" class="btn-add ${remaining <= 0 ? 'hidden' : ''}">
                        <svg viewBox="0 0 24 24" width="24" height="24">
                            <path fill="currentColor" d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" />
                        </svg>
                        Adicionar História
                    </button>
                </div>
            </div>
        `;

        this.renderStories();
        this.bindEvents();
    },

    renderStories() {
        const storiesList = this.container.querySelector('#stories-list');
        const state = Store.getState();

        storiesList.innerHTML = '';
        state.narrativeLine.stories.forEach((story, index) => {
            const card = document.createElement('div');
            card.className = 'story-card';
            card.innerHTML = `
                <div class="story-main">
                    <span class="typology-tag">${Calculations.getTipologia(story.weeks)}</span>
                    <input type="text" class="story-name-input" value="${story.name}" placeholder="Nome da história..." data-index="${index}">
                </div>
                <div class="story-weeks-control">
                    <input type="number" class="weeks-input" value="${story.weeks}" min="1" data-index="${index}">
                    <span class="weeks-label">semanas</span>
                </div>
                <button class="btn-remove" data-index="${index}">
                    <svg viewBox="0 0 24 24" width="20" height="20">
                        <path fill="currentColor" d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                    </svg>
                </button>
            `;
            storiesList.appendChild(card);
        });
    },

    bindEvents() {
        // Setup Mode Switches
        this.container.querySelectorAll('input[name="setupMode"]').forEach(radio => {
            radio.addEventListener('change', (e) => {
                Store.setState({ narrativeLine: { setupMode: e.target.value } });
                this.render();
            });
        });

        // Config Inputs
        const getSetupConfig = () => Store.getState().narrativeLine.setupConfig;

        this.container.querySelector('#input-totalStories')?.addEventListener('input', (e) => {
            const val = parseInt(e.target.value) || 1;
            Store.setState({ narrativeLine: { setupConfig: { ...getSetupConfig(), totalStories: val } } });
        });

        this.container.querySelector('#input-fixedWeeks')?.addEventListener('input', (e) => {
            const val = parseInt(e.target.value) || 1;
            Store.setState({ narrativeLine: { setupConfig: { ...getSetupConfig(), fixedWeeks: val } } });
        });

        // Story Inputs
        this.container.querySelectorAll('.story-name-input').forEach(input => {
            input.addEventListener('input', (e) => {
                const index = parseInt(e.target.dataset.index);
                const stories = [...Store.getState().narrativeLine.stories];
                stories[index].name = e.target.value;
                Store.setState({ narrativeLine: { stories } });
            });
        });

        this.container.querySelectorAll('.weeks-input').forEach(input => {
            input.addEventListener('input', (e) => {
                const index = parseInt(e.target.dataset.index);
                const stories = [...Store.getState().narrativeLine.stories];
                let val = parseInt(e.target.value) || 1;
                stories[index].weeks = Math.max(1, val);
                Store.setState({ narrativeLine: { stories } });
                this.render();
            });
        });

        // Add/Remove
        this.container.querySelector('#add-story')?.addEventListener('click', () => {
            const currentStories = Store.getState().narrativeLine.stories;
            const stories = [...currentStories, { id: crypto.randomUUID(), name: "", weeks: 1 }];
            Store.setState({ narrativeLine: { stories } });
            this.render();
            const inputs = this.container.querySelectorAll('.story-name-input');
            if (inputs.length > 0) inputs[inputs.length - 1].focus();
        });

        this.container.querySelectorAll('.btn-remove').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = parseInt(e.currentTarget.dataset.index);
                const stories = Store.getState().narrativeLine.stories.filter((_, i) => i !== index);
                Store.setState({ narrativeLine: { stories } });
                this.render();
            });
        });

        // Generators
        this.container.querySelector('#btn-generate-stories')?.addEventListener('click', () => {
            const state = Store.getState();
            const target = state.narrativeLine.config.totalTarget;
            const count = state.narrativeLine.setupConfig.totalStories;
            const base = Math.floor(target / count);
            const extra = target % count;
            const stories = Array.from({ length: count }, (_, i) => ({
                id: crypto.randomUUID(),
                name: `História ${i + 1}`,
                weeks: i < extra ? base + 1 : base
            }));
            Store.setState({ narrativeLine: { stories } });
            this.render();
        });

        this.container.querySelector('#btn-generate-weeks')?.addEventListener('click', () => {
            const state = Store.getState();
            const target = state.narrativeLine.config.totalTarget;
            const weeksPer = state.narrativeLine.setupConfig.fixedWeeks;
            const count = Math.floor(target / weeksPer);
            const extra = target % weeksPer;
            const stories = Array.from({ length: count }, (_, i) => ({
                id: crypto.randomUUID(),
                name: `História ${i + 1}`,
                weeks: weeksPer
            }));
            if (extra > 0) stories.push({ id: crypto.randomUUID(), name: "Reserva", weeks: extra });
            Store.setState({ narrativeLine: { stories } });
            this.render();
        });

        // Navigation
        this.container.querySelector('[data-link="page2"]')?.addEventListener('click', () => {
            window.Router.goToPage('page2');
        });
    }
};
