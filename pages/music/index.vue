<script setup lang="ts">
import { artistName } from "../../shared/music-artist";
import {
    formatMusicDate,
    musicCatalog,
    musicListeningLinks,
    musicPagePaths,
    releaseFormats,
} from "../../shared/music-catalog";

const description =
    "Explore Alternate Era’s complete alternative hip-hop discography, from the early EPs and singles to Level Up, with official streaming links.";

useSeoMeta({
    title: "Music & Discography",
    description,
    ogTitle: `Music & Discography | ${artistName}`,
    ogDescription: description,
});
useMusicSchema({ includeCatalog: true });

const releases = musicCatalog.map((album) => ({
    album,
    featured: album.pagePath === musicPagePaths.levelUp,
    links: musicListeningLinks("album", album),
}));
</script>

<template>
    <div class="bg-base-100 px-4 py-12 sm:px-6 sm:py-20">
        <div class="mx-auto max-w-5xl">
            <header class="mb-10 max-w-3xl sm:mb-12">
                <p
                    class="text-secondary mb-2 text-sm font-bold tracking-widest uppercase"
                >
                    {{ artistName }}
                </p>
                <h1
                    class="text-4xl font-black tracking-tight uppercase sm:text-6xl"
                >
                    Discography
                </h1>
                <p class="text-base-content/85 mt-4 max-w-2xl text-lg">
                    Explore every Alternate Era release, from our early EPs and
                    singles to <em>Level Up</em>. Find release dates and
                    official streaming links below.
                </p>
                <NuxtLink
                    to="/about"
                    class="link link-secondary mt-3 inline-block"
                >
                    Meet the duo behind the music
                </NuxtLink>
            </header>

            <ol class="grid list-none gap-5 sm:grid-cols-2" role="list">
                <li
                    v-for="{ album, featured, links } in releases"
                    :key="album.slug"
                    :class="{ 'sm:col-span-2': featured }"
                >
                    <article
                        class="rounded-box bg-base-200 grid h-full gap-5 border p-5"
                        :class="
                            featured
                                ? 'border-secondary/50 box-neon-secondary items-center sm:grid-cols-[minmax(0,1fr)_minmax(0,16rem)] sm:gap-8 sm:p-8'
                                : 'border-base-300 sm:p-6'
                        "
                    >
                        <div>
                            <p
                                v-if="featured"
                                class="text-secondary mb-2 text-sm font-bold tracking-widest uppercase"
                            >
                                Featured album
                            </p>
                            <h2
                                class="font-black"
                                :class="
                                    featured
                                        ? 'text-4xl uppercase sm:text-5xl'
                                        : 'text-2xl'
                                "
                            >
                                {{ album.name }}
                            </h2>
                            <p class="text-base-content/85 mt-2 mb-4 text-sm">
                                <time :datetime="album.date">{{
                                    formatMusicDate(album.date)
                                }}</time>
                                <span aria-hidden="true"> · </span
                                >{{ releaseFormats[album.format] }}
                                <span aria-hidden="true"> · </span
                                >{{ album.tracks.length }}
                                {{
                                    album.tracks.length === 1
                                        ? "track"
                                        : "tracks"
                                }}
                                <template v-if="album.genre">
                                    <span aria-hidden="true"> · </span
                                    >{{ album.genre }}
                                </template>
                            </p>
                            <NuxtLink
                                v-if="album.pagePath"
                                :to="album.pagePath"
                                class="link link-secondary mb-4 inline-block font-bold"
                            >
                                Explore {{ album.name }}
                            </NuxtLink>
                            <MusicListeningLinks
                                :links="links"
                                :title="album.name"
                                :prominent="featured"
                            />
                        </div>
                        <img
                            v-if="album.artworkUrl"
                            :src="album.artworkUrl"
                            :alt="`${album.name} cover art`"
                            width="1000"
                            height="1000"
                            :loading="featured ? 'eager' : 'lazy'"
                            class="rounded-box border-base-300 aspect-square w-full max-w-64 border object-cover"
                        />
                        <details class="col-span-full">
                            <summary class="cursor-pointer font-semibold">
                                Tracklist
                                <span class="sr-only"
                                    >for {{ album.name }}</span
                                >
                            </summary>
                            <MusicTracklist :album="album" class="mt-3" />
                        </details>
                    </article>
                </li>
            </ol>
        </div>
    </div>
</template>
