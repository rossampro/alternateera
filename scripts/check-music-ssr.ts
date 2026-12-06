// Run against the current production output after `bun run build`.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { readdir, readFile } from "node:fs/promises";
import { createInterface } from "node:readline";
import { artistId, artistProfiles, siteOrigin } from "../shared/music-artist";
import {
    getCatalogAlbum,
    getMusicBrainzRecordingUrl,
    getMusicBrainzRelease,
    getTrackWritingCredit,
    musicCatalog,
    musicPagePaths,
} from "../shared/music-catalog";
import { renderMusicLlms } from "../server/utils/renderMusicLlms";

type Ref = { "@id": string };
type Node = Ref & {
    "@type": string | string[];
    name?: string;
    url?: string;
    mainEntity?: Ref;
    inAlbum?: Ref;
    albumRelease?: Ref;
    releaseOf?: Ref;
    recordingOf?: Ref;
    recordedAs?: Ref[];
    sameAs?: string[];
    datePublished?: string;
    duration?: string;
    isrcCode?: string;
    numTracks?: number;
    contentRating?: string;
    identifier?: { value: string };
    track?: {
        "@type": string;
        itemListElement: { "@type": string; item: Ref; position: number }[];
    };
    author?: (Ref | { name: string })[];
    composer?: Ref[];
    alternateName?: string[];
};

function parsePage(html: string, path: string) {
    const canonicals = [
        ...html.matchAll(/<link rel="canonical" href="([^"]+)"/g),
    ];
    assert.deepEqual(
        canonicals.map((match) => match[1]),
        [siteOrigin + path],
    );
    const scripts = [
        ...html.matchAll(
            /<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g,
        ),
    ];
    assert.equal(scripts.length, 1);
    const jsonLd = scripts[0]?.[1];
    assert.ok(jsonLd);
    const graph: Node[] = JSON.parse(jsonLd)["@graph"];
    const nodes = new Map(graph.map((node) => [node["@id"], node]));
    assert.equal(nodes.size, graph.length, `${path}: duplicate entity IDs`);

    function checkReferences(value: unknown) {
        if (!value || typeof value !== "object") return;
        if (
            "@id" in value &&
            typeof value["@id"] === "string" &&
            value["@id"].startsWith(`${siteOrigin}/`)
        ) {
            assert.ok(
                nodes.has(value["@id"]),
                `${path}: unresolved ${value["@id"]}`,
            );
        }
        Object.values(value).forEach(checkReferences);
    }

    checkReferences(graph);
    return nodes;
}

