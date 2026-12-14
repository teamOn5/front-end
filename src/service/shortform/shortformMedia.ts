import { gatewayClient } from "@/service/gatewayClient";

/** GET /api/shortforms/{id}/links 의 media (role: video | thumbnail) */
type LinksResponse = { media: { mediaId: number; role: string }[] | null };

/**
 * 숏폼의 영상 · 썸네일 주소. 파일은 /api/shortforms/media/{mediaId} 가 S3 로 넘겨 준다
 * (로그인 토큰은 src/proxy.ts 가 붙인다). 못 읽으면 둘 다 null.
 */
export async function shortformMediaUrls(shortformId: string, accessToken: string | null) {
  const response = await gatewayClient.get<LinksResponse>(
    `/api/shortforms/${encodeURIComponent(shortformId)}/links`,
    {
      headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined,
      timeout: 8000,
    }
  );
  const url = (role: string) => {
    const found = response.data?.media?.find((item) => item.role === role);
    return found ? `/api/shortforms/media/${found.mediaId}` : null;
  };
  return { videoUrl: url("video"), thumbnailUrl: url("thumbnail") };
}
