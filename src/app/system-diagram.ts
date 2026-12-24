import { Component, computed, input, signal } from '@angular/core';
import { translations, type Language } from './profile.ts';
import { Sketch } from './sketch.ts';
import { heroSketch, heroSketchCompact, writtenNote } from './sketches.ts';

type Part = keyof (typeof translations)[Language]['system']['parts'];

/** Hero drawing whose blocks can be hovered, focused, or tapped to read the work behind them. */
@Component({
  selector: 'app-system-diagram',
  styleUrl: './system-diagram.scss',
  imports: [Sketch],
  template: `
    @for (view of views(); track view.name) {
      <div [class]="'view ' + view.name" role="group" [attr.aria-label]="copy().label">
        <app-sketch [drawing]="view.drawing" [paused]="paused()" [focus]="current()" />
        @for (spot of view.drawing.hotspots; track spot.part) {
          <button
            type="button"
            [attr.aria-label]="spot.part.toUpperCase()"
            [attr.aria-pressed]="pinned() === spot.part"
            [style.left.%]="(spot.x / view.drawing.width) * 100"
            [style.top.%]="(spot.y / view.drawing.height) * 100"
            [style.width.%]="(spot.width / view.drawing.width) * 100"
            [style.height.%]="(spot.height / view.drawing.height) * 100"
            (pointerenter)="$event.pointerType === 'mouse' && preview.set(spot.part)"
            (pointerleave)="preview.set(null)"
            (focus)="onFocus($event, spot.part)"
            (blur)="preview.set(null)"
            (click)="toggle(spot.part)"
            (keydown.escape)="clear()"
          ></button>
        }
      </div>
    }
    <!-- Every note shares one grid cell, so the tallest reserves the space for all. -->
    <div class="notes" aria-hidden="true">
      <p [class.shown]="!current()" class="hint">
        @for (view of views(); track view.name) {
          <app-sketch [class]="view.name" [drawing]="view.hint" [paused]="paused()" [style.width.px]="view.hint.width" />
        }
      </p>
      @for (note of notes(); track note.part) {
        <p [class.shown]="current() === note.part"><b>{{ note.part }}</b> {{ note.text }}</p>
      }
    </div>
    <p class="visually-hidden" aria-live="polite">{{ spoken() }}</p>
  `,
})
export class SystemDiagram {
  readonly language = input.required<Language>();
  readonly paused = input(false);

  protected readonly preview = signal<string | null>(null);
  protected readonly pinned = signal<string | null>(null);
  protected readonly current = computed(() => this.preview() ?? this.pinned());
  protected readonly copy = computed(() => translations[this.language()].system);
  protected readonly notes = computed(() => Object.entries(this.copy().parts).map(([part, text]) => ({ part, text })));
  protected readonly spoken = computed(() => {
    const part = this.current();
    return part ? this.copy().parts[part as Part] : this.copy().hint;
  });
  protected readonly views = computed(() => [
    { name: 'wide', drawing: heroSketch(this.language()), hint: writtenNote(this.copy().hint, 80, 4) },
    { name: 'compact', drawing: heroSketchCompact(this.language()), hint: writtenNote(this.copy().hint, 34, 3) },
  ]);

  /** Keyboard focus previews a block. A tap also focuses it, but the click handles that. */
  protected onFocus(event: FocusEvent, part: string): void {
    if ((event.target as HTMLElement).matches(':focus-visible')) this.preview.set(part);
  }

  protected toggle(part: string): void {
    this.pinned.set(this.pinned() === part ? null : part);
  }

  protected clear(): void {
    this.preview.set(null);
    this.pinned.set(null);
  }
}
