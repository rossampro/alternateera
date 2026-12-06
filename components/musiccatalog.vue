<script setup lang="ts">
import { coverSongwriters, founders } from "../shared/music-artist";
import {
    appleMusicUrl,
    deezerUrl,
    featuredArtists,
    musicCatalog,
    spotifyUrl,
    type CatalogTrack,
} from "../shared/music-catalog";

const dateFormat = new Intl.DateTimeFormat("en-US", {
    dateStyle: "long",
    timeZone: "UTC",
});
const founderCredits = founders.map((member) => member.creditName).join(", ");

function trackDuration(duration: CatalogTrack["duration"]) {
    const [, minutes = "0", seconds = "0"] =
        /^PT(?:(\d+)M)?(?:(\d+)(?:\.\d+)?S)?$/.exec(duration) ?? [];
    return `${minutes}:${seconds.padStart(2, "0")}`;
}
</script>

<template>
    <details class="mt-8">
        <summary class="cursor-pointer font-bold">
            Full discography and tracklists
        </summary>
        <div class="mt-4 space-y-3">
            <details
                v-for="album in musicCatalog"
                :key="album.slug"
                class="rounded-box border-base-300 border p-4"
            >
                <summary class="cursor-pointer">
                    <strong>{{ album.name }}</strong> ·
                    <time :datetime="album.date">{{
                        dateFormat.format(new Date(album.date))
                    }}</time>
                </summary>
                <p class="mt-2 flex flex-wrap gap-x-3">
                    <a
                        :href="appleMusicUrl('album', album.appleMusicId)"
                        class="link"
                        >Apple Music</a
                    >
                    <a
                        v-if="album.spotifyId"
                        :href="spotifyUrl('album', album.spotifyId)"
                        class="link"
                        >Spotify</a
                    >
                    <a
                        v-if="album.deezerId"
                        :href="deezerUrl('album', album.deezerId)"
                        class="link"
                        >Deezer</a
                    >
                    <span v-if="album.upc">UPC: {{ album.upc }}</span>
                </p>
                <ol class="mt-3 list-decimal space-y-2 pl-6">
                    <li v-for="track in album.tracks" :key="track.slug">
                        <a
                            :href="appleMusicUrl('song', track.appleMusicId)"
                            class="link"
                            >{{ track.name }}</a
                        >
                        <span v-if="track.featuredArtists?.length">
                            (feat.
                            {{
                                track.featuredArtists
                                    .map((slug) => featuredArtists[slug].name)
                                    .join(", ")
                            }})
                        </span>
                        · {{ trackDuration(track.duration) }}
                        <span v-if="track.isrc"> · ISRC: {{ track.isrc }}</span>
                        <div
                            v-if="track.writingCredit || track.compositionSlug"
                            class="text-base-content/70 text-sm"
                        >
                            {{
                                track.writingCredit === "duo-composers"
                                    ? "Composers"
                                    : "Songwriters"
                            }}:
                            {{
                                track.writingCredit ===
                                "gangstas-paradise-songwriters"
                                    ? coverSongwriters.join(", ")
                                    : founderCredits
                            }}
                        </div>
                    </li>
                </ol>
            </details>
        </div>
    </details>
</template>
