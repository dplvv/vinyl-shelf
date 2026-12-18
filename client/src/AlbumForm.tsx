import { useRef, useState, type FormEvent } from 'react';
import { Info, Plus } from 'lucide-react';
import type { AlbumDraft } from './api';

interface AlbumFormProps {
  disabled: boolean;
  onAdd: (draft: AlbumDraft) => Promise<void>;
}

export function AlbumForm({ disabled, onAdd }: AlbumFormProps) {
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [invalid, setInvalid] = useState<keyof AlbumDraft>();
  const titleRef = useRef<HTMLInputElement>(null);
  const artistRef = useRef<HTMLInputElement>(null);

  function clearError() {
    setError('');
    setInvalid(undefined);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || disabled) return;

    const draft = { title: title.trim(), artist: artist.trim() };
    if (!draft.title || !draft.artist) {
      const missingTitle = !draft.title;
      setInvalid(missingTitle ? 'title' : 'artist');
      setError(missingTitle ? 'Введите название альбома.' : 'Укажите исполнителя.');
      (missingTitle ? titleRef : artistRef).current?.focus();
      return;
    }

    clearError();
    setPending(true);
    try {
      await onAdd(draft);
      setTitle('');
      setArtist('');
      titleRef.current?.focus();
    } catch {
      setError(
        'Не удалось добавить пластинку. Проверьте подключение к серверу и повторите попытку.',
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      className="panel"
      onSubmit={submit}
      onChange={clearError}
      noValidate
      aria-labelledby="form-title"
    >
      <h2 id="form-title">Новая пластинка</h2>
      <label htmlFor="title">Название альбома</label>
      <input
        id="title"
        ref={titleRef}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Например, Abbey Road"
        required
        maxLength={100}
        readOnly={pending}
        aria-invalid={invalid === 'title'}
        aria-describedby={invalid === 'title' ? 'error' : undefined}
      />
      <label htmlFor="artist">Исполнитель</label>
      <input
        id="artist"
        ref={artistRef}
        value={artist}
        onChange={(e) => setArtist(e.target.value)}
        placeholder="Например, The Beatles"
        required
        maxLength={100}
        readOnly={pending}
        aria-invalid={invalid === 'artist'}
        aria-describedby={invalid === 'artist' ? 'error' : undefined}
      />
      {error && (
        <p id="error" role="alert">
          {error}
        </p>
      )}
      <button className="add" disabled={disabled || pending}>
        <Plus size={20} aria-hidden="true" />
        {pending ? 'Добавляем…' : 'Добавить на полку'}
      </button>
      <p className="note">
        <Info size={16} aria-hidden="true" />
        Коллекция хранится в памяти до перезапуска сервера.
      </p>
    </form>
  );
}
