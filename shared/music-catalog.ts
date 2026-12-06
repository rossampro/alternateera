import { coverSongwriters, founders } from "./music-artist";
import musicBrainz from "./ae-musicbrainz.json";

const musicBrainzReleases: Readonly<Record<string, {
    group: string;
    edition: string;
    recordings: Readonly<Record<string, string>>;
}>> = musicBrainz.releases;

export function getMusicBrainzRelease(album: CatalogAlbum) {
    const release = musicBrainzReleases[album.slug];
    if (!release) return;
    return {
        groupUrl: `https://musicbrainz.org/release-group/${release.group}`,
        editionUrl: `https://musicbrainz.org/release/${release.edition}`,
    };
}

export function getMusicBrainzRecordingUrl(
    album: CatalogAlbum,
    track: CatalogTrack,
) {
    const id = musicBrainzReleases[album.slug]?.recordings[track.slug];
    if (id) return `https://musicbrainz.org/recording/${id}`;
}

export const musicPagePaths = {
    discography: "/music",
    levelUp: "/music/level-up",
    babyTalk: "/music/level-up/baby-talk",
} as const;

export interface CatalogTrack {
    slug: string;
    name: string;
    appleMusicId: string;
    spotifyId?: string;
    duration: `PT${string}`;
    deezerId?: string;
    isrc?: string;
    featuredArtists?: readonly FeaturedArtistId[];
    pagePath?: `/music/${string}`;
    explicit?: boolean;
    cover?: boolean;
    visual?: {
        videoId: string;
        publishedAt: `${number}-${number}-${number}T${string}`;
        duration: `PT${string}`;
    };
    compositionSlug?: string;
    writingCredit?:
        | "duo-composers"
        | "duo-songwriters"
        | "gangstas-paradise-songwriters";
}

export interface CatalogAlbum {
    slug: string;
    name: string;
    format: "AlbumRelease" | "EPRelease" | "SingleRelease";
    date: `${number}-${number}-${number}`;
    appleMusicId: string;
    spotifyId?: string;
    deezerId?: string;
    upc?: string;
    pagePath?: `/music/${string}`;
    artworkUrl?: string;
    genre?: string;
    spotifyDuration?: CatalogTrack["duration"];
    tracks: readonly CatalogTrack[];
}

export const featuredArtists = {
    jehlad: { name: "Jehlad", deezerId: "65575092" },
    "pastor-neal-presa": { name: "Pastor Neal Presa", deezerId: "425760081" },
    "riston-diggs": { name: "Riston Diggs", deezerId: "9071988" },
    mcadom: { name: "McAdom", deezerId: "425760091" },
} as const;

type FeaturedArtistId = keyof typeof featuredArtists;

