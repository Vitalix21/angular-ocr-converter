const maxSizeBytes = 2 * 1024 * 1024;
const allowedMimeTypes = new Set(['image/jpeg', 'image/png', 'image/png']);
import { Component, signal, computed, output, effect, viewChild, ElementRef } from '@angular/core';
import { FileValidationError } from '../../../../shared/models/ocr.models';

@Component({
  selector: 'app-image-uploader',
  templateUrl: './image-uploader.component.html',
  styleUrls: ['./image-uploader.component.scss'],
})
export class ImageUploaderComponent {
  readonly fileSelected = output<File | null>();
  readonly selectedFile = signal<File | null>(null);
  readonly previewUrl = signal<string | null>(null);
  readonly validationError = signal<FileValidationError | null>(null);

  readonly hasValidFile = computed(
    () => this.selectedFile() !== null && this.validationError() === null,
  );
  private readonly fileInputRef = viewChild.required<ElementRef<HTMLInputElement>>('fileInput');

  constructor() {
    effect((onCleanup) => {
      const url = this.previewUrl();
      if (url) {
        onCleanup(() => URL.revokeObjectURL(url));
      }
    });
  }
  onFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;

    // Reset both pieces of state together before re-validating.
    // Prevents a stale error from showing next to a valid new selection.
    this.validationError.set(null);
    this.selectedFile.set(null);

    if (!file) return;

    const error = this.validateFile(file);
    if (error) {
      this.validationError.set(error);
      this.fileSelected.emit(null);
      return;
    }

    this.selectedFile.set(file);
    this.previewUrl.set(URL.createObjectURL(file));
    this.fileSelected.emit(file);
  }

  onReset(): void {
    this.selectedFile.set(null);
    this.previewUrl.set(null); // triggers effect → revokes blob URL
    this.validationError.set(null);
    this.fileSelected.emit(null);

    // Must clear the native value so selecting the same file re-triggers 'change'.
    // No Angular abstraction exists for this — direct DOM access is correct here.
    this.fileInputRef().nativeElement.value = '';
  }

  triggerFileInput(): void {
    this.fileInputRef().nativeElement.click();
  }

  private validateFile(file: File): FileValidationError | null {
    // Format before size — gives the more actionable error first.
    if (!allowedMimeTypes.has(file.type)) return 'INVALID_FORMAT';
    if (file.size > maxSizeBytes) return 'FILE_TOO_LARGE';
    return null;
  }
}
