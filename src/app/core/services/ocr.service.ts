import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, map, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { OcrApiResponse } from '../../shared/models/ocr.models';

@Injectable({ providedIn: 'root' })
export class OcrService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'https://api.api-ninjas.com/v1/imagetotext';

  extractText(file: File): Observable<string> {
    const formData = new FormData();
    formData.append('image', file);

    return this.http
      .post<OcrApiResponse>(this.apiUrl, formData, {
        headers: { 'X-Api-Key': environment.apiNinjasKey },
      })
      .pipe(
        map((blocks) => this.joinText(blocks)),
        catchError((error: HttpErrorResponse) => this.handleError(error)),
      );
  }
  private joinText(blocks: OcrApiResponse): string {
    return blocks
      .map((block) => block.text.trim())
      .filter((text) => text.length > 0)
      .join(' ');
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    let message = 'Something went wrong while extracting text.';

    if (error.status === 0) {
      message = 'Network error — check your connection.';
    } else if (error.status === 400) {
      message = 'The API could not process this image.';
    } else if (error.status === 401 || error.status === 403) {
      message = 'API key is missing or invalid.';
    } else if (error.status === 429) {
      message = 'Rate limit exceeded — try again shortly.';
    }

    return throwError(() => new Error(message));
  }
}
