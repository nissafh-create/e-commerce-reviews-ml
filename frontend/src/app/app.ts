import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SentimentResponse, SentimentService } from './sentiment.service';

interface HistoryItem extends SentimentResponse {
  timestamp: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  private sentimentService = inject(SentimentService);

  // UI state
  activeTab = signal<'text' | 'image' | 'audio'>('text');
  apiOnline = signal<boolean | null>(null);
  loading = signal(false);
  errorMessage = signal('');
  result = signal<SentimentResponse | null>(null);
  history = signal<HistoryItem[]>([]);

  // Form inputs
  reviewText = '';
  selectedImage: File | null = null;
  imagePreviewUrl = signal<string | null>(null);
  selectedAudio: File | null = null;
  audioPreviewUrl = signal<string | null>(null);

  samples = [
    {
      label: 'Positive',
      text: 'Fast delivery and amazing build quality! Works perfectly right out of the box.',
    },
    {
      label: 'Neutral',
      text: 'The package arrived on time and matches the description. Nothing special.',
    },
    {
      label: 'Negative',
      text: 'Stopped working after two days and customer support never replied. Waste of money.',
    },
  ];

  ngOnInit(): void {
    this.loadHistory();
    this.sentimentService.checkHealth().subscribe({
      next: (res) => this.apiOnline.set(res.status === 'ok' && res.model_loaded),
      error: () => this.apiOnline.set(false),
    });
  }

  switchTab(tab: 'text' | 'image' | 'audio'): void {
    this.activeTab.set(tab);
    this.errorMessage.set('');
  }

  useSample(text: string): void {
    this.reviewText = text;
    this.errorMessage.set('');
  }

  analyzeText(): void {
    const trimmed = this.reviewText.trim();
    if (trimmed.length < 3) {
      this.errorMessage.set('Please enter at least 3 characters.');
      return;
    }

    this.startRequest();
    this.sentimentService.predictText(trimmed).subscribe({
      next: (res) => this.handleSuccess(res),
      error: (err) => this.handleError(err),
    });
  }

  onImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    this.selectedImage = file;
    this.errorMessage.set('');

    if (file) {
      const reader = new FileReader();
      reader.onload = () => this.imagePreviewUrl.set(reader.result as string);
      reader.readAsDataURL(file);
    } else {
      this.imagePreviewUrl.set(null);
    }
  }

  analyzeImage(): void {
    if (!this.selectedImage) {
      this.errorMessage.set('Please select an image file first.');
      return;
    }

    this.startRequest();
    this.sentimentService.predictImage(this.selectedImage).subscribe({
      next: (res) => this.handleSuccess(res),
      error: (err) => this.handleError(err),
    });
  }

  onAudioSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    this.selectedAudio = file;
    this.errorMessage.set('');

    if (file) {
      this.audioPreviewUrl.set(URL.createObjectURL(file));
    } else {
      this.audioPreviewUrl.set(null);
    }
  }

  analyzeAudio(): void {
    if (!this.selectedAudio) {
      this.errorMessage.set('Please select an audio file first.');
      return;
    }

    this.startRequest();
    this.sentimentService.predictAudio(this.selectedAudio).subscribe({
      next: (res) => this.handleSuccess(res),
      error: (err) => this.handleError(err),
    });
  }

  formatLabel(sentiment: string): string {
    const labels: Record<string, string> = {
      positif: 'Positive',
      negatif: 'Negative',
      neutre: 'Neutral',
    };
    return labels[sentiment] ?? sentiment;
  }

  getProbabilityEntries(probs: Record<string, number>): { key: string; label: string; percent: number }[] {
    const order = ['positif', 'neutre', 'negatif'];
    return order
      .filter((key) => key in probs)
      .map((key) => ({
        key,
        label: this.formatLabel(key),
        percent: Math.round(probs[key] * 100),
      }));
  }

  clearHistory(): void {
    this.history.set([]);
    localStorage.removeItem('sentiment_history');
  }

  private startRequest(): void {
    this.loading.set(true);
    this.errorMessage.set('');
  }

  private handleSuccess(res: SentimentResponse): void {
    this.loading.set(false);
    this.result.set(res);

    const item: HistoryItem = {
      ...res,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    const updated = [item, ...this.history()].slice(0, 8);
    this.history.set(updated);
    localStorage.setItem('sentiment_history', JSON.stringify(updated));
  }

  private handleError(err: { error?: { detail?: string }; status?: number }): void {
    this.loading.set(false);
    if (err.status === 0) {
      this.errorMessage.set('Cannot reach the FastAPI server. Make sure uvicorn is running on port 8000.');
      return;
    }
    this.errorMessage.set(err.error?.detail || 'Something went wrong while analyzing the review.');
  }

  private loadHistory(): void {
    try {
      const raw = localStorage.getItem('sentiment_history');
      if (raw) {
        this.history.set(JSON.parse(raw));
      }
    } catch {
      this.history.set([]);
    }
  }
}