// Public projection of the supplied ae-catalog.json; omit distributor account fields and ownership splits.
// Each writing credit is verified on the corresponding Apple Music song's
// Composition & Lyrics section; no album-wide songwriting defaults.
// Public DSP metadata also comes from Apple Music and Deezer (artists 1387195090 and 14839079).
// Before changing a published slug, preserve its existing graph identifier.
export const musicCatalog: readonly CatalogAlbum[] = [
    {
        slug: "level-up",
        name: "Level Up",
        format: "AlbumRelease",
        date: "2026-11-23",
        appleMusicId: "6829841300",
        spotifyId: "2OJfFwVmsZpSboWHkR8Lqe",
        deezerId: "1136881511",
        upc: "194171179341",
        pagePath: musicPagePaths.levelUp,
        artworkUrl:
            "https://cdn-images.dzcdn.net/images/cover/a1553364e96f1f860271d12838381fb5/1000x1000-000000-80-0-0.jpg",
        genre: "Alternative hip-hop",
        // Whole-second display: Apple Music's 11 raw durations total 2456.858 s;
        // flooring each track for display before summing gives 2453 s.
        spotifyDuration: "PT40M56S",
        tracks: [
            {
                slug: "level-up",
                name: "Level Up",
                appleMusicId: "6829841301",
                spotifyId: "1njRhG35qaPMZwbKCp6sXy",
                duration: "PT3M36S",
                deezerId: "4386570081",
                isrc: "USY282626348",
                explicit: true,
                visual: {
                    videoId: "jBcoaPhYoTY",
                    publishedAt: "2026-11-23T14:00:10Z",
                    duration: "PT3M36S",
                },
                writingCredit: "duo-composers",
            },
            {
                slug: "nwo",
                name: "NWO",
                appleMusicId: "6829841302",
                spotifyId: "0w2pI8lsizppaJWUbujMbH",
                duration: "PT4M19S",
                deezerId: "4386570091",
                isrc: "USY282626349",
                explicit: true,
                writingCredit: "duo-composers",
            },
            {
                slug: "npc",
                name: "NPC",
                appleMusicId: "6829841303",
                spotifyId: "7aiyTRvw8USsEbjMKesCJh",
                duration: "PT3M3S",
                deezerId: "4386570101",
                isrc: "USY282626350",
                explicit: true,
                writingCredit: "duo-composers",
            },
            {
                slug: "fade-away",
                name: "Fade Away",
                appleMusicId: "6829841304",
                spotifyId: "5i5jqGyXHFwfUsbxvdc1hT",
                duration: "PT4M11S",
                deezerId: "4386570111",
                isrc: "USY282626351",
                explicit: true,
                writingCredit: "duo-composers",
            },
            {
                slug: "is-this-what-it-means-to-be-free",
                name: "Is This What It Means To Be Free?",
                appleMusicId: "6829841305",
                spotifyId: "0L7JHzKXvHL2oqR2pcvYEo",
                duration: "PT3M27S",
                deezerId: "4386570121",
                isrc: "USY282626352",
                explicit: true,
                featuredArtists: ["jehlad"],
                writingCredit: "duo-composers",
            },
            {
                slug: "thank-you-for-loving-us",
                name: "Thank You For Loving Us",
                appleMusicId: "6829841306",
                spotifyId: "0uaHV7ixpl8sMn8SDFNrgc",
                duration: "PT4M42S",
                deezerId: "4386570131",
                isrc: "USY282626353",
                explicit: false,
                featuredArtists: ["pastor-neal-presa"],
                writingCredit: "duo-composers",
            },
            {
                slug: "perseverance",
                name: "Perseverance",
                appleMusicId: "6829841517",
                spotifyId: "7BWGJWGANQFgEgJrLRlPSa",
                duration: "PT4M18S",
                deezerId: "4386570141",
                isrc: "USY282626354",
                explicit: true,
                featuredArtists: ["riston-diggs"],
                writingCredit: "duo-composers",
            },
            {
                slug: "gangstas-paradise",
                name: "Gangsta's Paradise",
                appleMusicId: "6829841518",
                spotifyId: "6BpjESYWXGyOSwOgYUVj0x",
                duration: "PT4M1S",
                deezerId: "4386570151",
                isrc: "USY282626355",
                explicit: true,
                cover: true,
                writingCredit: "gangstas-paradise-songwriters",
            },
            {
                slug: "baby-talk",
                name: "Baby Talk",
                appleMusicId: "6829841520",
                spotifyId: "7E6x9RhPTr2GZNBDaR8gOT",
                duration: "PT1M55.636372S",
                deezerId: "4386570161",
                isrc: "USY282626356",
                pagePath: musicPagePaths.babyTalk,
                explicit: true,
                writingCredit: "duo-composers",
            },
            {
                slug: "fairy-land",
                name: "Fairy Land",
                appleMusicId: "6829841521",
                spotifyId: "3qM9uM69XcpyhORpIBIOR7",
                duration: "PT3M30S",
                deezerId: "4386570171",
                isrc: "USY282626357",
                explicit: true,
                featuredArtists: ["mcadom"],
                writingCredit: "duo-composers",
            },
            {
                slug: "truly-real",
                name: "Truly Real",
                appleMusicId: "6829841522",
                spotifyId: "2NY0fCsd5Fs6XcuUJfGdu3",
                duration: "PT3M51S",
                deezerId: "4386570181",
                isrc: "USY282626358",
                explicit: true,
                writingCredit: "duo-composers",
            },
        ],
    },
    {
        slug: "a-very-alternate-era-christmas",
        name: "A Very Alternate Era Christmas",
        format: "SingleRelease",
        date: "2025-12-26",
        appleMusicId: "1865372872",
        spotifyId: "2LXTmrdb4kMDujbE668GGB",
        deezerId: "888666102",
        upc: "199900455741",
        tracks: [
            {
                slug: "part-1",
                name: "Part 1",
                appleMusicId: "1865372876",
                duration: "PT1M38S",
                deezerId: "3749788292",
                isrc: "QT3TB2571284",
                writingCredit: "duo-songwriters",
            },
            {
                slug: "part-2",
                name: "Part 2",
                appleMusicId: "1865372877",
                duration: "PT2M12S",
                deezerId: "3749788302",
                isrc: "QT3TB2571285",
                writingCredit: "duo-songwriters",
            },
            {
                slug: "part-3",
                name: "Part 3",
                appleMusicId: "1865372878",
                duration: "PT3M2S",
                deezerId: "3749788312",
                isrc: "QT3TB2571286",
                writingCredit: "duo-songwriters",
            },
        ],
    },
    {
        slug: "sway-with-me",
        name: "Sway With Me",
        format: "SingleRelease",
        date: "2025-07-04",
        appleMusicId: "1811750137",
        spotifyId: "7MRMkcxikhtv7fmKn3jvoe",
        deezerId: "748925621",
        upc: "199199617219",
        tracks: [
            {
                slug: "sway-with-me",
                name: "Sway With Me",
                appleMusicId: "1811750138",
                duration: "PT3M33S",
                deezerId: "3343498291",
                isrc: "USHM22537141",
                visual: {
                    videoId: "uIm_N5IyAYo",
                    publishedAt: "2025-07-09T02:15:08Z",
                    duration: "PT3M41S",
                },
                writingCredit: "duo-songwriters",
            },
            {
                slug: "sway-with-me-clean",
                name: "Sway With Me (Clean)",
                appleMusicId: "1811750139",
                duration: "PT3M33S",
                deezerId: "3343498301",
                isrc: "USHM22537142",
                compositionSlug: "sway-with-me",
            },
            {
                slug: "sway-with-me-instrumental",
                name: "Sway With Me (Instrumental)",
                appleMusicId: "1811750140",
                duration: "PT3M33S",
                deezerId: "3343498311",
                isrc: "USHM22537143",
                compositionSlug: "sway-with-me",
            },
        ],
    },
    {
        slug: "king-of-the-jungle",
        name: "King of the Jungle",
        format: "SingleRelease",
        date: "2024-10-31",
        appleMusicId: "1773702889",
        spotifyId: "5ajHxE6FkBOrljMwm4EhfE",
        deezerId: "656975731",
        upc: "198999102178",
        tracks: [
            {
                slug: "king-of-the-jungle",
                name: "King of the Jungle",
                appleMusicId: "1773702890",
                spotifyId: "7K6AWMalMPfW5pkL1YmxRZ",
                duration: "PT3M2S",
                deezerId: "3046030181",
                isrc: "USL4R2498031",
                visual: {
                    videoId: "jmSAeINdo1Y",
                    publishedAt: "2024-10-31T04:00:06Z",
                    duration: "PT3M8S",
                },
                explicit: true,
                writingCredit: "duo-songwriters",
            },
        ],
    },
    {
        slug: "what-can-i-say",
        name: "What Can I Say",
        format: "SingleRelease",
        date: "2024-05-31",
        appleMusicId: "1744647140",
        spotifyId: "4KNiK9HVRVhWLeUZWuNbsv",
        deezerId: "581714032",
        upc: "198500815474",
        tracks: [
            {
                slug: "what-can-i-say",
                name: "What Can I Say",
                appleMusicId: "1744647141",
                duration: "PT3M12S",
                deezerId: "2782779612",
                isrc: "USHM22434620",
                writingCredit: "duo-songwriters",
            },
        ],
    },
    {
        slug: "lets-start-a-cult",
        name: "Let's Start a Cult",
        format: "SingleRelease",
        date: "2021-05-14",
        appleMusicId: "1564685756",
        spotifyId: "78DdlB9VWlidUqpm3fBOte",
        deezerId: "225561552",
        upc: "198000178994",
        tracks: [
            {
                slug: "lets-start-a-cult",
                name: "Let's Start a Cult",
                appleMusicId: "1564685757",
                duration: "PT3M50S",
                deezerId: "1354148922",
                isrc: "USDY42166530",
                writingCredit: "duo-songwriters",
            },
        ],
    },
    {
        slug: "realm-of-nowhere",
        name: "Realm of Nowhere",
        format: "SingleRelease",
        date: "2020-09-04",
        appleMusicId: "1527843707",
        spotifyId: "55lPrejIsAJbqse51x9hRf",
        deezerId: "167432482",
        upc: "195448203783",
        tracks: [
            {
                slug: "realm-of-nowhere",
                name: "Realm of Nowhere",
                appleMusicId: "1527843708",
                duration: "PT3M42S",
                deezerId: "1052663792",
                isrc: "USHM92064202",
                writingCredit: "duo-songwriters",
            },
        ],
    },
    {
        slug: "area-51",
        name: "Area 51",
        format: "SingleRelease",
        date: "2019-07-26",
        appleMusicId: "1474270045",
        spotifyId: "0L2g3d6hcCRzuWrrLT95rI",
        deezerId: "105189802",
        upc: "194171553844",
        tracks: [
            {
                slug: "area-51",
                name: "Area 51",
                appleMusicId: "1474270166",
                duration: "PT3M15S",
                deezerId: "720034002",
                isrc: "USHM81921887",
                writingCredit: "duo-songwriters",
            },
        ],
    },
    {
        slug: "trips-on-the-space-whip",
        name: "Trips on the Space-Whip",
        format: "EPRelease",
        date: "2019-02-22",
        appleMusicId: "1454117785",
        deezerId: "88437992",
        upc: "193428370715",
        tracks: [
            {
                slug: "driving-to-groovetown",
                name: "Driving to Groovetown",
                appleMusicId: "1454118056",
                duration: "PT3M33S",
                deezerId: "638546052",
                isrc: "USCGJ1906855",
                writingCredit: "duo-songwriters",
            },
            {
                slug: "snakes-abyss",
                name: "Snake's Abyss",
                appleMusicId: "1454118057",
                duration: "PT3M2S",
                deezerId: "638546062",
                isrc: "USCGJ1906856",
                writingCredit: "duo-songwriters",
            },
            {
                slug: "entropy",
                name: "Entropy",
                appleMusicId: "1454118058",
                duration: "PT2M52S",
                deezerId: "638546072",
                isrc: "USCGJ1906857",
                writingCredit: "duo-songwriters",
            },
            {
                slug: "cheedys-greedy-odyssey",
                name: "Cheedy's Greedy Odyssey",
                appleMusicId: "1454118059",
                duration: "PT4M7S",
                deezerId: "638546082",
                isrc: "USCGJ1906858",
                writingCredit: "duo-songwriters",
            },
            {
                slug: "bad-times-five",
                name: "Bad Times Five",
                appleMusicId: "1454118060",
                duration: "PT3M15S",
                deezerId: "638546092",
                isrc: "USCGJ1906859",
                writingCredit: "duo-songwriters",
            },
        ],
    },
    {
        slug: "ascension",
        name: "Ascension",
        format: "EPRelease",
        date: "2018-09-28",
        appleMusicId: "1438976701",
        upc: "193428059740",
        tracks: [
            {
                slug: "picture-it",
                name: "Picture It",
                appleMusicId: "1438976702",
                duration: "PT4M18S",
                writingCredit: "duo-songwriters",
            },
            {
                slug: "i-cant-stop",
                name: "I Can't Stop",
                appleMusicId: "1438976703",
                duration: "PT3M19S",
                writingCredit: "duo-songwriters",
            },
            {
                slug: "falling-down",
                name: "Falling Down",
                appleMusicId: "1438976704",
                duration: "PT3M30S",
                writingCredit: "duo-songwriters",
            },
            {
                slug: "burning-trial",
                name: "Burning Trial",
                appleMusicId: "1438976705",
                duration: "PT3M16S",
                writingCredit: "duo-songwriters",
            },
            {
                slug: "ascension",
                name: "Ascension",
                appleMusicId: "1438976706",
                duration: "PT5M10S",
                writingCredit: "duo-songwriters",
            },
        ],
    },
    {
        slug: "the-kong",
        name: "The Kong",
        format: "SingleRelease",
        date: "2018-05-16",
        appleMusicId: "1387195089",
        upc: "192914354406",
        tracks: [
            {
                slug: "the-kong",
                name: "The Kong",
                appleMusicId: "1387195153",
                duration: "PT3M38S",
                writingCredit: "duo-songwriters",
            },
        ],
    },
];

