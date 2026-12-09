import { expect, test } from '@playwright/test'

test('a reader can begin, reveal the confession, and replay the story', async ({ page }) => {
  const pageErrors: string[] = []
  page.on('pageerror', error => pageErrors.push(error.message))

  await page.goto('/')
  await expect(
    page.getByRole('heading', { level: 1, name: 'For the person on my mind.' }),
  ).toBeVisible()
  await expect(page.getByRole('button', { name: 'Enable ambience' })).toHaveAttribute(
    'aria-pressed',
    'false',
  )
  await expect(page.getByRole('heading', { name: 'I like you.', exact: true })).toHaveCount(0)

  await page.getByRole('button', { name: 'Begin', exact: true }).click()
  await expect(page.getByRole('main', { name: 'A few honest words' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'I like you.', exact: true })).toHaveCount(0)

  const firstChapterHeading = page.getByRole('heading', {
    name: 'Let me start here.',
  })
  await firstChapterHeading.scrollIntoViewIfNeeded()
  await expect(firstChapterHeading).toBeVisible()

  const reveal = page.getByRole('button', { name: 'Reveal', exact: true })
  await reveal.focus()
  await reveal.press('Enter')
  await expect(page.getByRole('heading', { name: 'I like you.', exact: true })).toBeVisible()
  await expect(
    page.getByRole('heading', { name: 'The letter ends. The warmth stays.' }),
  ).toBeAttached()

  await page.getByRole('button', { name: 'Read again', exact: true }).click()
  await expect(
    page.getByRole('heading', { level: 1, name: 'For the person on my mind.' }),
  ).toBeVisible()
  await expect(page.getByRole('main', { name: 'A few honest words' })).toHaveCount(0)
  expect(pageErrors).toEqual([])
})

test('the reveal stays usable on a phone with reduced motion', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.getByRole('button', { name: 'Begin', exact: true }).click()

  await expect(page.getByRole('main', { name: 'A few honest words' })).toBeVisible()
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  )
  expect(overflow).toBeLessThanOrEqual(0)

  await page.getByRole('button', { name: 'Reveal', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'I like you.', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Read again', exact: true })).toBeAttached()
  const revealedOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  )
  expect(revealedOverflow).toBeLessThanOrEqual(0)
})

test('letter notes and page navigation remain usable after resizing', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Begin', exact: true }).click()
  const note = page.locator('.letter-note').nth(1)
  await note.locator('summary').click()
  await expect(note).toHaveAttribute('open', '')
  await expect(note.locator('p')).toBeVisible()
  await page.setViewportSize({ width: 390, height: 844 })
  const rail = page.locator('.reading-rail')
  await expect(rail).toBeVisible()
  await expect
    .poll(async () =>
      rail.evaluate(el => Math.round(window.innerHeight - el.getBoundingClientRect().bottom)),
    )
    .toBe(10)
  await page.locator('.letter-contents summary').click()
  const pages = page.getByRole('navigation', { name: 'Available chapters' })
  await expect(pages.getByRole('link', { name: /A possibility/ })).toBeVisible()
  await expect(pages.getByRole('link', { name: /With warmth/ })).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'I like you.', exact: true })).toHaveCount(0)
})

test('every visible story element finishes its entrance while scrolling both ways', async ({
  page,
}) => {
  test.setTimeout(120_000)
  await page.goto('/')
  await page.getByRole('button', { name: 'Begin', exact: true }).click()
  const inspectVisibleMotion = async () => {
    await expect
      .poll(
        () =>
          page.evaluate(() =>
            Array.from(
              document.querySelectorAll<HTMLElement>(
                '[data-motion], .motion-word, .fragment-slot, .confession-word',
              ),
            )
              .filter(el => {
                const rect = el.getBoundingClientRect()
                return (
                  rect.width > 0 &&
                  rect.height > 0 &&
                  rect.top > 80 &&
                  rect.top < innerHeight * 0.75 &&
                  rect.bottom > 80 &&
                  Number(getComputedStyle(el).opacity) < 0.1
                )
              })
              .map(el => el.textContent?.trim().slice(0, 50) || el.className),
          ),
        { timeout: 4000 },
      )
      .toEqual([])
  }
  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 844 })
    for (const direction of [1, -1]) {
      const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)
      for (let step = 0; step <= max + 600; step += 600) {
        const y = direction === 1 ? Math.min(step, max) : Math.max(max - step, 0)
        await page.evaluate(top => window.scrollTo({ top, behavior: 'instant' }), y)
        await page.waitForTimeout(80)
        await inspectVisibleMotion()
      }
    }
  }
  await page.getByRole('button', { name: 'Reveal', exact: true }).click()
  await page.locator('.section-closing').scrollIntoViewIfNeeded()
  await inspectVisibleMotion()
})

test('the bouquet stays gated, blooms fully, and supports replay and reduced motion', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Begin', exact: true }).click()
  await expect(page.locator('#bouquet')).toHaveCount(0)
  await page.getByRole('button', { name: 'Reveal', exact: true }).click()
  await page.getByRole('link', { name: 'There is something growing for you' }).click()
  const petals = page.locator('.bouquet-petal-outer')
  await expect(page.locator('.bouquet-flower')).toHaveCount(7)
  await expect
    .poll(() => petals.last().evaluate(el => new DOMMatrix(getComputedStyle(el).transform).a), {
      timeout: 12_000,
    })
    .toBeCloseTo(1, 1)
  await page.getByRole('button', { name: 'Let them bloom again' }).click()
  await expect
    .poll(() => petals.last().evaluate(el => new DOMMatrix(getComputedStyle(el).transform).a))
    .toBeLessThan(0.2)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.getByRole('button', { name: 'Let them bloom again' })).toHaveCount(0)
  await expect
    .poll(() => petals.last().evaluate(el => new DOMMatrix(getComputedStyle(el).transform).a))
    .toBeCloseTo(1, 1)
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),
  ).toBeLessThanOrEqual(0)
})
