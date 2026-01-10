const STORAGE_KEY = 'snowflake_state';
const DEFAULT_TOTAL_TARGET = 52;

const createNewNarrative = (id = crypto.randomUUID(), title = "") => {
    const now = new Date().toISOString();
    return {
        id,
        createdAt: now,
        updatedAt: now,
        structure: {
            title: title,
            config: { totalTarget: DEFAULT_TOTAL_TARGET },
            setupMode: "manual",
            setupConfig: { totalStories: 4, fixedWeeks: 4 },
            stories: []
        },
        context: {
            publicoAlvo: "",
            persona: "",
            produto: "",
            personagem: "",
            aprendizagemPretendida: "",
            comentarios: "",
            sinopse: "",
            summaryInput: ""
        },
        narrativesDetail: {},
        postsByStory: {},
        postsState: {
            selectedStoryId: null
        },
        promptMode: 'full'
    };
};

let state = {
    activeNarrativeId: null,
    narratives: {},
    currentPage: 'page1'
};

window.Store = {
    init() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved) {
                const parsed = JSON.parse(saved);

                // MIGRATION LOGIC
                if (parsed.narrativeLine && !parsed.narratives) {
                    console.log("Migrando dados antigos do Snowflake Planner...");
                    const oldId = crypto.randomUUID();
                    const newNarrative = {
                        id: oldId,
                        createdAt: new Date().toISOString(),
                        updatedAt: parsed.narrativeLine.lastUpdated || new Date().toISOString(),
                        structure: {
                            title: parsed.narrativeLine.title || "",
                            config: parsed.narrativeLine.config || { totalTarget: DEFAULT_TOTAL_TARGET },
                            setupMode: parsed.narrativeLine.setupMode || "manual",
                            setupConfig: parsed.narrativeLine.setupConfig || { totalStories: 4, fixedWeeks: 4 },
                            stories: parsed.narrativeLine.stories || []
                        },
                        context: parsed.narrativeContext || {},
                        narrativesDetail: parsed.narrativesDetail || {},
                        postsByStory: parsed.postsByStory || {},
                        postsState: parsed.postsState || { selectedStoryId: null },
                        promptMode: parsed.promptMode || 'full'
                    };
                    state.narratives[oldId] = newNarrative;
                    state.activeNarrativeId = oldId;
                    state.currentPage = parsed.currentPage || 'page1';
                } else {
                    state = parsed;
                }
            }

            // Safety check: ensure at least one narrative exists
            if (!state.activeNarrativeId || !state.narratives[state.activeNarrativeId]) {
                const defaultNarrative = createNewNarrative(undefined, "A Minha Primeira Linha");
                state.narratives[defaultNarrative.id] = defaultNarrative;
                state.activeNarrativeId = defaultNarrative.id;
            }
        } catch (e) {
            console.error("Erro ao carregar store:", e);
            const defaultNarrative = createNewNarrative(undefined, "A Minha Primeira Linha");
            state = {
                activeNarrativeId: defaultNarrative.id,
                narratives: { [defaultNarrative.id]: defaultNarrative },
                currentPage: 'page1'
            };
        }
        this.save();
    },

    getState() {
        return state;
    },

    getActiveNarrative() {
        return state.narratives[state.activeNarrativeId];
    },

    // Updates specific to the active narrative
    setState(partial) {
        const active = this.getActiveNarrative();
        if (!active) return;

        if (partial.narrativeLine) active.structure = { ...active.structure, ...partial.narrativeLine };
        if (partial.narrativeContext) active.context = { ...active.context, ...partial.narrativeContext };
        if (partial.narrativesDetail) active.narrativesDetail = { ...active.narrativesDetail, ...partial.narrativesDetail };
        if (partial.postsByStory) active.postsByStory = { ...active.postsByStory, ...partial.postsByStory };
        if (partial.postsState) active.postsState = { ...active.postsState, ...partial.postsState };
        if (partial.promptMode) active.promptMode = partial.promptMode;

        // Global properties
        if (partial.currentPage) state.currentPage = partial.currentPage;
        if (partial.activeNarrativeId) state.activeNarrativeId = partial.activeNarrativeId;

        active.updatedAt = new Date().toISOString();
        this.save();
    },

    // Completely replace the root state (useful for imports)
    replaceState(newState) {
        state = { ...newState };
        this.save();
    },

    createNewNarrative(title = "Nova Linha Narrativa") {
        const narrative = createNewNarrative(undefined, title);
        state.narratives[narrative.id] = narrative;
        state.activeNarrativeId = narrative.id;
        state.currentPage = 'page1';
        this.save();
        return narrative;
    },

    switchNarrative(id) {
        if (state.narratives[id]) {
            state.activeNarrativeId = id;
            this.save();
        }
    },

    deleteNarrative(id) {
        if (Object.keys(state.narratives).length <= 1) {
            alert("Não é possível apagar todas as linhas narrativas. Crie uma nova primeiro.");
            return;
        }

        if (confirm("Tem a certeza que deseja apagar esta linha narrativa? Todos os dados associados serão perdidos.")) {
            delete state.narratives[id];
            if (state.activeNarrativeId === id) {
                state.activeNarrativeId = Object.keys(state.narratives)[0];
            }
            this.save();
            return true;
        }
        return false;
    },

    save() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        window.dispatchEvent(new CustomEvent('state-changed', { detail: state }));
    },

    resetState() {
        if (confirm("Isto irá apagar TODAS as linhas narrativas. Deseja continuar?")) {
            localStorage.removeItem(STORAGE_KEY);
            location.reload();
        }
    }
};
