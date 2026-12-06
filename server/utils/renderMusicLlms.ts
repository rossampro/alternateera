import {
    artistBio,
    artistFoundingDate,
    artistLocations,
    artistName,
    artistPressLinks,
    artistProfiles,
    founders,
    siteOrigin,
} from "../../shared/music-artist";
import {
    featuredArtists,
    formatMusicDate,
    formatMusicSeconds,
    formatTrackDuration,
    getDisplayedDurationSeconds,
    getMusicBrainzRecordingUrl,
    getMusicBrainzRelease,
    getTrackWritingCredit,
    musicCatalog,
    musicListeningLinks,
    musicPagePaths,
    releaseFormats,
    youtubeWatchUrl,
} from "../../shared/music-catalog";

const link = (name: string, url: string) => `[${name}](${url})`;

export function renderMusicLlms() {
    const formation = new Intl.DateTimeFormat("en-US", {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
    }).format(new Date(`${artistFoundingDate}-01`));
    const discography = musicCatalog.map((album) => {
        const listening = musicListeningLinks("album", album);
        const mb = getMusicBrainzRelease(album);
        const title = link(
            album.name,
            album.pagePath ? siteOrigin + album.pagePath : listening[0].url,
        );
        const format = `${releaseFormats[album.format]} released ${formatMusicDate(album.date)}`;
        const trackCount = `${album.tracks.length} ${album.tracks.length === 1 ? "track" : "tracks"}`;
        const details = [`${format}; ${trackCount}.`];
        if (album.genre) details.push(`Genre: ${album.genre}.`);
        if (album.upc) details.push(`UPC: ${album.upc}.`);
        if (album.spotifyDuration) {
            const displayTotal = album.tracks.reduce(
                (sum, track) =>
                    sum + getDisplayedDurationSeconds(track.duration),
                0,
            );
            details.push(
                `Spotify album runtime: ${formatTrackDuration(album.spotifyDuration)}. ` +
                    `Displayed track lengths total ${formatMusicSeconds(displayTotal)}; individual displays omit fractional seconds.`,
            );
        }
        const sources = listening.map(({ service, url }) => link(service, url));
        if (mb)
            sources.push(
                link("MusicBrainz release group", mb.groupUrl),
                link("MusicBrainz digital edition", mb.editionUrl),
            );
        return `- ${title}: ${details.join(" ")} ${sources.join(" · ")}`;
    });

    const tracklists = musicCatalog.flatMap((album) => [
        `## ${album.name} tracklist`,
        ...album.tracks.map((track, index) => {
            const listening = musicListeningLinks("track", track);
            const guests = track.featuredArtists
                ?.map((slug) => featuredArtists[slug].name)
                .join(", ");
            const title = `${index + 1}. ${track.name}${guests ? ` (feat. ${guests})` : ""}`;
            const credit = getTrackWritingCredit(album, track);
            const recording = getMusicBrainzRecordingUrl(album, track);
            const details = [formatTrackDuration(track.duration)];
            if (track.explicit !== undefined)
                details.push(
                    track.explicit ? "explicit" : "not marked explicit",
                );
            if (track.cover) details.push("cover");
            if (track.isrc) details.push(`ISRC: ${track.isrc}`);
            if (credit)
                details.push(`${credit.label}: ${credit.names.join(", ")}`);
            const sources = listening.map(({ service, url }) =>
                link(service, url),
            );
            if (recording)
                sources.push(link("MusicBrainz recording", recording));
            if (track.visual)
                sources.push(link("Official animated visual", youtubeWatchUrl(track.visual.videoId)));
            return `- ${link(title, track.pagePath ? siteOrigin + track.pagePath : listening[0].url)}: ${details.join("; ")}. ${sources.join(" · ")}`;
        }),
        "",
    ]);

    return [
        `# ${artistName}`,
        "",
        `> ${artistBio} Founded in ${formation} in the ${artistLocations.founding} area by ${founders.map((person) => person.name).join(" and ")}. Based in ${artistLocations.current.join(" and ")}.`,
        "",
        ...founders.map(
            ({ name, creditName, aliases, roles }) =>
                `${name} (credited as ${creditName}${aliases.length ? `; also known as ${aliases.join(", ")}` : ""}): ${roles.join(", ")}.`,
        ),
        "",
        "## Official site",
        `- ${link(artistName, `${siteOrigin}/`)}: Music, videos, and livestreams.`,
        `- ${link(`About ${artistName}`, `${siteOrigin}/about`)}: The duo's history and member biographies.`,
        `- ${link("Music", siteOrigin + musicPagePaths.discography)}: Complete discography and official listening links.`,
        "",
        "## Discography",
        ...discography,
        "",
        ...tracklists,
        "## Artist profiles",
        ...Object.entries(artistProfiles).map(
            ([name, url]) => `- ${link(name, url)}`,
        ),
        "",
        "## Press and live appearances",
        ...artistPressLinks.map(({ title, url }) => `- ${link(title, url)}`),
        "",
    ].join("\n");
}
