import { Locator, Page } from '@playwright/test'

const ACCENT = '#3b82f6'

const STYLE = `
  #app { transition: transform 900ms cubic-bezier(0.65, 0, 0.35, 1); will-change: transform; }
  .showcase-layer { position: fixed; z-index: 99999; pointer-events: none; font-family: Inter, sans-serif; }
  .showcase-card {
    inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px;
    background: radial-gradient(circle at 50% 35%, #26262b, #0f0f10 70%); color: #fff;
    opacity: 0; transition: opacity 600ms ease;
  }
  .showcase-card.is-visible { opacity: 1; }
  .showcase-card img { width: 96px; height: 96px; border-radius: 22px; }
  .showcase-card h1 { font-size: 56px; font-weight: 600; letter-spacing: -0.02em; margin: 0; }
  .showcase-card p { font-size: 26px; color: #b4b4bb; margin: 0; }
  .showcase-caption {
    left: 50%; bottom: 44px; max-width: 1100px; padding: 16px 28px; border-radius: 16px;
    background: rgba(17, 17, 20, 0.92); color: #fff; font-size: 25px; line-height: 1.35; text-align: center;
    box-shadow: 0 18px 50px rgba(0, 0, 0, 0.35), inset 0 0 0 1px rgba(255, 255, 255, 0.12);
    opacity: 0; transform: translate(-50%, 14px); transition: opacity 350ms ease, transform 350ms ease;
  }
  .showcase-caption.is-visible { opacity: 1; transform: translate(-50%, 0); }
  .showcase-spotlight {
    border: 3px solid ${ACCENT}; border-radius: 14px;
    box-shadow: 0 0 0 200vmax rgba(12, 12, 16, 0.42), 0 0 0 6px rgba(59, 130, 246, 0.25), 0 0 34px rgba(59, 130, 246, 0.55);
    opacity: 0; transform: scale(1.05); transition: opacity 400ms ease, transform 400ms ease;
  }
  .showcase-spotlight.is-visible { opacity: 1; transform: scale(1); }
  .showcase-cursor {
    left: 0; top: 0; width: 22px; height: 22px; margin: -11px 0 0 -11px; border-radius: 50%;
    background: rgba(59, 130, 246, 0.35); border: 2px solid ${ACCENT};
    transition: transform 500ms cubic-bezier(0.25, 1, 0.5, 1), box-shadow 300ms ease;
  }
  .showcase-cursor.is-pressed { box-shadow: 0 0 0 14px rgba(59, 130, 246, 0.25); }
`

/** Draws the title cards, captions, spotlights and zooms of the showcase recording. */
export class Director {
  constructor(readonly page: Page) {}

  /** Adds the overlay to every page load; the title card covers the page until it is hidden. */
  async install(title: string, subtitle: string, logo: string) {
    await this.page.addInitScript(
      ({ style, title, subtitle, logo }) => {
        document.addEventListener('DOMContentLoaded', () => {
          const add = (tag: string, className: string, html = '') => {
            const element = document.createElement(tag)
            element.className = `showcase-layer ${className}`
            element.innerHTML = html
            document.body.append(element)
            return element
          }
          add('style', '', style)
          add('div', 'showcase-spotlight')
          add('div', 'showcase-caption')
          const cursor = add('div', 'showcase-cursor')
          add(
            'div',
            'showcase-card is-visible',
            `<img src="${logo}" /><h1>${title}</h1><p>${subtitle}</p>`,
          )
          document.addEventListener('mousemove', (event) => {
            cursor.style.transform = `translate(${event.clientX}px, ${event.clientY}px)`
          })
          document.addEventListener('mousedown', () =>
            cursor.classList.add('is-pressed'),
          )
          document.addEventListener('mouseup', () =>
            cursor.classList.remove('is-pressed'),
          )
        })
      },
      { style: STYLE, title, subtitle, logo },
    )
  }

  pause(milliseconds: number) {
    return this.page.waitForTimeout(milliseconds)
  }

  async toggle(layer: string, isVisible: boolean) {
    await this.page
      .locator(`.showcase-${layer}`)
      .evaluate(
        (element, isVisible) =>
          element.classList.toggle('is-visible', isVisible),
        isVisible,
      )
  }

  async showCard(isVisible: boolean) {
    await this.toggle('card', isVisible)
    await this.pause(700)
  }

  /** Shows a caption and holds it long enough to read. */
  async say(text: string, holdMilliseconds = 4200) {
    await this.toggle('caption', false)
    await this.pause(250)
    await this.page
      .locator('.showcase-caption')
      .evaluate((element, text) => (element.textContent = text), text)
    await this.toggle('caption', true)
    await this.pause(holdMilliseconds)
  }

  /** Frames the area that the locators cover, inside the viewport, and dims the rest of the page. */
  async spotlight(locators: Locator[], padding = 8) {
    const viewport = this.page.viewportSize()!
    const boxes = []
    for (const locator of locators) {
      const box = await locator.boundingBox()
      if (box) boxes.push(box)
    }
    const left = Math.min(...boxes.map((box) => box.x)) - padding
    const top = Math.min(...boxes.map((box) => box.y)) - padding
    const right = Math.min(
      Math.max(...boxes.map((box) => box.x + box.width)) + padding,
      viewport.width - 6,
    )
    const bottom = Math.min(
      Math.max(...boxes.map((box) => box.y + box.height)) + padding,
      viewport.height - 6,
    )
    await this.page.locator('.showcase-spotlight').evaluate(
      (element, frame) => {
        const style = (element as HTMLElement).style
        style.left = `${frame.left}px`
        style.top = `${frame.top}px`
        style.width = `${frame.right - frame.left}px`
        style.height = `${frame.bottom - frame.top}px`
      },
      { left, top, right, bottom },
    )
    await this.toggle('spotlight', true)
  }

  async clear() {
    await this.toggle('spotlight', false)
    await this.toggle('caption', false)
    await this.pause(400)
  }

  /** Zooms the app towards a locator; scale 1 zooms back out. */
  async zoom(locator: Locator | null, scale = 1) {
    const box = locator ? await locator.boundingBox() : null
    const origin = box
      ? `${box.x + box.width / 2}px ${box.y + box.height / 2}px`
      : '50% 50%'
    await this.page.locator('#app').evaluate(
      (element, { origin, scale }) => {
        const style = (element as HTMLElement).style
        if (scale !== 1) style.transformOrigin = origin
        style.transform = scale === 1 ? '' : `scale(${scale})`
      },
      { origin, scale },
    )
    await this.pause(1000)
  }

  /** Moves the pointer to the locator before the click, so that the viewer can follow it. */
  async click(locator: Locator) {
    await locator.hover()
    await this.pause(650)
    await locator.click()
    await this.pause(450)
  }

  async type(locator: Locator, text: string) {
    await locator.pressSequentially(text, { delay: 90 })
    await this.pause(300)
  }
}
