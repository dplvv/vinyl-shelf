const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { NestFactory } = require('@nestjs/core');
const { AppModule } = require('../dist/app.module');

let app;
let url;

before(async () => {
  app = await NestFactory.create(AppModule, { logger: false });
  await app.listen(0, '127.0.0.1');
  url = (await app.getUrl()) + '/albums';
});

after(() => app.close());

function post(body) {
  return fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

async function list() {
  const response = await fetch(url);
  assert.equal(response.status, 200);
  return response.json();
}

test('GET начинает с пустой коллекции, затем возвращает ответы POST от новых к старым', async () => {
  assert.deepEqual(await list(), []);
  const first = await post({ title: '  In Rainbows  ', artist: ' Radiohead ' });
  assert.equal(first.status, 201);
  const album = await first.json();
  assert.deepEqual(album, { id: 1, title: 'In Rainbows', artist: 'Radiohead' });
  assert.deepEqual(await list(), [album]);

  const second = await post({ title: 'Кино', artist: 'Кино' });
  assert.equal(second.status, 201);
  const next = await second.json();
  assert.notEqual(next.id, album.id);
  assert.deepEqual(await list(), [next, album]);
});

test('400 при неверном теле запроса, массив не меняется', async () => {
  const before = await list();
  const invalid = [{}, [], { title: 'Без исполнителя' }, { artist: 'Без названия' }];
  for (const value of ['', ' ', '   ', '\n\t', null, 11, [], {}, 'a'.repeat(101)]) {
    invalid.push({ title: value, artist: 'Кино' }, { title: 'Кино', artist: value });
  }

  for (const body of invalid) {
    const response = await post(body);
    assert.equal(response.status, 400, JSON.stringify(body));
    assert.equal((await response.json()).statusCode, 400);
  }
  assert.deepEqual(await list(), before);
});

test('по 100 символов после trim допустимо, лишние поля игнорируются', async () => {
  const title = 'Я'.repeat(100);
  const artist = 'А'.repeat(100);
  const response = await post({ title: ' ' + title, artist, id: -1, extra: true });
  assert.equal(response.status, 201);
  const album = await response.json();
  assert.ok(album.id > 0);
  assert.deepEqual(album, { id: album.id, title, artist });
});
