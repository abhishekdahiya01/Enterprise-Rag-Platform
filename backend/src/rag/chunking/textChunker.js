export const chunkText = (
    pages,
    chunkSize = 1000,
    overlap = 150
) => {
    if (!Array.isArray(pages) || pages.length === 0) {
        throw new Error("Valid PDF pages are required");
    }

    if (chunkSize <= 0 || overlap < 0 || overlap >= chunkSize) {
        throw new Error("Invalid chunk size or overlap");
    }

    const chunks = [];
    let chunkIndex = 0;

    for (const page of pages) {
        const text = page.text.trim();

        if (!text) continue;

        let start = 0;

        while (start < text.length) {
            let end = Math.min(start + chunkSize, text.length);

            if (end < text.length) {
                const lastSpace = text.lastIndexOf(" ", end);

                if (lastSpace > start + chunkSize * 0.7) {
                    end = lastSpace;
                }
            }

            const content = text.slice(start, end).trim();

            if (content) {
                chunks.push({
                    chunkIndex,
                    pageNumber: page.pageNumber,
                    content,
                    characterCount: content.length
                });

                chunkIndex++;
            }

            if (end >= text.length) break;

            start = end - overlap;
        }
    }

    return chunks;
};