type OEmbedResponse = {
  title?: string;
  thumbnail_url?: string;
  author_name?: string;
};

export async function fetchYoutubeOEmbed(canonicalUrl: string): Promise<{
  title: string | null;
  thumbnailUrl: string | null;
}> {
  const endpoint = new URL("https://www.youtube.com/oembed");
  endpoint.searchParams.set("url", canonicalUrl);
  endpoint.searchParams.set("format", "json");

  const res = await fetch(endpoint.toString());
  if (!res.ok) {
    return { title: null, thumbnailUrl: null };
  }

  const data = (await res.json()) as OEmbedResponse;
  return {
    title: data.title ?? null,
    thumbnailUrl: data.thumbnail_url ?? null,
  };
}
