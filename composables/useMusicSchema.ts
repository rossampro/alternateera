// Keep the graph registration in the production client bundle on route changes.
import { useSchemaOrg } from "#schema-org/app";
import {
    artistId,
    artistFoundingDate,
    artistLocations,
    artistName,
    artistProfiles,
    coverSongwriters,
    founders,
    siteOrigin,
} from "../shared/music-artist";
import {
    appleMusicUrl,
    deezerUrl,
    featuredArtists,
    getMusicBrainzRecordingUrl,
    getMusicBrainzRelease,
    getTrackComposition,
    musicCatalog,
    musicListeningLinks,
    youtubeWatchUrl,
    type CatalogAlbum,
    type CatalogTrack,
} from "../shared/music-catalog";

const reference = (id: string) => ({ "@id": id });
const entityId = (fragment: string) => `${siteOrigin}/#${fragment}`;
const artist = reference(artistId);
const memberIds = founders.map(
    (member) => `${siteOrigin}/about#${member.slug}`,
);
const members = memberIds.map(reference);
const albumId = (album: CatalogAlbum) => entityId(`album-${album.slug}`);
const trackId = (album: CatalogAlbum, track: CatalogTrack) =>
    entityId(`recording-${album.slug}-${track.slug}`);

function catalogNodes(album: CatalogAlbum, selectedTrack?: CatalogTrack) {
    const albumReference = reference(albumId(album));
    const releaseId = entityId(`release-${album.slug}-digital`);
    const artworkId = entityId(`artwork-${album.slug}`);
    const musicBrainzRelease = getMusicBrainzRelease(album);
    const hasEdition = Boolean(album.upc || musicBrainzRelease);
    const albumUrl = album.pagePath
        ? `${siteOrigin}${album.pagePath}`
        : appleMusicUrl("album", album.appleMusicId);
    const pageTracks = selectedTrack ? [selectedTrack] : album.tracks;
    const tracklist = {
        "@type": "ItemList",
        itemListElement: album.tracks.map((track, index) => ({
            "@type": "ListItem",
            position: index + 1,
            item: reference(trackId(album, track)),
        })),
    };
    const albumNode = {
        ...albumReference,
        "@type": "MusicAlbum",
        name: album.name,
        byArtist: artist,
        albumReleaseType: `https://schema.org/${album.format}`,
        datePublished: album.date,
        numTracks: album.tracks.length,
        ...(!selectedTrack && { track: tracklist }),
        url: albumUrl,
        ...(musicBrainzRelease && { sameAs: [musicBrainzRelease.groupUrl] }),
        ...(album.artworkUrl && { image: reference(artworkId) }),
        genre: album.genre,
        potentialAction: listenActions("album", album),
        ...(hasEdition && { albumRelease: reference(releaseId) }),
    };
    const recordings = pageTracks.map((track) => {
        const composition = getTrackComposition(album, track);
        const musicBrainzUrl = getMusicBrainzRecordingUrl(album, track);
        return {
            "@id": trackId(album, track),
            "@type": "MusicRecording",
            name: track.name,
            byArtist: [
                artist,
                ...(track.featuredArtists ?? []).map((slug) =>
                    reference(entityId(`person-${slug}`)),
                ),
            ],
            inAlbum: albumReference,
            duration: track.duration,
            ...(track.visual && {
                musicVideo: {
                    "@type": "VideoObject",
                    name: `${artistName} – ${track.name} (Animated Visual)`,
                    url: youtubeWatchUrl(track.visual.videoId),
                    embedUrl: `https://www.youtube.com/embed/${track.visual.videoId}`,
                    thumbnailUrl: `https://i.ytimg.com/vi/${track.visual.videoId}/hqdefault.jpg`,
                    uploadDate: track.visual.publishedAt,
                    duration: track.visual.duration,
                },
            }),
            ...(track.explicit === true && { contentRating: "Explicit" }),
            isrcCode: track.isrc,
            url: track.pagePath
                ? `${siteOrigin}${track.pagePath}`
                : appleMusicUrl("song", track.appleMusicId),
            ...(musicBrainzUrl && { sameAs: [musicBrainzUrl] }),
            potentialAction: listenActions("track", track),
            ...(composition && {
                recordingOf: reference(
                    entityId(`composition-${album.slug}-${composition.slug}`),
                ),
            }),
        };
    });
    const compositions = album.tracks.flatMap((track) => {
        if (!track.writingCredit) return [];
        const recordingRefs = pageTracks
            .filter(
                (recording) =>
                    recording === track ||
                    recording.compositionSlug === track.slug,
            )
            .map((recording) => reference(trackId(album, recording)));
        if (!recordingRefs.length) return [];
        return [
            {
                "@id": entityId(`composition-${album.slug}-${track.slug}`),
                "@type": "MusicComposition",
                name: track.name,
                recordedAs: recordingRefs,
                ...(track.writingCredit === "duo-composers"
                    ? { composer: members }
                    : {
                          author:
                              track.writingCredit === "duo-songwriters"
                                  ? members
                                  : coverSongwriters.map((name) => ({
                                        "@type": "Person",
                                        name,
                                    })),
                      }),
            },
        ];
    });
    return [
        albumNode,
        ...(album.artworkUrl
            ? [
                  {
                      "@id": artworkId,
                      "@type": "ImageObject",
                      name: `${album.name} cover artwork`,
                      contentUrl: album.artworkUrl,
                  },
              ]
            : []),
        ...(hasEdition
            ? [
                  {
                      "@id": releaseId,
                      "@type": "MusicRelease",
                      name: album.name,
                      releaseOf: albumReference,
                      datePublished: album.date,
                      musicReleaseFormat: "https://schema.org/DigitalFormat",
                      duration: album.spotifyDuration,
                      ...(musicBrainzRelease && {
                          sameAs: [musicBrainzRelease.editionUrl],
                      }),
                      identifier: album.upc ? {
                          "@type": "PropertyValue",
                          propertyID: "UPC",
                          value: album.upc,
                      } : undefined,
                  },
              ]
            : []),
        ...recordings,
        ...compositions,
    ];
}