export const appleMusicUrl = (type: "artist" | "album" | "song", id: string) =>
    `https://music.apple.com/us/${type}/${id}`;

export const deezerUrl = (type: "artist" | "album" | "track", id: string) =>
    `https://www.deezer.com/${type}/${id}`;

export const spotifyUrl = (type: "album" | "track", id: string) =>
    `https://open.spotify.com/${type}/${id}`;

export const youtubeWatchUrl = (videoId: string) =>
    `https://www.youtube.com/watch?v=${videoId}`;

export const releaseFormats: Record<CatalogAlbum["format"], string> = {
    AlbumRelease: "Album",
    EPRelease: "EP",
    SingleRelease: "Single",
};

export function getCatalogAlbum(slug: string) {
    const album = musicCatalog.find((release) => release.slug === slug);
    if (!album) throw new Error(`Unknown catalog release: ${slug}`);
    return album;
}

export function getCatalogTrack(album: CatalogAlbum, slug: string) {
    const position = album.tracks.findIndex((track) => track.slug === slug) + 1;
    const track = album.tracks[position - 1];
    if (!track) throw new Error(`Unknown catalog track: ${album.slug}/${slug}`);
    return { track, position };
}

export interface MusicListeningLink {
    service: "Spotify" | "Apple Music" | "Deezer";
    url: string;
}

