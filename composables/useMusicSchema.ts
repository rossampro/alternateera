import {
    artistId,
    coverSongwriters,
    founders,
    siteOrigin,
} from "../shared/music-artist";
import {
    appleMusicUrl,
    deezerUrl,
    featuredArtists,
    musicCatalog,
    spotifyUrl,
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

const sanDiego = { "@type": "City", name: "San Diego, California" };
const manhattan = { "@type": "Place", name: "Manhattan, New York" };

function catalogNodes(album: CatalogAlbum) {
    const albumReference = reference(albumId(album));
    const releaseId = entityId(`release-${album.slug}-digital`);
    const albumUrl = appleMusicUrl("album", album.appleMusicId);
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
        track: tracklist,
        url: albumUrl,
        potentialAction: listenActions(albumUrl, "album", album),
        ...(album.upc && { albumRelease: reference(releaseId) }),
    };
    const recordings = album.tracks.map((track) => {
        const url = appleMusicUrl("song", track.appleMusicId);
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
            isrcCode: track.isrc,
            url,
            potentialAction: listenActions(url, "track", track),
            ...((track.writingCredit || track.compositionSlug) && {
                recordingOf: reference(
                    entityId(
                        `composition-${album.slug}-${track.compositionSlug ?? track.slug}`,
                    ),
                ),
            }),
        };
    });
    const compositions = album.tracks
        .filter((track) => track.writingCredit)
        .map((track) => {
            const recordingRefs = album.tracks
                .filter(
                    (recording) =>
                        recording === track ||
                        recording.compositionSlug === track.slug,
                )
                .map((recording) => reference(trackId(album, recording)));
            return {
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
            };
        });
    return [
        albumNode,
        ...(album.upc
            ? [
                  {
                      "@id": releaseId,
                      "@type": "MusicRelease",
                      name: album.name,
                      releaseOf: albumReference,
                      datePublished: album.date,
                      musicReleaseFormat: "https://schema.org/DigitalFormat",
                      identifier: {
                          "@type": "PropertyValue",
                          propertyID: "UPC",
                          value: album.upc,
                      },
                  },
              ]
            : []),
        ...recordings,
        ...compositions,
    ];
}

function listenActions(
    appleUrl: string,
    type: "album" | "track",
    item: { spotifyId?: string; deezerId?: string },
) {
    const targets = [appleUrl];
    if (item.spotifyId) targets.push(spotifyUrl(type, item.spotifyId));
    if (item.deezerId) targets.push(deezerUrl(type, item.deezerId));
    return targets.map((target) => ({ "@type": "ListenAction", target }));
}

export function useMusicSchema({
    includeCatalog = false,
}: { includeCatalog?: boolean } = {}) {
    const sameAs = GetSocialLinks()
        .filter((link) =>
            [
                "Apple",
                "Spotify",
                "Instagram",
                "X",
                "Youtube",
                "TikTok",
            ].includes(link.name),
        )
        .map((link) => link.uri);
    sameAs.push(deezerUrl("artist", "14839079"));

    useSchemaOrg([
        defineWebPage({ about: artist, mainEntity: artist }),
        {
            ...artist,
            "@type": ["Organization", "MusicGroup"],
            name: "Alternate Era",
            url: `${siteOrigin}/`,
            sameAs,
            foundingDate: "2018-01",
            foundingLocation: sanDiego,
            location: [sanDiego, manhattan],
            genre: [
                "Alternative hip-hop",
                "Hip-hop/rap",
                "Alternative rock",
                "Electronic music",
            ],
            founder: members,
            member: members,
            ...(includeCatalog && {
                album: musicCatalog.map((album) => reference(albumId(album))),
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
        ...(includeCatalog
            ? [
                  ...Object.entries(featuredArtists).map(([slug, guest]) => ({
                      "@id": entityId(`person-${slug}`),
                      "@type": "Person",
                      name: guest.name,
                      url: deezerUrl("artist", guest.deezerId),
                  })),
                  ...musicCatalog.flatMap(catalogNodes),
              ]
            : []),
    ]);
}
