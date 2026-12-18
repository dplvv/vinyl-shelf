import { expect, test, type Page } from '@playwright/test';

const api = '/api/albums';

async function submit(page: Page, title: string, artist: string) {
  await page.getByLabel('Название альбома').fill(title);
  await page.getByLabel('Исполнитель', { exact: true }).fill(artist);
  await page.getByRole('button', { name: 'Добавить на полку' }).click();
}

test('GET, добавление с активным поиском и повторный GET', async ({ page }) => {
  // Приостанавливаем только первый GET, чтобы надёжно увидеть загрузку.
  let resume!: () => void;
  const gate = new Promise<void>((resolve) => {
    resume = resolve;
  });
  await page.route(
    api,
    async (route) => {
      await gate;
      await route.continue();
    },
    { times: 1 },
  );

  await page.goto('/');
  await expect(page.getByText('Загружаем коллекцию…')).toBeVisible();
  resume();
  await expect(page.getByText('На полке пока пусто')).toBeVisible();

  const titles = page.locator('li h3');
  await submit(page, 'Kind of Blue', 'Miles Davis');
  await expect(titles).toHaveText(['Kind of Blue']);

  const search = page.getByRole('searchbox');
  await search.fill('неизвестно');
  await expect(page.getByText('Ничего не найдено')).toBeVisible();
  await search.fill('  miLES ');
  await expect(titles).toHaveText(['Kind of Blue']);

  const post = page.waitForResponse(
    (r) => r.url().endsWith(api) && r.request().method() === 'POST',
  );
  await submit(page, 'Группа крови', 'Кино');
  const response = await post;
  expect(response.status()).toBe(201);
  const album = await response.json();
  expect(album).toEqual({ id: 2, title: 'Группа крови', artist: 'Кино' });
  await expect(search).toHaveValue('');
  await expect(titles).toHaveText(['Группа крови', 'Kind of Blue']);
  await search.fill('bLuE');
  await expect(titles).toHaveText(['Kind of Blue']);

  const get = page.waitForResponse((r) => r.url().endsWith(api) && r.request().method() === 'GET');
  await page.reload();
  expect((await (await get).json())[0]).toEqual(album);
  await expect(titles).toHaveText(['Группа крови', 'Kind of Blue']);
});

test('форма не отправляет пустые поля, API их тоже отклоняет', async ({ page, request }) => {
  await page.goto('/');
  const before = await (await request.get(api)).json();
  const posts: string[] = [];
  page.on('request', (req) => {
    if (req.method() === 'POST') posts.push(req.url());
  });

  for (const value of ['', ' ', '   ']) {
    for (const body of [
      { title: value, artist: 'Кино' },
      { title: 'Кино', artist: value },
    ]) {
      await submit(page, body.title, body.artist);
      await expect(page.getByRole('alert')).toBeVisible();
      const response = await request.post(api, { data: body });
      expect(response.status()).toBe(400);
    }
  }
  expect(posts).toHaveLength(0);
  expect(await (await request.get(api)).json()).toEqual(before);
  await expect(page.getByRole('listitem')).toHaveCount(before.length);
});

test('повтор после обрыва GET и сохранение формы при HTTP 500', async ({ page }) => {
  await page.route(api, (route) => route.abort(), { times: 1 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Повторить загрузку' }).click();
  await expect(page.getByRole('button', { name: 'Добавить на полку' })).toBeEnabled();

  const rows = page.getByRole('listitem');
  const before = await rows.count();
  await page.route(api, (route) => route.fulfill({ status: 500 }), { times: 1 });
  await submit(page, 'Blue Train', 'John Coltrane');
  await expect(page.getByRole('alert')).toContainText('Не удалось добавить');
  await expect(page.getByLabel('Название альбома')).toHaveValue('Blue Train');
  await expect(rows).toHaveCount(before);
});
