<script setup lang="ts">
import {
    featuredArtists,
    formatTrackDuration,
    getTrackWritingCredit,
    musicListeningLinks,
    type CatalogAlbum,
} from "../shared/music-catalog";

const props = defineProps<{ album: CatalogAlbum }>();
const rows = computed(() =>
    props.album.tracks.map((track) => ({
        track,
        credit: getTrackWritingCredit(props.album, track),
        features: track.featuredArtists
            ?.map((slug) => featuredArtists[slug].name)
            .join(", "),
        links: musicListeningLinks("track", track),
    })),
);
</script>

<template>
    <ol class="list-decimal space-y-3 pl-6">
        <li
            v-for="{ track, credit, features, links } in rows"
            :key="track.slug"
        >
            <p>
                <NuxtLink
                    v-if="track.pagePath"
                    :to="track.pagePath"
                    class="link link-secondary font-semibold"
                >
                    {{ track.name }}
                </NuxtLink>
                <strong v-else>{{ track.name }}</strong>
                <span v-if="features"> (feat. {{ features }})</span>
                · {{ formatTrackDuration(track.duration) }}
                <span v-if="track.explicit"> · Explicit</span>
            </p>
            <p v-if="track.isrc" class="text-base-content/70 text-sm">
                ISRC: {{ track.isrc }}
            </p>
            <p v-if="credit" class="text-base-content/70 text-sm">
                {{ credit.label }}: {{ credit.names.join(", ") }}
            </p>
            <MusicListeningLinks
                :links="links"
                :title="track.name"
                class="mt-1 text-sm"
            />
        </li>
    </ol>
</template>
