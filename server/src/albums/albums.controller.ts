import { Body, Controller, Get, Post } from '@nestjs/common';
import { AlbumsService } from './albums.service';

@Controller('albums')
export class AlbumsController {
  constructor(private readonly albums: AlbumsService) {}

  @Get()
  findAll() {
    return this.albums.findAll();
  }

  @Post()
  create(@Body() body: unknown) {
    return this.albums.create(body);
  }
}
