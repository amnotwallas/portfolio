import { Component, DestroyRef, ElementRef, afterNextRender, computed, inject, input, signal, viewChild } from '@angular/core';
import { profile, translations, type Language } from './profile.ts';
import { Sketch } from './sketch.ts';
import { projectSketch } from './sketches.ts';

/** Horizontal set of project sheets. The browser handles scrolling, snapping, and touch. */
@Component({
  selector: 'app-project-sheets',
  styleUrl: './project-sheets.scss',
  templateUrl: './project-sheets.html',
  imports: [Sketch],
})
export class ProjectSheets {
  readonly language = input.required<Language>();
  readonly paused = input(false);

  protected readonly tones = ['ai', 'service', 'data', 'check', 'outside'] as const;
  protected readonly links = profile.projectLinks;
  protected readonly pages = profile.productPages;
  protected readonly copy = computed(() => translations[this.language()]);
  protected readonly sheets = computed(() => {
    const { work, lab } = this.copy();
    return [
      ...work.map((entry) => ({ ...entry, stamp: 'work' as const })),
      ...lab.map((entry) => ({ ...entry, stamp: 'lab' as const })),
    ].map((entry) => ({ ...entry, drawing: projectSketch(entry.id, this.language()) }));
  });
  protected readonly firstLab = computed(() => this.copy().work.length);
  protected readonly current = signal(0);
  protected readonly width = signal(0);

  private readonly track = viewChild.required<ElementRef<HTMLElement>>('track');
  private settleTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const observer = new ResizeObserver(() => {
        this.width.set(this.sheetElements()[0].offsetWidth);
        this.scrollTo(this.current(), 'instant');
      });
      observer.observe(this.track().nativeElement);
      destroyRef.onDestroy(() => observer.disconnect());
    });
    destroyRef.onDestroy(() => clearTimeout(this.settleTimer));
  }

  protected go(index: number): void {
    const next = Math.max(0, Math.min(index, this.sheets().length - 1));
    if (next === this.current()) return;
    this.current.set(next);
    this.scrollTo(next, matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth');
  }

  protected onKey(event: KeyboardEvent): void {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const target = { ArrowLeft: this.current() - 1, ArrowRight: this.current() + 1, Home: 0, End: this.sheets().length - 1 }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    // Only the current sheet's links are in the tab order, so Tab continues from it.
    this.track().nativeElement.focus({ preventScroll: true });
    this.go(target);
  }

  /** The sheet nearest the left edge becomes active once the scroll settles. */
  protected onScroll(): void {
    clearTimeout(this.settleTimer);
    this.settleTimer = setTimeout(() => {
      const left = this.track().nativeElement.scrollLeft;
      const offsets = this.sheetElements().map((sheet) => Math.abs(this.restingPoint(sheet) - left));
      this.current.set(offsets.indexOf(Math.min(...offsets)));
    }, 110);
  }

  private scrollTo(index: number, behavior: ScrollBehavior): void {
    this.track().nativeElement.scrollTo({ left: this.restingPoint(this.sheetElements()[index]), behavior });
  }

  private restingPoint(sheet: HTMLElement): number {
    return sheet.offsetLeft - this.sheetElements()[0].offsetLeft;
  }

  private sheetElements(): HTMLElement[] {
    return Array.from(this.track().nativeElement.children) as HTMLElement[];
  }
}
