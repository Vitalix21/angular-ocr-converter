export interface OcrTextBlock {
  text: string;
  bounding_box: {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
  };
}

export type OcrApiResponse = OcrTextBlock[];
export type FileValidationError = 'FILE_TOO_LARGE' | 'INVALID_FORMAT';
export interface ConverterState {
  file: File | null;
  previewUrl: string | null;
  validationError: FileValidationError | null;
  isLoading: boolean;
  extracted: string | null;
  apiError: string | null;
}
