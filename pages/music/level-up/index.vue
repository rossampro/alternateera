<script setup lang="ts">
import { artistName } from "../../../shared/music-artist";
import {
    formatMusicDate,
    formatTrackDuration,
    getCatalogAlbum,
    getMusicBrainzRelease,
    musicListeningLinks,
    musicPagePaths,
    releaseFormats,
    youtubeWatchUrl,
} from "../../../shared/music-catalog";

const album = getCatalogAlbum("level-up");
const musicBrainzRelease = getMusicBrainzRelease(album);
const releaseDate = formatMusicDate(album.date);
const listeningLinks = musicListeningLinks("album", album);
const titleTrackVisual = album.tracks[0]?.visual;
const title = `${album.name} | ${artistName}`;
const artworkAlt = `${album.name} album cover by ${artistName}`;
const description = `${album.name} is an independent alternative hip-hop album by ${artistName}, released ${releaseDate}. Stream the album and explore all ${album.tracks.length} tracks and their credits.`;

useSeoMeta({
    title: album.name,
    description,
    ogTitle: title,
    ogDescription: description,
    ogImage: album.artworkUrl,
    ogImageAlt: artworkAlt,
});
useMusicSchema({ album });
</script>

<template>
    <article class="mx-auto max-w-5xl px-4 py-10 sm:py-16">
        <NuxtLink :to="musicPagePaths.discography" class="link link-secondary">
            Back to discography
        </NuxtLink>

        <header
            class="rounded-box border-secondary/30 bg-base-200 mt-6 grid gap-6 border p-5 sm:p-8 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:items-center md:gap-8"
        >
            <img
                v-if="album.artworkUrl"
                :src="album.artworkUrl"
                :alt="artworkAlt"
                width="1000"
                height="1000"
                class="rounded-box h-auto w-full max-w-sm"
            />
            <div>
                <h1
                    class="text-5xl font-black tracking-tight uppercase sm:text-6xl"
                >
                    {{ album.name }}
                </h1>
                <p class="mt-2 text-xl">
                    By
                    <NuxtLink to="/about" class="link link-secondary">{{
                        artistName
                    }}</NuxtLink>
                </p>

                <dl class="mt-6 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                    <div>
                        <dt class="font-bold">Released</dt>
                        <dd>
                            <time :datetime="album.date">{{
                                releaseDate
                            }}</time>
                        </dd>
                    </div>
                    <div>
                        <dt class="font-bold">Format</dt>
                        <dd>
                            {{ releaseFormats[album.format] }} ·
                            {{ album.tracks.length }} tracks
                        </dd>
                    </div>
                    <div v-if="album.genre">
                        <dt class="font-bold">Genre</dt>
                        <dd>{{ album.genre }}</dd>
                    </div>
                    <div v-if="album.upc">
                        <dt class="font-bold">UPC</dt>
                        <dd>{{ album.upc }}</dd>
                    </div>
                    <div v-if="album.spotifyDuration">
                        <dt class="font-bold">Runtime (Spotify)</dt>
                        <dd>
                            {{ formatTrackDuration(album.spotifyDuration) }}
                        </dd>
                    </div>
                </dl>

                <MusicListeningLinks
                    :links="listeningLinks"
                    :title="album.name"
                    prominent
                    class="mt-6"
                />
                <a
                    v-if="titleTrackVisual"
                    :href="youtubeWatchUrl(titleTrackVisual.videoId)"
                    class="link link-secondary mt-4 inline-block"
                >
                    Watch the title track’s official animated visual on YouTube
                </a>
                <p v-if="musicBrainzRelease" class="mt-2">
                    <a
                        :href="musicBrainzRelease.editionUrl"
                        class="link link-secondary"
                    >
                        Digital release on MusicBrainz
                    </a>
                </p>
            </div>
        </header>

        <section aria-labelledby="tracklist-heading" class="mt-10">
            <h2 id="tracklist-heading" class="mb-5 text-3xl font-black">
                Tracklist
            </h2>
            <MusicTracklist :album="album" />
        </section>
    </article>
</template>