export function musicListeningLinks(
    type: "album" | "track",
    item: Pick<CatalogAlbum, "appleMusicId" | "spotifyId" | "deezerId">,
) {
    const links: [MusicListeningLink, ...MusicListeningLink[]] = [
        {
            service: "Apple Music",
            url: appleMusicUrl(
                type === "album" ? "album" : "song",
                item.appleMusicId,
            ),
        },
    ];
    if (item.spotifyId)
        links.unshift({
            service: "Spotify",
            url: spotifyUrl(type, item.spotifyId),
        });
    if (item.deezerId)
        links.push({ service: "Deezer", url: deezerUrl(type, item.deezerId) });
    return links;
}

const dateFormat = new Intl.DateTimeFormat("en-US", {
    dateStyle: "long",
    timeZone: "UTC",
});

export function formatMusicDate(date: CatalogAlbum["date"] | NonNullable<CatalogTrack["visual"]>["publishedAt"]) {
    return dateFormat.format(new Date(date));
}

export function formatTrackDuration(duration: CatalogTrack["duration"]) {
    return formatMusicSeconds(getDisplayedDurationSeconds(duration));
}

export function getDisplayedDurationSeconds(
    duration: CatalogTrack["duration"],
) {
    const [, minutes = "0", seconds = "0"] =
        /^PT(?:(\d+)M)?(?:(\d+)(?:\.\d+)?S)?$/.exec(duration) ?? [];
    return Number(minutes) * 60 + Number(seconds);
}

export function formatMusicSeconds(seconds: number) {
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export function getTrackComposition(album: CatalogAlbum, track: CatalogTrack) {
    const source = track.compositionSlug
        ? album.tracks.find(
              (original) => original.slug === track.compositionSlug,
          )
        : track;
    return source?.writingCredit ? source : undefined;
}

export function getTrackWritingCredit(
    album: CatalogAlbum,
    track: CatalogTrack,
) {
    const credit = getTrackComposition(album, track)?.writingCredit;
    if (!credit) return;
    return {
        label: credit === "duo-composers" ? "Composers" : "Songwriters",
        names:
            credit === "gangstas-paradise-songwriters"
                ? coverSongwriters
                : founders.map((member) => member.creditName),
    };
}
