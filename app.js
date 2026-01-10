// Register Service Worker for PWA
if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("./sw.js")
            .then(reg => console.log("[Service Worker] Registered", reg))
            .catch(err => console.log("[Service Worker] Registration failed", err));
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
    const state = Store.getState();
    const titleInput = document.getElementById('line-title');
    const totalTargetInput = document.getElementById('total-target-input');
    const clearBtn = document.getElementById('btn-clear-project');
    const exportBtn = document.getElementById('btn-export-json');
    const exportMdBtn = document.getElementById('btn-export-md');
    const importTrigger = document.getElementById('btn-import-trigger');
    const importInput = document.getElementById('import-file-input');

    // Sync initial UI
    titleInput.value = state.narrativeLine.title;
    totalTargetInput.value = state.narrativeLine.config.totalTarget;
    updateGlobalStats();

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
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(s, null, 2));
        const a = document.createElement('a');
        a.setAttribute("href", dataStr);
        a.setAttribute("download", `snowflake_${s.narrativeLine.title || 'untitled'}.json`);
        a.click();
    });

    exportMdBtn.addEventListener('click', () => {
        const s = Store.getState();
        const md = generateMarkdown(s);
        const dataStr = "data:text/markdown;charset=utf-8," + encodeURIComponent(md);
        const a = document.createElement('a');
        a.setAttribute("href", dataStr);
        a.setAttribute("download", `snowflake_${s.narrativeLine.title || 'untitled'}.md`);
        a.click();
    });

    importTrigger.addEventListener('click', () => importInput.click());

    importInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
            try {
                if (file.name.endsWith('.json')) {
                    Store.replaceState(JSON.parse(ev.target.result));
                    alert("Importado!");
                } else if (file.name.endsWith('.md')) {
                    Store.replaceState(parseMarkdownToState(ev.target.result));
                    alert("Importado!");
                }
                location.reload();
            } catch (err) { alert("Erro ao importar."); }
        };
        reader.readAsText(file);
    });

    clearBtn.addEventListener('click', () => {
        if (confirm("Limpar projeto?")) {
            Store.resetState();
            location.reload();
        }
    });

    window.addEventListener('state-changed', () => {
        updateGlobalStats();
        Router.updateNavUI(Store.getState().currentPage);
    });
}

function updateGlobalStats() {
    const state = Store.getState();
    const { used, remaining } = Calculations.calculateTotals(state);
    const total = state.narrativeLine.config.totalTarget;

    document.getElementById('used-weeks').textContent = used;
    document.getElementById('total-target-display').textContent = total;
    document.getElementById('remaining-weeks').textContent = remaining;

    const badge = document.getElementById('status-badge');
    badge.classList.toggle('hidden', remaining !== 0 && remaining >= 0);
}

function generateMarkdown(state) {
    const title = state.narrativeLine.title || "Sem título";
    const ctx = state.narrativeContext;
    const stories = state.narrativeLine.stories || [];
    const details = state.narrativesDetail || {};
    const postsByStory = state.postsByStory || {};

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
    md += `- **Total de Semanas:** ${state.narrativeLine.config.totalTarget}\n`;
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

function parseMarkdownToState(md) {
    // Basic parser for the format above
    const state = JSON.parse(JSON.stringify(window.Store.getState())); // clone default

    const extract = (regex, text) => {
        const m = text.match(regex);
        return m ? m[1].trim() : "";
    };

    state.narrativeLine.title = extract(/# Snowflake Planner:\s*(.*)/, md);

    // Context
    state.narrativeContext.publicoAlvo = extract(/Público-alvo:\*\* (.*)/, md);
    state.narrativeContext.persona = extract(/Persona:\*\* (.*)/, md);
    state.narrativeContext.produto = extract(/Produto\/Projeto:\*\* (.*)/, md);
    state.narrativeContext.personagem = extract(/Personagem\/Voz:\*\* (.*)/, md);
    state.narrativeContext.aprendizagemPretendida = extract(/Aprendizagem Pretendida:\*\* (.*)/, md);
    state.narrativeContext.sinopse = extract(/Sinopse Global:\*\* (.*)/, md);
    state.narrativeContext.comentarios = extract(/Comentários:\*\* (.*)/, md);

    state.narrativeLine.config.totalTarget = parseInt(extract(/Total de Semanas:\*\* (\d+)/, md)) || 52;

    // Stories
    const storyBlocks = md.split(/### \d+\./).slice(1);
    state.narrativeLine.stories = [];
    state.narrativesDetail = {};
    state.postsByStory = {};

    storyBlocks.forEach((block, idx) => {
        const nameMatch = block.match(/(.*) \[ID:(.*)\] \((\d+) semanas\)/);
        if (nameMatch) {
            const id = nameMatch[2].trim();
            const weeks = parseInt(nameMatch[3]);
            state.narrativeLine.stories.push({ id, name: nameMatch[1].trim(), weeks });

            state.narrativesDetail[id] = {
                sinopse: extract(/Sinopse:\*\* (.*)/, block),
                demonstracao: extract(/Demonstração:\*\* (.*)/, block),
                transformacao: extract(/Transformação:\*\* (.*)/, block),
                contribuicaoGlobal: extract(/Contribuição:\*\* (.*)/, block),
                comentarios: extract(/Comentários:\*\* (.*)/, block)
            };

            // Posts
            const postsSection = block.split(/#### Posts/)[1];
            if (postsSection) {
                const posts = [];
                const postLines = postsSection.split(/- \*\*Post \d+:\*\*/).slice(1);
                postLines.forEach((pLine, pIdx) => {
                    const title = pLine.split('\n')[0].trim();
                    const syn = extract(/\*Sinopse:\* (.*)/, pLine);
                    const cont = extract(/\*Conteúdo:\* (.*)/, pLine);
                    posts.push({ postIndex: pIdx + 1, title, synopsis: syn, content: cont });
                });
                state.postsByStory[id] = posts;
            }
        }
    });

    return state;
}
