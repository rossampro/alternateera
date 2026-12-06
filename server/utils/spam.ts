export function assertNotSpam(body: Record<string, unknown>) {
    if (body.website !== undefined && (typeof body.website !== "string" || body.website.trim())) {
        throw createError({ statusCode: 400, statusMessage: "Submission could not be accepted." });
    }

    const { formStartedAt } = body;
    if (typeof formStartedAt !== "number" || !Number.isFinite(formStartedAt) || Date.now() - formStartedAt < 3000) {
        throw createError({ statusCode: 400, statusMessage: "Please wait a moment before submitting." });
    }
}
