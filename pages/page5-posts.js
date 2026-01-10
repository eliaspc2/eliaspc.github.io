window.Page5 = {
    init(container) {
        this.container = container;
        this.syncAllPosts();
        this.render();
    },

    syncAllPosts() {
        const state = window.Store.getState();
        const stories = state.narrativeLine.stories || [];
        const postsByStory = { ...state.postsByStory };
        let changed = false;

        stories.forEach(story => {
            const targetCount = story.weeks || 0;
            let currentPosts = postsByStory[story.id] || [];

            if (currentPosts.length !== targetCount) {
                if (currentPosts.length < targetCount) {
                    for (let i = currentPosts.length; i < targetCount; i++) {
                        currentPosts.push({ postIndex: i + 1, title: "", synopsis: "" });
                    }
                } else {
                    currentPosts = currentPosts.slice(0, targetCount);
                }
                postsByStory[story.id] = currentPosts;
                changed = true;
            }
        });

        if (changed) {
            window.Store.setState({ postsByStory });
        }
    },

    render() {
        const state = window.Store.getState();
        const stories = state.narrativeLine.stories || [];

        if (stories.length === 0) {
            this.container.innerHTML = `<div style="text-align:center; padding: 4rem; color: var(--text-dim);">Defina primeiro as histórias na estrutura (Página 1).</div>`;
            return;
        }

        let selectedId = state.postsState.selectedStoryId;
        if (!selectedId || !stories.find(s => s.id === selectedId)) {
            selectedId = stories[0].id;
            window.Store.setState({ postsState: { ...state.postsState, selectedStoryId: selectedId } });
        }

        const activeStory = stories.find(s => s.id === selectedId);
        const posts = state.postsByStory[selectedId] || [];

        this.container.innerHTML = `
            <div id="page-5" class="planner-page">
                ${this.renderNavigation(stories, selectedId)}
                ${this.renderBlock1(state, activeStory)}
                ${this.renderBlock2(posts)}
                
                <div class="prompt-actions" style="margin-top: 4rem;">
                    <button id="btn-copy-posts-prompt" class="btn-prompt">
                        <svg viewBox="0 0 24 24" width="24" height="24">
                            <path fill="currentColor" d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/>
                        </svg>
                        <span class="btn-text">Copiar Prompt da História para ChatGPT</span>
                    </button>
                </div>
            </div>
        `;

        this.bindEvents();
    },

    renderNavigation(stories, selectedId) {
        const postsByStory = window.Store.getState().postsByStory || {};

        const options = stories.map((s, idx) => {
            const posts = postsByStory[s.id] || [];
            const isComplete = posts.length > 0 && posts.every(p => p.title?.trim() && p.synopsis?.trim());
            const statusIcon = isComplete ? '●' : '○';

            return `<option value="${s.id}" ${s.id === selectedId ? 'selected' : ''}>
                ${statusIcon} História ${idx + 1} — ${s.name || "(sem nome)"}
            </option>`;
        }).join('');

        const activePosts = postsByStory[selectedId] || [];
        const isCurrentComplete = activePosts.length > 0 && activePosts.every(p => p.title?.trim() && p.synopsis?.trim());
        const statusLabel = isCurrentComplete ? 'Planeamento Completo' : 'Planeamento em curso';
        const statusColor = isCurrentComplete ? 'var(--accent-success)' : 'var(--accent-error)';

        return `
            <div class="story-nav-header" style="display: flex; gap: 1rem; align-items: center; background: var(--card-bg); padding: 1rem; border-radius: 12px; border: 1px solid var(--glass-border); margin-bottom: 2rem;">
                <div style="flex-grow: 1;">
                    <label style="display: block; font-size: 0.75rem; color: var(--text-dim); text-transform: uppercase; margin-bottom: 0.5rem; font-weight: 600;">Trabalhar na História:</label>
                    <select id="story-select-p5" style="width: 100%; background: rgba(0,0,0,0.2); border: 1px solid var(--glass-border); padding: 0.6rem; color: var(--text-main); border-radius: 8px; outline: none; font-family: var(--font-heading);">
                        ${options}
                    </select>
                </div>
                <div class="status-badge-container" style="text-align: right; min-width: 140px;">
                    <div style="display: flex; align-items: center; justify-content: flex-end; gap: 0.5rem; color: ${statusColor}; font-size: 0.8rem; font-weight: 600;">
                        <span style="width: 8px; height: 8px; border-radius: 50%; background: ${statusColor}; box-shadow: 0 0 10px ${statusColor};"></span>
                        ${statusLabel}
                    </div>
                </div>
            </div>
        `;
    },

    renderBlock1(state, story) {
        const lineaTitle = state.narrativeLine.title || "(sem nome)";
        const publico = state.narrativeContext.publicoAlvo || "informação em falta";
        const details = state.narrativesDetail[story.id] || {};
        const objetivo = (details.demonstracao || details.contribuicaoGlobal)
            ? `${details.demonstracao || ""} ${details.contribuicaoGlobal || ""}`.trim()
            : "informação em falta";

        return `
            <section class="context-info-block" style="background: rgba(99, 102, 241, 0.05); padding: 1.5rem; border-radius: 12px; border: 1px solid rgba(99, 102, 241, 0.2); margin-bottom: 2.5rem; line-height: 1.6;">
                <p>Estamos a escrever a linha narrativa <strong>${lineaTitle}</strong> para criar conteúdos para o Instagram.</p>
                <p>Neste momento, estamos a trabalhar a história:<br>
                <strong style="color: var(--accent-primary); font-size: 1.1rem;">${story.name || "(sem nome)"}</strong> (${story.weeks} semanas / ${story.weeks} posts).</p>
                <p>O nosso público-alvo é: <em>${publico}</em></p>
                <p>O objetivo desta história é: <em>${objetivo}</em></p>
            </section>
        `;
    },

    renderBlock2(posts) {
        const isStoryComplete = posts.length > 0 && posts.every(p => p.title?.trim() && p.synopsis?.trim());

        const postBlocks = posts.map(post => `
            <div class="post-planning-card" style="background: var(--card-bg); border: 1px solid var(--glass-border); border-radius: 12px; padding: 1.5rem; margin-bottom: 1.5rem;">
                <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 1rem; border-bottom: 1px solid rgba(255,255,255,0.05); padding-bottom: 0.5rem;">
                    <div style="display: flex; align-items: center;">
                        <span style="background: var(--accent-primary); color: white; width: 24px; height: 24px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 0.8rem; margin-right: 0.8rem;">${post.postIndex}</span>
                        <h4 style="margin: 0; font-family: var(--font-heading);">Post ${post.postIndex}</h4>
                    </div>
                    <button class="btn-copy-post-prompt" data-index="${post.postIndex - 1}" style="background: rgba(99, 102, 241, 0.1); border: 1px solid var(--accent-primary); color: var(--accent-primary); padding: 0.3rem 0.6rem; border-radius: 6px; font-size: 0.75rem; cursor: pointer; transition: var(--transition); display: flex; align-items: center; gap: 0.4rem;">
                        <svg viewBox="0 0 24 24" width="14" height="14"><path fill="currentColor" d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/></svg>
                        Prompt do Post
                    </button>
                </div>
                <div class="context-form" style="display: grid; grid-template-columns: 1fr 2fr; gap: 1.5rem; margin-bottom:0;">
                    <div class="form-group">
                        <label>Nome do Post</label>
                        <input type="text" class="post-field" data-index="${post.postIndex - 1}" data-field="title" value="${post.title}" placeholder="Título provisório..." style="width: 100%; background: rgba(0,0,0,0.2); border: 1px solid var(--glass-border); border-radius: 6px; padding: 0.6rem; color: var(--text-main); outline: none;">
                    </div>
                    <div class="form-group">
                        <label>Sinopse do Post</label>
                        <textarea class="post-field" data-index="${post.postIndex - 1}" data-field="synopsis" rows="4" placeholder="O que acontece neste post?">${post.synopsis}</textarea>
                    </div>
                    ${isStoryComplete ? `
                    <div class="form-group" style="grid-column: span 2; animation: slideIn 0.3s ease;">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                            <label style="margin-bottom: 0;">Descrição do Post (Legenda/Conteúdo Final)</label>
                            <div style="display: flex; gap: 0.5rem;">
                                <button class="btn-copy-description" data-index="${post.postIndex - 1}" style="background: rgba(99, 102, 241, 0.1); border: 1px solid var(--accent-primary); color: var(--accent-primary); padding: 0.3rem 0.6rem; border-radius: 6px; font-size: 0.75rem; cursor: pointer; transition: var(--transition); display: flex; align-items: center; gap: 0.4rem;">
                                    <svg viewBox="0 0 24 24" width="14" height="14"><path fill="currentColor" d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/></svg>
                                    Copiar Legenda
                                </button>
                                <button class="btn-copy-execution-prompt" data-index="${post.postIndex - 1}" style="background: rgba(16, 185, 129, 0.1); border: 1px solid var(--accent-success); color: var(--accent-success); padding: 0.3rem 0.6rem; border-radius: 6px; font-size: 0.75rem; cursor: pointer; transition: var(--transition); display: flex; align-items: center; gap: 0.4rem;">
                                    <svg viewBox="0 0 24 24" width="14" height="14"><path fill="currentColor" d="M3 13h2v-2H3v2zm0 4h2v-2H3v2zm0-8h2V7H3v2zm4 4h14v-2H7v2zm0 4h14v-2H7v2zM7 7v2h14V7H7z"/></svg>
                                    Prompt de Execução
                                </button>
                            </div>
                        </div>
                        <textarea class="post-field" data-index="${post.postIndex - 1}" data-field="content" rows="8" placeholder="Cole aqui a legenda ou descrição final gerada pelo ChatGPT..." style="border-color: var(--accent-primary); background: rgba(99, 102, 241, 0.05);">${post.content || ""}</textarea>
                    </div>
                    ` : ''}
                </div>
            </div>
        `).join('');

        return `<div class="posts-list">${postBlocks}</div>`;
    },

    bindEvents() {
        const state = window.Store.getState();
        const selectedId = state.postsState.selectedStoryId;

        const storySelect = this.container.querySelector('#story-select-p5');
        if (storySelect) {
            storySelect.addEventListener('change', (e) => {
                window.Store.setState({ postsState: { ...state.postsState, selectedStoryId: e.target.value } });
                this.render();
            });
        }

        this.container.querySelectorAll('.post-field').forEach(field => {
            field.addEventListener('input', (e) => {
                const index = parseInt(e.target.dataset.index);
                const fieldName = e.target.dataset.field;
                const value = e.target.value;

                const postsByStory = { ...window.Store.getState().postsByStory };
                const currentPosts = [...(postsByStory[selectedId] || [])];

                if (currentPosts[index]) {
                    const wasStoryComplete = currentPosts.length > 0 && currentPosts.every(p => p.title?.trim() && p.synopsis?.trim());
                    currentPosts[index] = { ...currentPosts[index], [fieldName]: value };
                    postsByStory[selectedId] = currentPosts;
                    window.Store.setState({ postsByStory });

                    const isNowStoryComplete = currentPosts.length > 0 && currentPosts.every(p => p.title?.trim() && p.synopsis?.trim());

                    if (wasStoryComplete !== isNowStoryComplete) {
                        this.render();
                    } else {
                        this.updateStatusUI(isNowStoryComplete, selectedId);
                    }
                }
            });
        });

        const btnCopy = this.container.querySelector('#btn-copy-posts-prompt');
        if (btnCopy) {
            btnCopy.addEventListener('click', () => this.generateAndCopyPrompt());
        }

        this.container.querySelectorAll('.btn-copy-post-prompt').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = parseInt(e.currentTarget.dataset.index);
                this.generateAndCopyPostPrompt(index);
            });
        });

        // Copy Execution Prompt
        this.container.querySelectorAll('.btn-copy-execution-prompt').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = parseInt(e.currentTarget.dataset.index);
                this.generateAndCopyExecutionPrompt(index);
            });
        });

        // Copy Description Content
        this.container.querySelectorAll('.btn-copy-description').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = parseInt(e.currentTarget.dataset.index);
                const postsByStory = window.Store.getState().postsByStory || {};
                const selectedId = window.Store.getState().postsState.selectedStoryId;
                const posts = postsByStory[selectedId] || [];
                const post = posts[index];

                if (post && post.content) {
                    navigator.clipboard.writeText(post.content).then(() => {
                        const original = btn.innerHTML;
                        btn.innerHTML = "<span>Copiado!</span>";
                        setTimeout(() => btn.innerHTML = original, 2000);
                    });
                } else {
                    alert("Ainda não existe conteúdo na descrição para copiar.");
                }
            });
        });
    },

    generateAndCopyExecutionPrompt(postIndex) {
        const state = window.Store.getState();
        const selectedId = state.postsState.selectedStoryId;
        const story = state.narrativeLine.stories.find(s => s.id === selectedId);
        const stories = state.narrativeLine.stories || [];
        const storyIdx = stories.findIndex(s => s.id === selectedId);
        const posts = state.postsByStory[selectedId] || [];
        const post = posts[postIndex];

        if (!story || !post) return;

        const details = state.narrativesDetail[selectedId] || {};
        const getVal = (v) => v?.trim() || "informação em falta";

        let prompt = `Contexto global — linha narrativa (${state.narrativeLine.config.totalTarget} semanas)\n`;
        prompt += `Estamos a criar uma linha narrativa anual de ${state.narrativeLine.config.totalTarget} semanas, organizada em ${stories.length} histórias, dedicada ao tema: ${state.narrativeLine.title || "(sem nome)"}.\n`;
        prompt += `Ao longo desta linha narrativa completa, queremos demonstrar ao leitor que: ${getVal(state.narrativeContext.sinopse)}\n`;
        prompt += `No final do ano, o leitor deve: ${getVal(state.narrativeContext.aprendizagemPretendida)}\n\n`;

        prompt += `Contexto intermédio — história (${story.weeks} semanas)\n`;
        prompt += `Estamos na História ${storyIdx + 1} de ${stories.length}, dedicada ao tema: ${story.name || "(sem nome)"}.\n`;
        prompt += `Ao longo desta história de ${story.weeks} semanas, queremos demonstrar: ${getVal(details.demonstracao)}\n`;
        prompt += `No final destas ${story.weeks} semanas, o leitor deve: ${getVal(details.transformacao)}\n\n`;

        prompt += `Contexto imediato — post (Já decidido)\n`;
        prompt += `Post ${post.postIndex}: ${getVal(post.title)}\n`;
        prompt += `Sinopse/Objetivo: ${getVal(post.synopsis)}\n\n`;

        prompt += `CONTEÚDO FINAL DEFINIDO:\n---\n${getVal(post.content)}\n---\n\n`;

        prompt += `Com base em todo este planeamento estratégico e no conteúdo já definido acima, preciso agora da tua ajuda para projetar este texto nos meios necessários (visual, estrutura, dinâmica).

O teu papel agora é:
1. Analisar o conteúdo final e sugerir como o devo projetar tecnicamente (formato visual, lógica de slides se for carrossel, ritmo se for vídeo, etc.) para que a mensagem não perca força.
2. Atuar como consultor para responder a qualquer dúvida que eu tenha enquanto projeto este texto, ajudando-me a tomar decisões conscientes sobre os meios e a execução.

Estás pronto para me ajudar a projetar este post e os seus meios? Começa por analisar o que foi definido e sugere os próximos passos. Fica disponível para as minhas questões.

Não escrevas saudações, começa a analisar agora.`;

        navigator.clipboard.writeText(prompt).then(() => {
            const btns = this.container.querySelectorAll('.btn-copy-execution-prompt');
            const btn = btns[postIndex];
            const original = btn.innerHTML;
            btn.innerHTML = "<span>Prompt de Meios Copiado!</span>";
            setTimeout(() => btn.innerHTML = original, 2000);
        });
    },

    updateStatusUI(isComplete, selectedId) {
        const statusLabel = isComplete ? 'Planeamento Completo' : 'Planeamento em curso';
        const statusColor = isComplete ? 'var(--accent-success)' : 'var(--accent-error)';
        const badgeContainer = this.container.querySelector('.status-badge-container');
        if (badgeContainer) {
            badgeContainer.innerHTML = `
                <div style="display: flex; align-items: center; justify-content: flex-end; gap: 0.5rem; color: ${statusColor}; font-size: 0.8rem; font-weight: 600;">
                    <span style="width: 8px; height: 8px; border-radius: 50%; background: ${statusColor}; box-shadow: 0 0 10px ${statusColor};"></span>
                    ${statusLabel}
                </div>
            `;
        }
    },

    generateAndCopyPrompt() {
        const state = window.Store.getState();
        const selectedId = state.postsState.selectedStoryId;
        const story = state.narrativeLine.stories.find(s => s.id === selectedId);
        const stories = state.narrativeLine.stories || [];
        const storyIdx = stories.findIndex(s => s.id === selectedId);

        if (!story) return;

        const details = state.narrativesDetail[selectedId] || {};
        const getVal = (v) => v?.trim() || "informação em falta";

        // 1. Contexto Global (P1/P2)
        let prompt = `Contexto global — linha narrativa (${state.narrativeLine.config.totalTarget} semanas)\n`;
        prompt += `Estamos a criar uma linha narrativa anual de ${state.narrativeLine.config.totalTarget} semanas, organizada em ${stories.length} histórias, dedicada ao tema: ${state.narrativeLine.title || "(sem nome)"}.\n`;
        prompt += `Ao longo desta linha narrativa completa, queremos demonstrar ao leitor que: ${getVal(state.narrativeContext.sinopse)}\n`;
        prompt += `No final do ano, o leitor deve: ${getVal(state.narrativeContext.aprendizagemPretendida)}\n\n`;

        // 2. Contexto Intermédio (P3/P4)
        prompt += `Contexto intermédio — história (${story.weeks} semanas)\n`;
        prompt += `Estamos na História ${storyIdx + 1} de ${stories.length}, dedicada ao tema: ${story.name || "(sem nome)"}.\n`;
        prompt += `Ao longo desta história de ${story.weeks} semanas, queremos demonstrar: ${getVal(details.demonstracao)}\n`;
        prompt += `No final destas ${story.weeks} semanas, o leitor deve: ${getVal(details.transformacao)}\n\n`;

        prompt += `Pedido à LLM:\n`;
        prompt += `Com base nesta estrutura, ajuda-me a desenvolver os temas dos posts para esta história específica. Não quero textos finais ainda. Quero garantir que a progressão dos ${story.weeks} posts cumpre o objetivo da história e contribui para a linha narrativa anual.\n\n`;

        prompt += `Posts atuais:\n`;
        const posts = state.postsByStory[selectedId] || [];
        posts.forEach(p => {
            prompt += `- Post ${p.postIndex}: ${getVal(p.title)} (Sinopse: ${getVal(p.synopsis)})\n`;
        });

        if (prompt.includes("informação em falta")) {
            prompt += "\nInstrução final:\nAgora quero que preenchas os campos que tem informação em falta. Podes começar a preencher agora.";
        }

        navigator.clipboard.writeText(prompt).then(() => {
            const btnText = this.container.querySelector('#btn-copy-posts-prompt .btn-text');
            const original = btnText.textContent;
            btnText.textContent = "Prompt da História Copiado!";
            setTimeout(() => btnText.textContent = original, 2000);
        });
    },

    generateAndCopyPostPrompt(postIndex) {
        const state = window.Store.getState();
        const selectedId = state.postsState.selectedStoryId;
        const story = state.narrativeLine.stories.find(s => s.id === selectedId);
        const stories = state.narrativeLine.stories || [];
        const storyIdx = stories.findIndex(s => s.id === selectedId);
        const posts = state.postsByStory[selectedId] || [];
        const post = posts[postIndex];

        if (!story || !post) return;

        const details = state.narrativesDetail[selectedId] || {};
        const getVal = (v) => v?.trim() || "informação em falta";

        // Build Structured Prompt
        let prompt = `Contexto global — linha narrativa (${state.narrativeLine.config.totalTarget} semanas)\n`;
        prompt += `Estamos a criar uma linha narrativa anual de ${state.narrativeLine.config.totalTarget} semanas, organizada em ${stories.length} histórias, dedicada ao tema: ${state.narrativeLine.title || "(sem nome)"}.\n`;
        prompt += `Ao longo desta linha narrativa completa, queremos demonstrar ao leitor que: ${getVal(state.narrativeContext.sinopse)}\n`;
        prompt += `No final do ano, o leitor deve: ${getVal(state.narrativeContext.aprendizagemPretendida)}\n\n`;

        prompt += `Contexto intermédio — história (${story.weeks} semanas)\n`;
        prompt += `Estamos na História ${storyIdx + 1} de ${stories.length}, dedicada ao tema: ${story.name || "(sem nome)"}.\n`;
        prompt += `Ao longo desta história de ${story.weeks} semanas, queremos demonstrar: ${getVal(details.demonstracao)}\n`;
        prompt += `No final destas ${story.weeks} semanas, o leitor deve: ${getVal(details.transformacao)}\n\n`;

        prompt += `Contexto imediato — post (1 semana)\n`;
        prompt += `Estamos no Post ${post.postIndex} desta história.\n`;
        prompt += `Neste post específico, queremos demonstrar: ${getVal(post.title)}\n`;
        prompt += `No final deste post, o leitor deve: ${getVal(post.synopsis)}\n\n`;

        prompt += `Escolhe o tipo de post para esta semana, combinando:
Formato: (Imagem única | Carrossel | Reels | Stories | Live)
Intenção dominante: (Educativo | Inspiracional | Bastidores | Promocional | Prova social | Comunidade)

Justifica brevemente a escolha em função do objetivo da linha narrativa, do objetivo da história de 4 semanas, do objetivo deste post.

Com base no formato escolhido, define apenas a estrutura do post:
- se for carrossel: número de slides e lógica de progressão.
- se for reels: duração aproximada e sequência do vídeo.
- se for imagem única: foco visual principal e mensagem central.
- se for stories: número de stories e tipo de interação.
- se for live: tema, objetivos e tópicos a abordar.

Depois de concluídas todas as decisões anteriores (contexto, intenções, formato, intenção dominante e estrutura), deves executar o post completo, respeitando rigorosamente o que foi definido.

O que deves produzir (conforme se aplica):
- Título do post / Copy principal, incluindo hashtags adequadas ao tema e à plataforma.
- Conteúdo estrutural: imagem única (mensagem central e texto de apoio), carrossel (conteúdo de cada slide), reels (guião ou sequência), stories (conteúdo e interações), live (pontos a abordar).

Todo o conteúdo deve: servir o objetivo do post, respeitar o tema das 4 semanas, contribuir para a prova da linha narrativa anual.

Não escrevas mais nada e começa a escrever agora.`;

        navigator.clipboard.writeText(prompt).then(() => {
            const btns = this.container.querySelectorAll('.btn-copy-post-prompt');
            const btn = btns[postIndex];
            const original = btn.innerHTML;
            btn.innerHTML = "<span>Prompt Copiado!</span>";
            setTimeout(() => btn.innerHTML = original, 2000);
        });
    }
};
