import { Component, signal, computed, inject, DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { OcrService } from '../../../core/services/ocr.service';
import { ImageUploaderComponent } from './image-uploader/image-uploader.component';
import { ExtractedTextComponent } from './extracted-text/extracted-text.component';

@Component({
  selector: 'app-converter',
  imports: [ImageUploaderComponent, ExtractedTextComponent],
  templateUrl: './converter.component.html',
  styleUrl: './converter.component.scss',
})
export class ConverterComponent {
  private readonly ocrService = inject(OcrService);
  private readonly destroyRef = inject(DestroyRef);

  // State
  readonly selectedFile = signal<File | null>(null);
  readonly isLoading = signal(false);
  readonly extractedText = signal<string | null>(null);
  readonly apiError = signal<string | null>(null);

  readonly canExtract = computed(() => this.selectedFile() !== null && !this.isLoading());

  onFileSelected(file: File | null): void {
    this.selectedFile.set(file);
    this.extractedText.set(null);
    this.apiError.set(null);
  }

  onExtract(): void {
    const file = this.selectedFile();
    if (!file) return;

    this.isLoading.set(true);
    this.apiError.set(null);
    this.extractedText.set(null);

    this.ocrService
      .extractText(file)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (text) => {
          this.extractedText.set(text);
          this.isLoading.set(false);
        },
        error: (err: Error) => {
          this.apiError.set(err.message);
          this.isLoading.set(false);
        },
      });
  }
}
