import { BadRequestException, Injectable } from '@nestjs/common';

export interface Album {
  id: number;
  title: string;
  artist: string;
}

@Injectable()
export class AlbumsService {
  private readonly albums: Album[] = [];
  private nextId = 1;

  findAll(): Album[] {
    return [...this.albums];
  }

  create(body: unknown): Album {
    if (
      !body ||
      typeof body !== 'object' ||
      !('title' in body) ||
      !('artist' in body)
    ) {
      throw new BadRequestException('Укажите название и исполнителя');
    }

    const title = this.readField(body.title, 'Название');
    const artist = this.readField(body.artist, 'Исполнитель');
    const album = { id: this.nextId++, title, artist };

    this.albums.unshift(album);
    return album;
  }

  private readField(value: unknown, label: string): string {
    const text = typeof value === 'string' ? value.trim() : '';

    if (!text || text.length > 100) {
      throw new BadRequestException(
        `Поле «${label}» должно содержать от 1 до 100 символов`,
      );
    }

    return text;
  }
}
