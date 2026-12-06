export default defineNitroPlugin((nitroApp) => {
    nitroApp.hooks.hook("robots:config", ({ context, groups }) => {
        // A wildcard block in Nuxt's internal groups disables indexing site-wide,
        // including named exceptions. Apply it only to the robots.txt response.
        if (context !== "robots.txt") return;

        const wildcard = groups.find((group) => group.userAgent.includes("*"));
        if (wildcard) {
            wildcard.allow = [];
            wildcard.disallow = ["/"];
        }
    });
});
