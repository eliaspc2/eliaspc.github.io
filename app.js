// Register Service Worker for PWA
if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("./sw.js")
            .then(reg => console.log("[Service Worker] Registered", reg))
            .catch(err => console.log("[Service Worker] Registration failed", err));
    });

    // 5) Forçar refresh automático quando há nova versão
    navigator.serviceWorker.addEventListener("controllerchange", () => {
        window.location.reload();
    });
}

// App Initialization
window.addEventListener('DOMContentLoaded', () => {
    // 1. Initialize data
    window.Store.init();

    // 2. Setup Global Stats & Title logic (Shared Header)
    initGlobalUI();

    // 3. Initialize Router
    window.Router.init();
});

function initGlobalUI() {
    const titleInput = document.getElementById('line-title');
    const totalTargetInput = document.getElementById('total-target-input');
    const clearBtn = document.getElementById('btn-clear-project');
    const exportBtn = document.getElementById('btn-export-json');
    const exportMdBtn = document.getElementById('btn-export-md');
    const importTrigger = document.getElementById('btn-import-trigger');
    const importInput = document.getElementById('import-file-input');

    const syncHeader = () => {
        const active = Store.getActiveNarrative();
        if (active) {
            titleInput.value = active.structure.title;
            totalTargetInput.value = active.structure.config.totalTarget;
        }
        updateGlobalStats();
    };

    // Initial Sync
    syncHeader();

    // Listeners
    titleInput.addEventListener('input', (e) => {
        Store.setState({ narrativeLine: { title: e.target.value } });
    });

    totalTargetInput.addEventListener('input', (e) => {
        const val = parseInt(e.target.value) || 52;
        Store.setState({ narrativeLine: { config: { totalTarget: val } } });
        updateGlobalStats();
        Router.renderCurrentPage();
    });

    exportBtn.addEventListener('click', () => {
        const s = Store.getState();
        const active = Store.getActiveNarrative();
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(s, null, 2));
        const a = document.createElement('a');
        a.setAttribute("href", dataStr);
        a.setAttribute("download", `snowflake_suite_${new Date().toISOString().split('T')[0]}.json`);
        a.click();
    });

    exportMdBtn.addEventListener('click', () => {
        const active = Store.getActiveNarrative();
        if (!active) return;
        const md = generateMarkdown(active);
        const dataStr = "data:text/markdown;charset=utf-8," + encodeURIComponent(md);
        const a = document.createElement('a');
        a.setAttribute("href", dataStr);
        a.setAttribute("download", `snowflake_${active.structure.title || 'untitled'}.md`);
        a.click();
    });

    importTrigger.addEventListener('click', () => importInput.click());

    importInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
            try {
                const parsed = JSON.parse(ev.target.result);
                if (file.name.endsWith('.json')) {
                    // Check if it's a multi-narrative file or old single-narrative
                    if (parsed.narratives) {
                        Store.replaceState(parsed);
                    } else {
                        // Import as the active one (migration will happen in init if we replace and reload)
                        Store.replaceState(parsed);
                    }
                    alert("Importado!");
                }
                location.reload();
            } catch (err) { alert("Erro ao importar. Apenas suporte para JSON."); }
        };
        reader.readAsText(file);
    });

    clearBtn.addEventListener('click', () => {
        Store.resetState();
    });

    window.addEventListener('state-changed', () => {
        syncHeader();
        Router.updateNavUI(Store.getState().currentPage);
    });
}

function updateGlobalStats() {
    const globalState = Store.getState();
    const active = Store.getActiveNarrative();
    if (!active) return;

    const { used, remaining } = Calculations.calculateTotals(globalState);
    const total = active.structure.config.totalTarget;

    document.getElementById('used-weeks').textContent = used;
    document.getElementById('total-target-display').textContent = total;
    document.getElementById('remaining-weeks').textContent = remaining;
}

function generateMarkdown(active) {
    const title = active.structure.title || "Sem título";
    const ctx = active.context;
    const stories = active.structure.stories || [];
    const details = active.narrativesDetail || {};
    const postsByStory = active.postsByStory || {};

    let md = `# Snowflake Planner: ${title}\n\n`;
    md += `## Contexto Estratégico\n`;
    md += `- **Público-alvo:** ${ctx.publicoAlvo || ""}\n`;
    md += `- **Persona:** ${ctx.persona || ""}\n`;
    md += `- **Produto/Projeto:** ${ctx.produto || ""}\n`;
    md += `- **Personagem/Voz:** ${ctx.personagem || ""}\n`;
    md += `- **Aprendizagem Pretendida:** ${ctx.aprendizagemPretendida || ""}\n`;
    md += `- **Sinopse Global:** ${ctx.sinopse || ""}\n`;
    md += `- **Comentários:** ${ctx.comentarios || ""}\n\n`;

    md += `## Estrutura Narrativa\n`;
    md += `- **Total de Semanas:** ${active.structure.config.totalTarget}\n`;
    md += `- **Número de Histórias:** ${stories.length}\n\n`;

    md += `## Detalhe por História\n\n`;
    stories.forEach((s, idx) => {
        const d = details[s.id] || {};
        md += `### ${idx + 1}. ${s.name || `História ${idx + 1}`} [ID:${s.id}] (${s.weeks} semanas)\n`;
        md += `- **Sinopse:** ${d.sinopse || ""}\n`;
        md += `- **Demonstração:** ${d.demonstracao || ""}\n`;
        md += `- **Transformação:** ${d.transformacao || ""}\n`;
        md += `- **Contribuição:** ${d.contribuicaoGlobal || ""}\n`;
        md += `- **Comentários:** ${d.comentarios || ""}\n\n`;

        const posts = postsByStory[s.id] || [];
        if (posts.length > 0) {
            md += `#### Posts\n`;
            posts.forEach(p => {
                md += `- **Post ${p.postIndex}:** ${p.title || ""}\n`;
                if (p.synopsis) md += `  - *Sinopse:* ${p.synopsis}\n`;
                if (p.content) md += `  - *Conteúdo:* ${p.content}\n`;
            });
            md += `\n`;
        }
    });
    return md;
}
