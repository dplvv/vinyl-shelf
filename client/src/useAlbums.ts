import { useEffect, useState } from 'react';
import { createAlbum, getAlbums, type Album, type AlbumDraft } from './api';

type Status = 'loading' | 'success' | 'error';

export function useAlbums() {
  const [albums, setAlbums] = useState<Album[]>([]);
  const [status, setStatus] = useState<Status>('loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    getAlbums(signal)
      .then((items) => {
        if (signal.aborted) return;
        setAlbums(items);
        setStatus('success');
      })
      .catch(() => {
        if (!signal.aborted) setStatus('error');
      });

    return () => controller.abort();
  }, [attempt]);

  function reload() {
    setStatus('loading');
    setAttempt((value) => value + 1);
  }

  async function addAlbum(draft: AlbumDraft) {
    const created = await createAlbum(draft);
    setAlbums((current) => [created, ...current]);
    return created;
  }

  return { albums, status, reload, addAlbum };
}
