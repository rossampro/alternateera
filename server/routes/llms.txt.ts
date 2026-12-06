import { renderMusicLlms } from "../utils/renderMusicLlms";

const document = renderMusicLlms();

export default defineEventHandler((event) => {
    assertMethod(event, "GET", true);
    setResponseHeader(event, "Content-Type", "text/plain; charset=utf-8");
    return document;
});
