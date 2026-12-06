export interface YouTubeSnippet {
    title: string;
    description: string;
    publishedAt: string;
    thumbnails: Record<string, { url: string; width?: number; height?: number }>;
}
