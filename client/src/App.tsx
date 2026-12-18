import { useState } from 'react';
import { filterAlbums } from './filterAlbums';
import type { AlbumDraft } from './api';
import { AudioLines, LoaderCircle, RefreshCw, Search, SearchX, Unplug } from 'lucide-react';
import { AlbumForm } from './AlbumForm';
import { AlbumList } from './AlbumList';
import { useAlbums } from './useAlbums';

export function App() {
  const { albums, status, reload, addAlbum } = useAlbums();
  const [query, setQuery] = useState('');
  const visible = filterAlbums(albums, query);

  async function handleAdd(draft: AlbumDraft) {
    await addAlbum(draft);
    setQuery('');
  }

  return (
    <main>
      <header className="hero">
        <div className="brand">
          <AudioLines size={26} strokeWidth={2.6} aria-hidden="true" />
          Vinyl Shelf
        </div>
        <h1>Фонотека</h1>
        <p>Личная коллекция винила</p>
        <div className="player" aria-hidden="true">
          <div className="vinyl">
            <div className="label">
              <strong>STEREO</strong>
              <span>33 ⅓</span>
              <b>A</b>
            </div>
          </div>
          <div className="arm">
            <div />
          </div>
        </div>
      </header>

      <div className="layout">
        <AlbumForm disabled={status !== 'success'} onAdd={handleAdd} />
        <section aria-labelledby="shelf">
          <div className="toolbar">
            <h2 id="shelf">
              На полке {status === 'success' && <span className="count">{albums.length}</span>}
            </h2>
            {albums.length > 0 && (
              <div className="search">
                <Search size={18} aria-hidden="true" />
                <input
                  type="search"
                  aria-label="Поиск по альбому или исполнителю"
                  placeholder="Альбом или исполнитель"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
            )}
          </div>
          <div aria-live="polite">
            {status === 'loading' && (
              <div className="empty" role="status">
                <LoaderCircle className="spinner" size={32} aria-hidden="true" />
                Загружаем коллекцию…
              </div>
            )}
            {status === 'error' && (
              <div className="empty" role="alert">
                <Unplug size={34} aria-hidden="true" />
                <h3>Не удалось загрузить коллекцию</h3>
                <p>Проверьте, запущен ли сервер.</p>
                <button onClick={reload}>
                  <RefreshCw size={17} aria-hidden="true" />
                  Повторить загрузку
                </button>
              </div>
            )}
            {status === 'success' &&
              (albums.length > 0 && visible.length === 0 ? (
                <div className="empty">
                  <SearchX size={32} aria-hidden="true" />
                  <h3>Ничего не найдено</h3>
                  <p>Попробуйте другое название или имя исполнителя.</p>
                  <button onClick={() => setQuery('')}>Сбросить поиск</button>
                </div>
              ) : (
                <AlbumList albums={visible} />
              ))}
          </div>
        </section>
      </div>
    </main>
  );
}
