export interface AlbumDraft {
  title: string;
  artist: string;
}

export interface Album extends AlbumDraft {
  id: number;
}

const endpoint = '/api/albums';

async function request<T>(init: RequestInit): Promise<T> {
  const response = await fetch(endpoint, init);
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  return response.json();
}

export function getAlbums(signal: AbortSignal) {
  return request<Album[]>({ signal });
}

export function createAlbum(draft: AlbumDraft) {
  return request<Album>({
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(draft),
  });
}
