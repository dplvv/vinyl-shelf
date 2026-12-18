import type { Album } from './api';

export function filterAlbums(albums: Album[], query: string): Album[] {
  const term = query.trim().toLowerCase();
  if (!term) return albums;

  return albums.filter(
    ({ title, artist }) =>
      title.toLowerCase().includes(term) ||
      artist.toLowerCase().includes(term),
  );
}
