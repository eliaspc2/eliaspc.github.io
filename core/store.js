const STORAGE_KEY = 'snowflake_state';
const DEFAULT_TOTAL_TARGET = 52;

let state = {
    currentPage: 'page1',
    promptMode: 'full', // 'full' | 'summary'
    narrativeLine: {
        title: "",
        lastUpdated: new Date().toISOString(),
        config: { totalTarget: DEFAULT_TOTAL_TARGET },
        setupMode: "manual",
        setupConfig: {
            totalStories: 4,
            fixedWeeks: 4
        },
        stories: []
    },
    narrativeContext: {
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
    executionState: {
        mode: 'global', // 'global' | 'story'
        selectedStoryId: null
    },
    postsByStory: {},
    postsState: {
        selectedStoryId: null
    }
};

window.Store = {
    init() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved) {
                const parsed = JSON.parse(saved);
                state = {
                    ...state,
                    ...parsed,
                    narrativeLine: { ...state.narrativeLine, ...parsed.narrativeLine },
                    narrativeContext: { ...state.narrativeContext, ...parsed.narrativeContext },
                    narrativesDetail: { ...state.narrativesDetail, ...parsed.narrativesDetail },
                    postsByStory: parsed.postsByStory || {},
                    postsState: parsed.postsState || state.postsState
                };
            } else {
                this.resetToDefault();
            }
        } catch (e) {
            console.error("Erro ao carregar store:", e);
            this.resetToDefault();
        }
    },

    getState() {
        return state;
    },

    setState(partial) {
        if (partial.narrativeLine) state.narrativeLine = { ...state.narrativeLine, ...partial.narrativeLine };
        if (partial.narrativeContext) state.narrativeContext = { ...state.narrativeContext, ...partial.narrativeContext };
        if (partial.narrativesDetail) state.narrativesDetail = { ...state.narrativesDetail, ...partial.narrativesDetail };
        if (partial.executionState) state.executionState = { ...state.executionState, ...partial.executionState };
        if (partial.postsByStory) state.postsByStory = { ...state.postsByStory, ...partial.postsByStory };
        if (partial.postsState) state.postsState = { ...state.postsState, ...partial.postsState };
        if (partial.currentPage) state.currentPage = partial.currentPage;
        if (partial.promptMode) state.promptMode = partial.promptMode;

        state.narrativeLine.lastUpdated = new Date().toISOString();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));

        window.dispatchEvent(new CustomEvent('state-changed', { detail: state }));
    },

    replaceState(newState) {
        state = { ...newState };
        state.narrativeLine.lastUpdated = new Date().toISOString();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        window.dispatchEvent(new CustomEvent('state-changed', { detail: state }));
    },

    resetToDefault() {
        state.narrativeLine.title = "";
        state.narrativeLine.config.totalTarget = DEFAULT_TOTAL_TARGET;
        const defaultStoryId = crypto.randomUUID();
        state.narrativeLine.stories = [
            { id: defaultStoryId, name: "A Minha Primeira História", weeks: 1 }
        ];
        state.narrativeContext = {
            publicoAlvo: "",
            persona: "",
            produto: "",
            personagem: "",
            aprendizagemPretendida: "",
            comentarios: "",
            sinopse: "",
            summaryInput: ""
        };
        state.narrativesDetail = {};
        state.postsByStory = {};
        state.postsState = { selectedStoryId: defaultStoryId };
        this.save();
    },

    resetState() {
        localStorage.removeItem(STORAGE_KEY);
        this.resetToDefault();
    },

    save() {
        state.narrativeLine.lastUpdated = new Date().toISOString();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        window.dispatchEvent(new CustomEvent('state-changed', { detail: state }));
    }
};
