<script setup lang="ts">
import type { MusicListeningLink } from "../shared/music-catalog";

defineProps<{
    links: readonly MusicListeningLink[];
    title: string;
    prominent?: boolean;
}>();
</script>

<template>
    <ul class="flex flex-wrap items-center gap-x-3 gap-y-2">
        <li v-for="(link, index) in links" :key="link.service">
            <a
                :href="link.url"
                :aria-label="`Listen to ${title} on ${link.service}`"
                :class="
                    prominent
                        ? [
                              'btn rounded-none',
                              index === 0
                                  ? 'btn-secondary'
                                  : 'btn-outline btn-secondary',
                          ]
                        : 'link link-secondary'
                "
            >
                {{ prominent ? `Listen on ${link.service}` : link.service }}
            </a>
        </li>
    </ul>
</template>
