const routes = {
    get page1() { return window.Page1; },
    get page2() { return window.Page2; },
    get page3() { return window.Page3; },
    get page4() { return window.Page4; },
    get page5() { return window.Page5; }
};

window.Router = {
    init() {
        const state = Store.getState();
        this.goToPage(state.currentPage || 'page1');

        document.querySelectorAll('[data-link]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const pageId = e.currentTarget.getAttribute('data-link');
                this.goToPage(pageId);
            });
        });
    },

    goToPage(pageId) {
        if (!routes[pageId]) return;

        const globalState = Store.getState();
        const completeness = Calculations.checkCompleteness(globalState);

        // Allow navigation
        Store.setState({ currentPage: pageId });
        this.renderCurrentPage();
        this.updateNavUI(pageId);
        window.scrollTo(0, 0);
    },

    renderCurrentPage() {
        const globalState = Store.getState();
        const appView = document.getElementById('app-view');
        if (!appView) return;

        appView.innerHTML = '';

        try {
            const page = routes[globalState.currentPage];
            if (page && page.init) {
                page.init(appView);
            } else {
                appView.innerHTML = `<div style="text-align:center; padding: 2rem; color: #ef4444;">Página não encontrada: ${globalState.currentPage}</div>`;
            }
        } catch (err) {
            console.error("Erro ao renderizar página:", err);
            appView.innerHTML = `
                <div style="text-align:center; padding: 2rem; border: 1px solid #ef4444; border-radius: 8px; background: rgba(239, 68, 68, 0.1);">
                    <h3 style="color: #ef4444; margin-bottom: 1rem;">Ocorreu um erro ao carregar esta página.</h3>
                    <p style="color: #ccc; margin-bottom: 1rem;">${err.message}</p>
                    <button onclick="localStorage.removeItem('snowflake_state'); location.reload();" 
                            style="background: #ef4444; color: white; border: none; padding: 0.5rem 1rem; border-radius: 6px; cursor: pointer;">
                        Reset Aplicação (Perder Dados)
                    </button>
                </div>
            `;
        }
    },

    updateNavUI(pageId) {
        const globalState = Store.getState();
        const completeness = Calculations.checkCompleteness(globalState);

        document.querySelectorAll('.nav-item').forEach(item => {
            const link = item.getAttribute('data-link');
            if (!link) return;

            const isActive = link === pageId;
            const isCompleted = completeness[link];

            let isLocked = false;
            if (link === 'page2' && !completeness.page1) isLocked = true;
            if (link === 'page3' && (!completeness.page1 || !completeness.page2)) isLocked = true;
            if (link === 'page4' && (!completeness.page1 || !completeness.page2 || !completeness.page3)) isLocked = true;
            if (link === 'page5' && (!completeness.page1 || !completeness.page2 || !completeness.page3 || !completeness.page4)) isLocked = true;

            item.classList.remove('active', 'completed', 'locked');

            if (isActive) {
                item.classList.add('active');
            } else if (isCompleted) {
                item.classList.add('completed');
            } else if (isLocked) {
                item.classList.add('locked');
            }
        });
    }
};
