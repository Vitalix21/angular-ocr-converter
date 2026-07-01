import { Component } from '@angular/core';
import { ConverterComponent } from './features/converter/components/converter.component';
@Component({
  selector: 'app-root',
  imports: [ConverterComponent],
  template: `
    <main class="app-shell">
      <h1 class="app-title">Image to Text Converter</h1>
      <app-converter />
    </main>
  `,
  styles: [
    `
      .app-shell {
        min-height: 100vh;
        padding: 2rem 1rem;
      }
      .app-title {
        text-align: center;
        margin-bottom: 2rem;
        font-size: 1.5rem;
      }
    `,
  ],
})
export class AppComponent {}
