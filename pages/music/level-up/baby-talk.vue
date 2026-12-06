<script setup lang="ts">
import { artistName, founders } from "../../../shared/music-artist";
import {
    featuredArtists,
    formatMusicDate,
    formatTrackDuration,
    getCatalogAlbum,
    getCatalogTrack,
    getMusicBrainzRecordingUrl,
    getTrackWritingCredit,
    musicListeningLinks,
    musicPagePaths,
} from "../../../shared/music-catalog";

const album = getCatalogAlbum("level-up");
const { track, position } = getCatalogTrack(album, "baby-talk");
const musicBrainzUrl = getMusicBrainzRecordingUrl(album, track);
const albumPath = album.pagePath ?? musicPagePaths.levelUp;
const releaseDate = formatMusicDate(album.date);
const duration = formatTrackDuration(track.duration);
const writingCredit = getTrackWritingCredit(album, track);
const listeningLinks = musicListeningLinks("track", track);
const previousTrack = album.tracks[position - 2];
const nextTrack = album.tracks[position];
const nextTrackGuests = nextTrack?.featuredArtists
    ?.map((slug) => featuredArtists[slug].name)
    .join(", ");
const artworkAlt = `${album.name} album cover by ${artistName}`;
const description = `Listen to “${track.name},” track ${position} on ${album.name} by ${artistName}, released ${releaseDate}. Find recording details and composition credits.`;

useSeoMeta({
    title: track.name,
    description,
    ogTitle: `${track.name} | ${artistName}`,
    ogDescription: description,
    ogImage: album.artworkUrl,
    ogImageAlt: artworkAlt,
});
useMusicSchema({ album, track });
</script>

<template>
    <article class="mx-auto max-w-5xl px-4 py-10 sm:py-16">
        <nav aria-label="Music" class="flex flex-wrap gap-x-5 gap-y-2">
            <NuxtLink
                :to="musicPagePaths.discography"
                class="link link-secondary"
            >
                Discography
            </NuxtLink>
            <NuxtLink :to="albumPath" class="link link-secondary">
                {{ album.name }} album
            </NuxtLink>
        </nav>

        <header
            class="rounded-box border-secondary/30 bg-base-200 mt-6 grid gap-6 border p-5 sm:p-8 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:items-center md:gap-8"
        >
            <figure v-if="album.artworkUrl" class="max-w-sm">
                <img
                    :src="album.artworkUrl"
                    :alt="artworkAlt"
                    width="1000"
                    height="1000"
                    class="rounded-box h-auto w-full"
                />
                <figcaption class="mt-2 text-sm">
                    {{ album.name }} album artwork
                </figcaption>
            </figure>
            <div>
                <p class="mb-2 text-sm">
                    Track {{ position }} of {{ album.tracks.length }} on
                    <NuxtLink :to="albumPath" class="link link-secondary">{{
                        album.name
                    }}</NuxtLink>
                </p>
                <h1
                    class="text-5xl font-black tracking-tight uppercase sm:text-6xl"
                >
                    {{ track.name }}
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
                        <dt class="font-bold">Duration</dt>
                        <dd>
                            <time :datetime="track.duration">{{
                                duration
                            }}</time>
                        </dd>
                    </div>
                    <div v-if="track.isrc">
                        <dt class="font-bold">ISRC</dt>
                        <dd>{{ track.isrc }}</dd>
                    </div>
                    <div v-if="track.explicit">
                        <dt class="font-bold">Content</dt>
                        <dd>Explicit</dd>
                    </div>
                </dl>
                <MusicListeningLinks
                    :links="listeningLinks"
                    :title="track.name"
                    prominent
                    class="mt-6"
                />
            </div>
        </header>

        <section
            aria-labelledby="about-track-heading"
            class="mt-10 max-w-2xl space-y-3"
        >
            <h2 id="about-track-heading" class="text-3xl font-black">
                About the track
            </h2>
            <p v-if="previousTrack && nextTrack">
                On <em>{{ album.name }}</em
                >, “{{ track.name }}” follows “{{ previousTrack.name }}” and
                leads into “{{ nextTrack.name }}”<template
                    v-if="nextTrackGuests"
                    >, featuring {{ nextTrackGuests }}</template
                >.
            </p>
            <p>
                {{ founders[0].name }} and {{ founders[1].name }} collaborated
                on the track as {{ artistName }}.
            </p>
            <p v-if="musicBrainzUrl">
                <a :href="musicBrainzUrl" class="link link-secondary">
                    View the Baby Talk recording on MusicBrainz
                </a>
            </p>
            <dl v-if="writingCredit">
                <dt class="font-bold">{{ writingCredit.label }}</dt>
                <dd>{{ writingCredit.names.join(", ") }}</dd>
            </dl>
        </section>
    </article>
</template>
