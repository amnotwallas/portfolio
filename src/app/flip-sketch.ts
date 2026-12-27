import { Component, input, signal } from '@angular/core';

/** Drawings that have a moving layer on top. */
const LIVE = ['neuron', 'network'];

/** Several chalk drawings in one spot; a click shows the next one, so they add no length to the page. */
@Component({
  selector: 'app-flip',
  template: `
    <button type="button" class="art flip" [attr.aria-label]="label()" [attr.title]="label()" (click)="next()">
      @for (name of names(); track name; let i = $index) {
        <span [class.shown]="i === index()">
          <img [src]="'chalk/' + name + '.svg'" alt="" loading="lazy" />
          @if (live.includes(name)) {
            <img [src]="'chalk/' + name + '-live.svg' + (paused() ? '#still' : '')" alt="" loading="lazy" />
          }
        </span>
      }
      <small aria-hidden="true">↻ {{ index() + 1 }}/{{ names().length }}</small>
    </button>
  `,
})
export class FlipSketch {
  readonly names = input.required<string[]>();
  readonly label = input.required<string>();
  readonly paused = input(false);

  protected readonly live = LIVE;
  protected readonly index = signal(0);

  protected next(): void {
    this.index.set((this.index() + 1) % this.names().length);
  }
}
