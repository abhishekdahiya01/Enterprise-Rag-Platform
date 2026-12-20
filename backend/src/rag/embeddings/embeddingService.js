
const OLLAMA_BASE_URL =
    process.env.OLLAMA_BASE_URL || "http://127.0.0.1:11434";

const EMBEDDING_MODEL =
    process.env.OLLAMA_EMBEDDING_MODEL || "nomic-embed-text";

export const generateEmbedding = async (text) => {
    try {
        if (!text || typeof text !== "string" || !text.trim()) {
            throw new Error("Valid text is required for embedding");
        }

        const response = await fetch(
            `${OLLAMA_BASE_URL}/api/embed`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    model: EMBEDDING_MODEL,
                    input: text
                })
            }
        );

        if (!response.ok) {
            const errorText = await response.text();

            throw new Error(
                `Ollama API Error: ${response.status} - ${errorText}`
            );
        }

        const data = await response.json();

        const embedding = data.embeddings?.[0];

        if (!embedding || !Array.isArray(embedding)) {
            throw new Error("Invalid embedding response from Ollama");
        }

        return embedding;

    } catch (error) {
        console.error("Embedding Generation Error:", error.message);
        throw error;
    }
};
