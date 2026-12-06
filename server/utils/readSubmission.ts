/// <reference lib="dom.asynciterable" />
import { Buffer } from "node:buffer";
import type { H3Event } from "h3";

export async function readSubmission(event: H3Event, maxBytes: number): Promise<Record<string, unknown>> {
    const contentType = getRequestHeader(event, "content-type")?.split(";")[0]?.trim().toLowerCase();
    if (contentType !== "application/json") {
        throw createError({ statusCode: 415, statusMessage: "Send the submission as JSON." });
    }

    const tooLarge = () => createError({ statusCode: 413, statusMessage: "Submission is too large." });
    if (Number(getRequestHeader(event, "content-length")) > maxBytes) {
        throw tooLarge();
    }

    const chunks: Buffer[] = [];
    let size = 0;
    const stream = event.web?.request?.body?.values({ preventCancel: true })
        ?? event.node.req.iterator({ destroyOnReturn: false });
    for await (const chunk of stream) {
        const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
        size += buffer.length;
        if (size > maxBytes) throw tooLarge();
        chunks.push(buffer);
    }

    let body: unknown;
    try {
        body = JSON.parse(Buffer.concat(chunks, size).toString("utf8"));
    } catch {
        throw createError({ statusCode: 400, statusMessage: "Send a valid JSON submission." });
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        throw createError({ statusCode: 400, statusMessage: "Send a JSON object." });
    }
    return body as Record<string, unknown>;
}
