import { artistProfiles } from "../shared/music-artist";

class Link {
    name: string;
    uri: string;
    icon: string;

    constructor(name: string, uri: string, icon: string) {
        this.name = name;
        this.uri = uri;
        this.icon = icon;
    }
}

const links: Link[] = [
    new Link(
        "Apple",
        artistProfiles["Apple Music"],
        "simple-icons:applemusic",
    ),
    new Link(
        "Spotify",
        artistProfiles.Spotify,
        "simple-icons:spotify",
    ),
    new Link(
        "Instagram",
        artistProfiles.Instagram,
        "simple-icons:instagram",
    ),
    new Link("X",
        artistProfiles.X,
        "simple-icons:x"),
    new Link(
        "Youtube",
        artistProfiles.YouTube,
        "simple-icons:youtube",
    ),
    new Link(
        "TikTok",
        artistProfiles.TikTok,
        "simple-icons:tiktok",
    ),
    new Link(
        "BlueSky",
        "https://bsky.app/profile/alternateera.bsky.social",
        "simple-icons:bluesky",
    ),
    new Link(
        "Patreon",
        "https://patreon.com/AlternateEra?utm_medium=unknown&utm_source=join_link&utm_campaign=creatorshare_creator&utm_content=copyLink",
        "simple-icons:patreon",
    ),
];

export function GetSocialLinks() {
    return links;
}

export function GetSpecificLink(name: string) {
    return links.find((link) => link.name === name);
}
