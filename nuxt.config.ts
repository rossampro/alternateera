import tailwindcss from "@tailwindcss/vite";
import { defineOrganization } from "nuxt-schema-org/schema";
import { artistName, siteOrigin } from "./shared/music-artist";
import { musicPagePaths } from "./shared/music-catalog";

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
    devtools: { enabled: false },
    ssr: true,
    app: {
        head: {
            script: [
                {
                    async: true,
                    src: "/js/mailerlitepopup.js",
                },
            ],
        },
    },
    css: ["~/assets/app.css"],
    site: {
        name: artistName,
        url: siteOrigin,
    },
    schemaOrg: {
        reactive: true,
        identity: defineOrganization({
            "@type": ["Organization", "MusicGroup"],
            name: artistName,
            logo: "/alteralogotransparent.png",
        }),
    },
    seo: {
        meta: {
            title: "Alternate Era",
            description: "Mind-bending Alternative Hip Hop Fusion",
            ogImage: "/alteralogotransparent.png",
            ogTitle: "Alternate Era",
            ogDescription: "Mind-bending Alternative Hip Hop Fusion",
        },
    },
    aiReady: false,
    sitemap: {
        urls: Object.values(musicPagePaths),
    },
    robots: {
        credits: false,
        groups: [
            {
                comment: "General web search",
                userAgent: ["Googlebot", "bingbot"],
                allow: ["/"],
            },
            {
                comment: "AI search and user-directed retrieval",
                userAgent: [
                    "OAI-SearchBot",
                    "ChatGPT-User",
                    "Claude-SearchBot",
                    "Claude-User",
                    "PerplexityBot",
                    "Perplexity-User",
                ],
                allow: [
                    "/$",
                    "/about$",
                    ...Object.values(musicPagePaths).map((path) => `${path}$`),
                    "/llms.txt$",
                    "/robots.txt$",
                    "/sitemap.xml$",
                ],
                // A literal "/" here makes Nuxt Robots mark the entire group noindex.
                disallow: ["/*"],
            },
        ],
    },
    skewProtection: false,
    vite: {
        plugins: [tailwindcss()],
    },
    scripts: {
        registry: {
            googleAnalytics: {
                id: "G-DZS2CF48HP",
            },
        },
    },

    modules: [
        "@nuxt/image",
        "@nuxt/icon",
        "nuxt-meta-pixel",
        "@nuxtjs/seo",
        "@nuxt/scripts",
    ],

    compatibilityDate: "2025-02-15",
    routeRules: {
        "/minecraft": { headers: { "X-Robots-Tag": "noindex" } },
        "/store": { redirect: { to: "https://alternate-era.printify.me/", statusCode: 302 } },
    },
    runtimeConfig: {
        minecraftApplicationDestination: process.env.MINECRAFT_APPLICATION_DESTINATION || "",
        minecraftEmailProvider: process.env.MINECRAFT_EMAIL_PROVIDER || "",
        supabaseUrl: process.env.SUPABASE_URL || "",
        supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || "",
        supabaseMinecraftApplicationEmailsTable: process.env.SUPABASE_MINECRAFT_APPLICATION_EMAILS_TABLE || "minecraft_application_emails",
        mailerliteApiToken: process.env.MAILERLITE_API_TOKEN || "",
        mailerliteGroupId: process.env.MAILERLITE_GROUP_ID || "",
        discordMinecraftApplicationWebhook: process.env.DISCORD_MINECRAFT_APPLICATION_WEBHOOK || "",
        youtubeApiKey: process.env.YOUTUBE_API_KEY || "",
        youtubeChannelId: process.env.YOUTUBE_CHANNEL_ID || "",
        public: {
            discordInviteUrl: process.env.NUXT_PUBLIC_DISCORD_INVITE_URL || "",
            metapixel: {
                default: { id: "" },
            },
        },
    },
});
