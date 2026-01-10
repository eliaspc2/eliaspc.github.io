window.PromptBuilder = {
    build(state, raw = false) {
        const getVal = (val) => val?.trim() || "informação em falta";

        // Handle both new multi-narrative state and old state for compatibility during migration
        let active;
        if (state.narratives && state.activeNarrativeId) {
            active = state.narratives[state.activeNarrativeId];
        } else {
            // Fallback for old structure or direct objects
            active = {
                structure: state.narrativeLine || { title: "", config: { totalTarget: 52 }, stories: [] },
                context: state.narrativeContext || {}
            };
        }

        const title = active.structure.title || "Narrativa sem nome";
        const totalWeeks = active.structure.config.totalTarget;
        const storiesList = (active.structure.stories || []).map((s, idx) =>
            `- História ${idx + 1}: ${s.name || "(sem nome)"}, duração ${s.weeks} semanas`
        ).join('\n');

        const ctx = active.context;

        let promptText = `Contexto do projeto

Estamos a construir uma linha narrativa anual que servirá de base para a criação de conteúdos para redes sociais ao longo do tempo.
Esta linha narrativa não é uma lista de posts isolados, mas uma estrutura contínua de histórias que, em conjunto, constroem uma perceção, uma aprendizagem e uma relação com o público.

Nome da linha narrativa
${title}

Estrutura temporal da narrativa

Esta linha narrativa está planeada para um total de ${totalWeeks} semanas e é composta por ${(active.structure.stories || []).length} histórias consecutivas.
Cada história representa um arco narrativo com duração própria, dentro do qual vários conteúdos podem ser desenvolvidos de forma coerente.

Distribuição das histórias:
${storiesList}

Objetivo desta linha narrativa

O objetivo desta linha narrativa é orientar a criação de conteúdos de forma progressiva, garantindo que:
- cada história contribui para um percurso maior,
- o público não recebe mensagens soltas, mas uma construção contínua,
- existe coerência temporal, temática e de intenção ao longo do ano.

Informação estratégica para desenvolvimento da narrativa

Público-alvo:
${getVal(ctx.publicoAlvo)}

Persona:
${getVal(ctx.persona)}

Produto ou projeto que está a ser comunicado:
${getVal(ctx.produto)}

Personagem / voz narrativa:
${getVal(ctx.personagem)}

O que quero que o público aprenda ou compreenda sobre esta personagem ao longo da narrativa:
${getVal(ctx.aprendizagemPretendida)}

Comentários adicionais:
${getVal(ctx.comentarios)}

Pedido à LLM

Com base nesta estrutura narrativa e na informação estratégica disponível, preciso da tua ajuda para:
- analisar se a estrutura de histórias faz sentido para o objetivo definido,
- ajudar a clarificar o papel de cada história dentro do percurso anual,
- propor direções narrativas possíveis para cada história, sem escrever ainda conteúdos finais,
- identificar riscos de repetição, quebra de ritmo ou perda de coerência ao longo do ano.

Não quero textos prontos para publicação.
Quero ajuda estratégica e narrativa para desenvolver esta linha de forma consciente e consistente.`;

        if (!raw && promptText.includes("informação em falta")) {
            promptText += "\n\nInstrução final:\nAgora quero que preenchas os campos que tem informação em falta. Podes começar a preencher agora.";
        }

        return promptText;
    }
};
