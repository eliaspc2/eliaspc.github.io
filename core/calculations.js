window.Calculations = {
    getTipology(weeks) {
        if (weeks <= 1) return "Pivô";
        if (weeks <= 3) return "Micro-Série";
        if (weeks <= 6) return "Série Standard";
        if (weeks <= 12) return "Arco de Continuidade";
        return "Macro-Arco";
    },

    // Extracts the relevant active narrative data from the global state
    getActiveData(state) {
        if (state.narratives && state.activeNarrativeId) {
            const active = state.narratives[state.activeNarrativeId];
            return {
                stories: active.structure.stories || [],
                config: active.structure.config || { totalTarget: 52 },
                context: active.context || {},
                details: active.narrativesDetail || {},
                postsByStory: active.postsByStory || {}
            };
        }
        // Fallback for old structure (though store should have migrated)
        return {
            stories: state.narrativeLine?.stories || [],
            config: state.narrativeLine?.config || { totalTarget: 52 },
            context: state.narrativeContext || {},
            details: state.narrativesDetail || {},
            postsByStory: state.postsByStory || {}
        };
    },

    checkCompleteness(state) {
        const data = this.getActiveData(state);
        const { remaining } = this.calculateTotals(state);
        const p1Complete = data.stories.length > 0 && remaining === 0;

        const ctx = data.context;
        const p2Fields = ['publicoAlvo', 'persona', 'produto', 'personagem', 'aprendizagemPretendida'];
        const p2Complete = p2Fields.every(f => ctx[f] && ctx[f].trim().length > 0);

        const p3Complete = data.stories.length > 0 && data.stories.every(story => {
            const d = data.details[story.id];
            return d && d.demonstracao?.trim() && d.transformacao?.trim() && d.contribuicaoGlobal?.trim();
        });

        const p4Complete = ctx.sinopse?.trim() && data.stories.every(story => {
            const d = data.details[story.id];
            return d && d.sinopse?.trim();
        });

        const p5Complete = data.stories.length > 0 && data.stories.every(story => {
            const posts = data.postsByStory[story.id];
            return posts && posts.length === story.weeks && posts.every(p => p.title?.trim() && p.synopsis?.trim());
        });

        return { page1: p1Complete, page2: p2Complete, page3: p3Complete, page4: p4Complete, page5: p5Complete };
    },

    calculateTotals(state) {
        const data = this.getActiveData(state);
        const used = data.stories.reduce((acc, s) => acc + (parseInt(s.weeks) || 0), 0);
        return {
            used,
            remaining: (data.config.totalTarget || 52) - used
        };
    }
};