function checkCatalog(nodes: Map<string, Node>, llms: string) {
    assert.equal(
        [...nodes.values()].filter((node) => node["@type"] === "MusicAlbum")
            .length,
        musicCatalog.length,
    );
    for (const album of musicCatalog) {
        const id = `${siteOrigin}/#album-${album.slug}`;
        const node = nodes.get(id);
        assert.equal(node?.name, album.name);
        assert.equal(node?.datePublished, album.date);
        assert.equal(node?.numTracks, album.tracks.length);
        const mb = getMusicBrainzRelease(album);
        assert.ok(mb, `${album.name}: missing MusicBrainz release`);
        assert.deepEqual(node?.sameAs, [mb.groupUrl]);
        const release = nodes.get(node!.albumRelease!["@id"]);
        assert.equal(release?.releaseOf?.["@id"], id);
        assert.equal(release?.identifier?.value, album.upc);
        assert.equal(release?.duration, album.spotifyDuration);
        assert.deepEqual(release?.sameAs, [mb.editionUrl]);
        if (album.upc) assert.ok(llms.includes(`UPC: ${album.upc}`));
        assert.match(mb.groupUrl, /^https:\/\/musicbrainz\.org\/release-group\//);
        assert.match(mb.editionUrl, /^https:\/\/musicbrainz\.org\/release\//);
        assert.ok(llms.includes(mb.groupUrl) && llms.includes(mb.editionUrl));

        const trackList = node?.track;
        assert.equal(trackList?.["@type"], "ItemList");
        assert.equal(trackList?.itemListElement.length, album.tracks.length);
        for (const [index, track] of album.tracks.entries()) {
            const item = trackList?.itemListElement.at(index);
            const trackId = `${siteOrigin}/#recording-${album.slug}-${track.slug}`;
            assert.deepEqual(item, {
                "@type": "ListItem",
                item: { "@id": trackId },
                position: index + 1,
            });
            const recording = nodes.get(trackId)!;
            assert.equal(recording["@type"], "MusicRecording");
            assert.equal(recording.name, track.name);
            assert.equal(recording.inAlbum?.["@id"], id);
            assert.equal(recording.duration, track.duration);
            assert.equal(recording.isrcCode, track.isrc);
            assert.equal(
                recording.contentRating,
                track.explicit ? "Explicit" : undefined,
            );
            const mbRecording = getMusicBrainzRecordingUrl(album, track);
            assert.ok(mbRecording, `${album.name}/${track.name}: missing MusicBrainz recording`);
            assert.deepEqual(recording.sameAs, [mbRecording]);
            assert.match(mbRecording, /^https:\/\/musicbrainz\.org\/recording\//);
            assert.ok(llms.includes(mbRecording));
            const credit = getTrackWritingCredit(album, track);
            if (credit) {
                const composition = nodes.get(recording.recordingOf!["@id"])!;
                assert.ok(
                    composition.recordedAs?.some(
                        (ref) => ref["@id"] === trackId,
                    ),
                );
                const people =
                    credit.label === "Composers"
                        ? composition.composer
                        : composition.author;
                assert.deepEqual(
                    people?.map((person) =>
                        "@id" in person
                            ? nodes.get(person["@id"])?.alternateName?.[0]
                            : person.name,
                    ),
                    credit.names,
                );
            } else {
                assert.equal(recording.recordingOf, undefined);
            }
        }
    }
}

const server = spawn("node", [".output/server/index.mjs"], {
    env: {
        ...process.env,
        NITRO_HOST: "127.0.0.1",
        NITRO_PORT: "0",
        NUXT_APP_SECRET: "local-music-ssr-test-secret-do-not-deploy",
    },
    stdio: ["ignore", "pipe", "inherit"],
});
const startupTimeout = setTimeout(() => server.kill(), 10_000);

try {
    const stdout = createInterface({ input: server.stdout });
    let baseUrl: string | undefined;
    for await (const line of stdout) {
        const listening = line.match(
            /Listening on (http:\/\/127\.0\.0\.1:\d+)/,
        );
        if (listening) {
            baseUrl = listening[1];
            break;
        }
    }
    clearTimeout(startupTimeout);
    assert.ok(
        baseUrl,
        "Production server did not start. Run bun run build first.",
    );

    async function read(path: string) {
        const response = await fetch(`${baseUrl}${path}`, {
            headers: { "User-Agent": "OAI-SearchBot" },
            signal: AbortSignal.timeout(10_000),
        });
        assert.equal(response.status, 200, path);
        assert.doesNotMatch(
            response.headers.get("X-Robots-Tag") ?? "",
            /noindex/i,
        );
        if (path === "/llms.txt")
            assert.match(
                response.headers.get("Content-Type") ?? "",
                /^text\/plain/,
            );
        return response.text();
    }

    const llms = await read("/llms.txt");
    assert.equal(llms, renderMusicLlms());
    const head = await fetch(`${baseUrl}/llms.txt`, { method: "HEAD" });
    assert.equal(head.status, 200);
    assert.match(head.headers.get("Content-Type") ?? "", /^text\/plain/);
    assert.equal(await head.text(), "");
    const assets = ".output/public/_nuxt";
    for (const file of await readdir(assets)) {
        if (!file.endsWith(".js")) continue;
        assert.doesNotMatch(
            await readFile(`${assets}/${file}`, "utf8"),
            /member_blocker|spotify_verification|isrc_verification/,
            file,
        );
    }
    const sitemap = await read("/sitemap.xml");
    const robots = await read("/robots.txt");
    assert.match(robots, /User-agent: \*\r?\nDisallow: \//);
    for (const path of Object.values(musicPagePaths)) {
        assert.ok(llms.includes(`](${siteOrigin}${path})`), path);
        assert.equal(
            sitemap.split(`<loc>${siteOrigin}${path}</loc>`).length,
            2,
            path,
        );
        assert.ok(robots.split(/\r?\n/).includes(`Allow: ${path}$`), path);
    }

    const index = parsePage(
        await read(musicPagePaths.discography),
        musicPagePaths.discography,
    );
    checkCatalog(index, llms);
    assert.deepEqual(
        index.get(artistId)?.sameAs,
        Object.values(artistProfiles),
    );
    assert.ok(llms.includes(artistProfiles.MusicBrainz));
    const albumHtml = await read(musicPagePaths.levelUp);
    const albumGraph = parsePage(albumHtml, musicPagePaths.levelUp);
    const songGraph = parsePage(
        await read(musicPagePaths.babyTalk),
        musicPagePaths.babyTalk,
    );
    const albumId = `${siteOrigin}/#album-level-up`;
    const songId = `${siteOrigin}/#recording-level-up-baby-talk`;
    assert.equal(
        albumGraph.get(`${siteOrigin}${musicPagePaths.levelUp}#webpage`)
            ?.mainEntity?.["@id"],
        albumId,
    );
    assert.equal(
        songGraph.get(`${siteOrigin}${musicPagePaths.babyTalk}#webpage`)
            ?.mainEntity?.["@id"],
        songId,
    );
    assert.deepEqual(albumGraph.get(albumId), index.get(albumId));
    assert.deepEqual(songGraph.get(songId), index.get(songId));

    const levelUp = getCatalogAlbum("level-up");
    assert.equal(levelUp.tracks.length, 11);
    assert.ok(
        levelUp.tracks.every(
            (track, index) => track.explicit === (index !== 5),
        ),
    );
    assert.equal(
        (
            albumHtml
                .replace(/<script\b[\s\S]*?<\/script>/g, "")
                .match(/· Explicit/g) ?? []
        ).length,
        10,
    );
    const trackSection = llms
        .split("## Level Up tracklist\n")[1]
        ?.split("\n\n")[0];
    assert.ok(trackSection);
    const trackLines = trackSection.split("\n");
    assert.equal(trackLines.length, 11);
    for (const [i, line] of trackLines.entries()) {
        assert.match(
            line,
            i === 5
                ? /; not marked explicit(?:[;.]|$)/
                : /; explicit(?:[;.]|$)/,
        );
    }
    assert.match(
        llms,
        /Spotify album runtime: 40:56\. Displayed track lengths total 40:53/,
    );
    // bun run test:music --browser also checks hydrated navigation in installed Chrome.
    if (process.argv.includes("--browser")) {
        const { chromium } = await import("playwright-core");
        const browser = await chromium.launch({ channel: "chrome" });
        try {
            const page = await browser.newPage();
            await page.route("**/*", (route) =>
                new URL(route.request().url()).origin === baseUrl
                    ? route.continue()
                    : route.abort(),
            );
            await page.goto(baseUrl + musicPagePaths.levelUp);
            await page.waitForFunction(() => {
                const root = document.getElementById("__nuxt");
                return root && "__vue_app__" in root;
            });
            const documentTime = await page.evaluate(() => performance.timeOrigin);
            for (const [path, entity, entityType] of [
                [musicPagePaths.babyTalk, songId, "MusicRecording"],
                [musicPagePaths.levelUp, albumId, "MusicAlbum"],
            ] as const) {
                await page.locator(`a[href="${path}"]`).first().click();
                await page.waitForURL(baseUrl + path);
                await page.waitForFunction(({ webpage, entity, entityType }) => {
                    const scripts = document.querySelectorAll('script[type="application/ld+json"]');
                    const nodes: Node[] = Array.from(scripts).flatMap(
                        script => JSON.parse(script.textContent ?? "{}")["@graph"] ?? [],
                    );
                    const pages = nodes.filter(node => node["@type"] === "WebPage");
                    return pages.length === 1
                        && pages[0]?.["@id"] === webpage
                        && pages[0]?.mainEntity?.["@id"] === entity
                        && nodes.some(node => node["@id"] === entity && node["@type"] === entityType);
                }, { webpage: `${siteOrigin}${path}#webpage`, entity, entityType });
                assert.equal(await page.evaluate(() => performance.timeOrigin), documentTime);
            }
            console.log("Album → recording → album client-side JSON-LD checks passed.");
        } finally {
            await browser.close();
        }
    }
    console.log(
        "Music SSR, catalog, llms.txt, sitemap, and robots checks passed.",
    );
} finally {
    clearTimeout(startupTimeout);
    server.kill();
}
