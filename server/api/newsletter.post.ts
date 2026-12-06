export default defineEventHandler(async (event) => {
    const body = await readSubmission(event, 4 * 1024);
    assertNotSpam(body);

    if (typeof body.email !== "string" || body.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) {
        throw createError({ statusCode: 400, statusMessage: "Please enter a valid email address." });
    }
    if (typeof body.name !== "string" || !body.name.trim() || body.optIn !== true) {
        throw createError({ statusCode: 400, statusMessage: "Complete all required fields." });
    }
    if (body.name.length > 100) {
        throw createError({ statusCode: 400, statusMessage: "Enter a name of 100 characters or less." });
    }

    const formData = new URLSearchParams();
    formData.append("fields[email]", body.email.trim());
    formData.append("fields[name]", body.name.trim());
    formData.append("ml-submit", "1");
    formData.append("anticsrf", "true");

    try {
        await $fetch("https://assets.mailerlite.com/jsonp/1433077/forms/151165306525451401/subscribe", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: formData.toString(),
            timeout: 5000,
        });
    } catch {
        throw createError({ statusCode: 502, statusMessage: "Subscription failed. Please try again later." });
    }

    return { ok: true };
});
