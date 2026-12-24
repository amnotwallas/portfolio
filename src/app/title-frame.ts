import { Component, input, signal } from '@angular/core';
import { crosshair } from './drafting.ts';
import { stage } from './stage.ts';

/** Frame of the title block. Four crosshairs start at its corners and draw one side each. */
@Component({
  selector: 'app-title-frame',
  styleUrl: './title-frame.scss',
  template: `
    @for (side of sides; track side) {
      <div [class]="'side ' + side">
        <div class="edge"></div>
        <div class="rail"><svg viewBox="-20 -20 40 40"><path [attr.d]="crosshair" /></svg></div>
      </div>
    }
  `,
  host: { 'aria-hidden': 'true', '[class]': 'stage.state()', '[class.halted]': 'stage.halted()' },
})
export class TitleFrame {
  readonly paused = input(false);
  protected readonly sides = ['top', 'right', 'bottom', 'left'];
  protected readonly crosshair = crosshair;
  protected readonly stage = stage(signal(true), this.paused);
}
