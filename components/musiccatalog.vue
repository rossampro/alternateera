<script setup lang="ts">
import {
    formatMusicDate,
    musicCatalog,
    musicListeningLinks,
} from "../shared/music-catalog";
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
                        formatMusicDate(album.date)
                    }}</time>
                </summary>
                <MusicListeningLinks
                    :links="musicListeningLinks('album', album)"
                    :title="album.name"
                    class="mt-2"
                />
                <p v-if="album.upc" class="mt-1">UPC: {{ album.upc }}</p>
                <MusicTracklist :album="album" class="mt-3" />
            </details>
        </div>
    </details>
</template>
