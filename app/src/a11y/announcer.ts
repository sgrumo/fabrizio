/**
 * Pushes short messages to an `aria-live` region so screen-reader users hear
 * world events (players joining/leaving, etc.). Keeps the game accessible
 * without rendering visible UI.
 */
export class Announcer {
  private readonly region: HTMLElement;

  constructor(region: HTMLElement) {
    this.region = region;
  }

  static fromDom(id = "a11y-live"): Announcer {
    const region = document.getElementById(id);
    if (!region) throw new Error(`Missing aria-live region #${id}`);
    return new Announcer(region);
  }

  announce(message: string): void {
    // Re-setting textContent retriggers the live region for repeat messages.
    this.region.textContent = "";
    this.region.textContent = message;
  }
}
