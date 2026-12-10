/**
 * e-Gov 認証サーバ (account*.e-gov.go.jp/auth) の応答を JSON として読む。
 *
 * 本番の認証サーバは Akamai の後ろにあり、Worker が米国のデータセンター (SEA / LAX) で
 * 動いたときに JSON ではなく Akamai の HTML (`<HTML><HEAD>...`) が返ることがある。
 * そのまま `res.json()` すると "Unexpected token '<'" の 500 になり、ログに理由が残らない。
 * ここでは本文を text で読み、JSON でなければ 502 に変えて先頭を残す。
 */
export async function readEgovAuthJson(res: Response, label: string): Promise<unknown> {
  const text = await res.text()
  try {
    return JSON.parse(text)
  }
  catch {
    const head = text.slice(0, 300)
    console.error(`[egov ${label}] non-JSON response`, res.status, res.headers.get('content-type'), head)
    throw createError({
      statusCode: 502,
      statusMessage: `e-Gov ${label} returned non-JSON (HTTP ${res.status})`,
      data: { upstreamStatus: res.status, body: head },
    })
  }
}
