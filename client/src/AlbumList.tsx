import type { Album } from './api';

export function AlbumList({ albums }: { albums: Album[] }) {
  if (!albums.length) {
    return (
      <div className="empty">
        <div className="sleeve art-1" aria-hidden="true" />
        <h3>На полке пока пусто</h3>
        <p>Добавьте первую пластинку через форму.</p>
      </div>
    );
  }

  return (
    <ul className="albums">
      {albums.map(({ id, title, artist }) => (
        <li key={id}>
          <div className={`sleeve art-${id % 6}`} aria-hidden="true" />
          <div className="details">
            <h3>{title}</h3>
            <p>{artist}</p>
          </div>
          <span className="number">№ {String(id).padStart(3, '0')}</span>
        </li>
      ))}
    </ul>
  );
}
