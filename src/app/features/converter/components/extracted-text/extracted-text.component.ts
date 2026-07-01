import { Component, input, signal } from '@angular/core';

@Component({
  selector: 'app-extracted-text',
  templateUrl: './extracted-text.component.html',
  styleUrl: './extracted-text.component.scss',
})
export class ExtractedTextComponent {
  readonly text = input.required<string>();

  readonly copied = signal(false);
  private resetTimer: ReturnType<typeof setTimeout> | null = null;

  async copyToClipboard(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.text());

      if (this.resetTimer) clearTimeout(this.resetTimer);

      this.copied.set(true);
      this.resetTimer = setTimeout(() => this.copied.set(false), 2000);
    } catch {
      console.warn('Clipboard write failed.');
    }
  }
}
