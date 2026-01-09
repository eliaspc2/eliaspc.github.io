window.Calculations = {
    getTipologia(weeks) {
        if (weeks <= 1) return "Pivô";
        if (weeks <= 3) return "Micro-Série";
        if (weeks <= 6) return "Série Standard";
        if (weeks <= 12) return "Arco de Continuidade";
        return "Macro-Arco";
    },

    checkCompleteness(state) {
        // Page 1: Remaining == 0 && > 0 stories
        const { remaining } = this.calculateTotals(state);
        const p1Complete = (state.narrativeLine.stories || []).length > 0 && remaining === 0;

        // Page 2: Main context fields filled (Strict check for visual completeness)
        const ctx = state.narrativeContext;
        const p2Fields = ['publicoAlvo', 'persona', 'produto', 'personagem', 'aprendizagemPretendida'];
        const p2Complete = p2Fields.every(f => ctx[f] && ctx[f].trim().length > 0);

        // Page 3: All stories have details
        const details = state.narrativesDetail || {};
        const stories = state.narrativeLine.stories || [];
        const p3Complete = stories.length > 0 && stories.every(story => {
            const d = details[story.id];
            return d && d.demonstracao?.trim() && d.transformacao?.trim() && d.contribuicaoGlobal?.trim();
        });

        // Page 4: Global synopsis and all story synopses filled
        const p4Complete = ctx.sinopse?.trim() && stories.every(story => {
            const d = details[story.id];
            return d && d.sinopse?.trim();
        });

        // Page 5: All posts for all stories filled
        const postsByStory = state.postsByStory || {};
        const p5Complete = stories.length > 0 && stories.every(story => {
            const posts = postsByStory[story.id];
            return posts && posts.length === story.weeks && posts.every(p => p.title?.trim() && p.synopsis?.trim());
        });

        return { page1: p1Complete, page2: p2Complete, page3: p3Complete, page4: p4Complete, page5: p5Complete };
    },

    calculateTotals(state) {
        const stories = state?.narrativeLine?.stories;
        if (!Array.isArray(stories)) {
            console.warn("Calculations: stories is not an array", state);
            return { used: 0, remaining: state?.narrativeLine?.config?.totalTarget || 52 };
        }
        const used = stories.reduce((acc, s) => acc + (parseInt(s.weeks) || 0), 0);
        return {
            used,
            remaining: (state.narrativeLine.config.totalTarget || 52) - used
        };
    }
};
