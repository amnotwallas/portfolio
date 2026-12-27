import { Component, computed, signal, type OnDestroy } from '@angular/core';
import { FlipSketch } from './flip-sketch.ts';
import { profile, translations, type Language } from './profile.ts';
import { ProjectSheets } from './project-sheets.ts';
import { Sketch } from './sketch.ts';
import { asideSketch, experienceSketches, splashSketch } from './sketches.ts';
import { SystemDiagram } from './system-diagram.ts';
import { TitleFrame } from './title-frame.ts';

const languageKey = 'portfolio-language';

function loadLanguage(): Language {
  try {
    return localStorage.getItem(languageKey) === 'es' ? 'es' : 'en';
  } catch {
    return 'en';
  }
}

@Component({
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
  imports: [FlipSketch, ProjectSheets, Sketch, SystemDiagram, TitleFrame],
})
export class App implements OnDestroy {
  protected readonly profile = profile;
  protected readonly language = signal(loadLanguage());
  protected readonly copy = computed(() => translations[this.language()]);
  protected readonly aside = computed(() => asideSketch(this.copy().heroNote));
  protected readonly splash = splashSketch();
  protected readonly details = computed(() => {
    const drawings = experienceSketches(this.language());
    return this.copy().experienceHighlights.map((highlight, i) => ({ ...highlight, drawing: drawings[i] }));
  });
  protected readonly paused = signal(false);
  /** The sketch under the diagram follows the picked block; `null` is the one shown before any pick. */
  protected readonly boards = [
    { part: null, name: 'search' },
    { part: 'agent', name: 'trace' },
    { part: 'api', name: 'calls' },
    { part: 'data', name: 'roles' },
    { part: 'eval', name: 'evals' },
  ];
  protected readonly tools = [
    { file: 'python', name: 'Python' },
    { file: 'javascript', name: 'JavaScript' },
    { file: 'docker', name: 'Docker' },
    { file: 'claude', name: 'Claude' },
    { file: 'codex', name: 'Codex' },
    { file: 'antigravity', name: 'Antigravity' },
  ];
  /** The plane takes off when the email is copied or the CV downloaded. */
  protected readonly flying = signal(false);
  protected readonly cvFeedback = signal('');
  protected readonly emailFeedback = signal('');
  private cvFeedbackTimer?: ReturnType<typeof setTimeout>;
  private emailFeedbackTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    document.documentElement.lang = this.language();
  }

  ngOnDestroy(): void {
    clearTimeout(this.cvFeedbackTimer);
    clearTimeout(this.emailFeedbackTimer);
  }

  protected setLanguage(language: Language): void {
    this.language.set(language);
    document.documentElement.lang = language;
    this.cvFeedback.set('');
    this.emailFeedback.set('');
    try {
      localStorage.setItem(languageKey, language);
    } catch {
      // Language selection is also available when storage is disabled.
    }
  }

  protected async copyEmail(): Promise<void> {
    try {
      await navigator.clipboard.writeText(profile.email);
      this.emailFeedback.set(this.copy().emailCopied);
      this.flying.set(!this.paused());
    } catch {
      this.emailFeedback.set(this.copy().emailCopyFailed);
    }
    clearTimeout(this.emailFeedbackTimer);
    this.emailFeedbackTimer = setTimeout(() => this.emailFeedback.set(''), 4000);
  }

  protected async downloadCv(event: Event): Promise<void> {
    event.preventDefault();
    try {
      const response = await fetch(profile.cvUrl, { method: 'HEAD' });
      if (!response.ok || !response.headers.get('content-type')?.includes('application/pdf')) {
        throw new Error('CV missing');
      }
      const link = document.createElement('a');
      link.href = profile.cvUrl;
      link.download = 'Walter-Ambriz-CV.pdf';
      link.click();
      this.flying.set(!this.paused());
    } catch {
      this.cvFeedback.set(this.copy().cvUnavailable);
      clearTimeout(this.cvFeedbackTimer);
      this.cvFeedbackTimer = setTimeout(() => this.cvFeedback.set(''), 3500);
    }
  }
}
