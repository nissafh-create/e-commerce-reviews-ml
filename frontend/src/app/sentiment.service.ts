import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface HealthResponse {
  status: string;
  model_loaded: boolean;
}

export interface SentimentResponse {
  source: 'text' | 'image' | 'audio';
  extracted_text: string;
  sentiment: 'positif' | 'negatif' | 'neutre';
  confidence: number;
  probabilities: Record<string, number>;
  latency_ms: number;
}

@Injectable({
  providedIn: 'root',
})
export class SentimentService {
  private http = inject(HttpClient);
  private apiUrl = 'http://127.0.0.1:8000';

  checkHealth(): Observable<HealthResponse> {
    return this.http.get<HealthResponse>(`${this.apiUrl}/health`);
  }

  predictText(text: string): Observable<SentimentResponse> {
    return this.http.post<SentimentResponse>(`${this.apiUrl}/predict/text`, { text });
  }

  predictImage(file: File): Observable<SentimentResponse> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<SentimentResponse>(`${this.apiUrl}/predict/image`, formData);
  }

  predictAudio(file: File): Observable<SentimentResponse> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<SentimentResponse>(`${this.apiUrl}/predict/audio`, formData);
  }
}
