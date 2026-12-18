import { AudioLines, LoaderCircle, RefreshCw, Unplug } from 'lucide-react';
import { AlbumForm } from './AlbumForm';
import { AlbumList } from './AlbumList';
import { useAlbums } from './useAlbums';

export function App() {
  const { albums, status, reload, addAlbum } = useAlbums();

  return (
    <main>
      <header className="hero">
        <div className="brand"><AudioLines size={26} strokeWidth={2.6} aria-hidden="true" />Vinyl Shelf</div>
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
          <div className="arm"><div /></div>
        </div>
      </header>

      <div className="layout">
        <AlbumForm disabled={status !== 'success'} onAdd={async draft => { await addAlbum(draft); }} />
        <section aria-labelledby="shelf">
          <div className="toolbar">
            <h2 id="shelf">На полке {status === 'success' && <span className="count">{albums.length}</span>}</h2>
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
                <button onClick={reload}><RefreshCw size={17} aria-hidden="true" />Повторить загрузку</button>
              </div>
            )}
            {status === 'success' && <AlbumList albums={albums} />}
          </div>
        </section>
      </div>
    </main>
  );
}
