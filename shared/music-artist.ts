import musicBrainz from "./ae-musicbrainz.json";

export const siteOrigin = "https://www.alternateera.com";
export const artistName = "Alternate Era";
export const artistMusicBrainzUrl = musicBrainz.artist.url;
export const artistId = `${siteOrigin}/#identity`;
export const artistBio =
    "An independent alternative hip-hop duo and multimedia creator collective. Their music blends hip-hop with alternative rock, psychedelic textures, and electronic production.";
export const artistFoundingDate = "2018-01";
export const artistLocations = {
    founding: "San Diego, California",
    current: ["San Diego, California", "Manhattan, New York"],
} as const;
export const artistProfiles = {
    Spotify: "https://open.spotify.com/artist/6cMj7gCifUnUqsc6QJn2Y8",
    "Apple Music": "https://music.apple.com/us/artist/alternate-era/1387195090",
    Deezer: "https://www.deezer.com/artist/14839079",
    YouTube: "https://www.youtube.com/@alternateeraofficial",
    Instagram: "https://www.instagram.com/alternateera",
    TikTok: "https://www.tiktok.com/@alternateera",
    X: "https://x.com/AlternateEra",
    MusicBrainz: artistMusicBrainzUrl,
};

export const artistPressLinks = [
    {
        title: "SDVoyager interview with Ross A.M. and C-Lock the Watchman",
        url: "https://sdvoyager.com/interview/story-lesson-highlights-with-ross-a-m-c-lock-the-watchman-of-la-mesa-highlight/",
    },
    {
        title: "SDVoyager: Was there ever a time you almost gave up?",
        url: "https://sdvoyager.com/was-there-ever-a-time-you-almost-gave-up-2/",
    },
    {
        title: "SOMA San Diego: Era of Chaoz",
        url: "https://www.somasandiego.com/event/19gz-and-alternate-era-present-era-of-chao/",
    },
];

export const founders = [
    {
        slug: "founder-ross",
        name: "Ross A.M.",
        creditName: "Ross Alexander Martin",
        aliases: [],
        roles: ["Producer", "Multi-instrumentalist", "Vocalist"],
    },
    {
        slug: "founder-clock",
        name: "C-Lock the Watchman",
        creditName: "Christopher William Lockhart",
        aliases: ["C-Lock", "Jetultra"],
        roles: ["Emcee", "Lyricist", "Art director"],
        profile: "https://jetultra.deviantart.com/",
    },
] as const;

export const coverSongwriters = [
    "Stevie Wonder",
    "Larry Sanders",
    "Doug Rasheed",
    "Artis Ivey Jr.",
];