function listenActions(
    type: "album" | "track",
    item: CatalogAlbum | CatalogTrack,
) {
    return musicListeningLinks(type, item).map(({ url }) => ({
        "@type": "ListenAction",
        target: url,
    }));
}

type MusicSchemaOptions =
    | { includeCatalog?: boolean; album?: never; track?: never }
    | { includeCatalog?: never; album: CatalogAlbum; track?: CatalogTrack };

export function useMusicSchema({
    includeCatalog,
    album,
    track,
}: MusicSchemaOptions = {}) {
    const albums = album ? [album] : includeCatalog ? musicCatalog : [];
    const guestSlugs = new Set(
        (track ? [track] : albums.flatMap((release) => release.tracks)).flatMap(
            (recording) => recording.featuredArtists ?? [],
        ),
    );
    const mainEntity = album
        ? reference(track ? trackId(album, track) : albumId(album))
        : artist;
    useSchemaOrg([
        defineWebPage({ about: mainEntity, mainEntity }),
        {
            ...artist,
            "@type": ["Organization", "MusicGroup"],
            name: artistName,
            url: `${siteOrigin}/`,
            sameAs: Object.values(artistProfiles),
            foundingDate: artistFoundingDate,
            foundingLocation: {
                "@type": "City",
                name: artistLocations.founding,
            },
            location: artistLocations.current.map((name) => ({
                "@type": "Place",
                name,
            })),
            genre: [
                "Alternative hip-hop",
                "Hip-hop/rap",
                "Alternative rock",
                "Electronic music",
            ],
            founder: members,
            member: members,
            ...(albums.length && {
                album: albums.map((release) => reference(albumId(release))),
            }),
        },
        ...founders.map((member, index) => ({
            "@id": memberIds[index],
            "@type": "Person",
            name: member.name,
            alternateName: [member.creditName, ...member.aliases],
            url: memberIds[index],
            jobTitle: [...member.roles],
            memberOf: artist,
            ...("profile" in member && { sameAs: [member.profile] }),
        })),
        ...Array.from(guestSlugs, (slug) => ({
            "@id": entityId(`person-${slug}`),
            "@type": "Person",
            name: featuredArtists[slug].name,
            url: deezerUrl("artist", featuredArtists[slug].deezerId),
        })),
        ...albums.flatMap((release) => catalogNodes(release, track)),
    ]);
}
