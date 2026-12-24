import { Component, computed, input } from '@angular/core';
import { crosshair, type Drawing, type Mark } from './drafting.ts';
import { stage } from './stage.ts';

/**
 * Renders a drawing and plays its construction once it is active and on screen:
 * marks appear in order, then the links carry a pulse or the diagram runs once.
 */
@Component({
  selector: 'app-sketch',
  styleUrl: './sketch.scss',
  template: `
    <svg
      role="img"
      [attr.viewBox]="'0 0 ' + drawing().width + ' ' + drawing().height"
      [attr.aria-label]="drawing().description"
      [style.aspect-ratio]="drawing().width + ' / ' + drawing().height"
      [class]="stage.state()"
      [class.focused]="focus()"
      [class.halted]="stage.halted()"
    >
      @for (mark of drawing().marks; track $index) {
        @if (mark.kind === 'text') {
          <text [attr.class]="'text ' + mark.role + pencil(mark) + emphasis()(mark)" [attr.transform]="mark.transform" [style.--at]="mark.at + 's'" [style.--for]="mark.lasts + 's'">{{ mark.text }}</text>
        } @else if (mark.kind === 'cursor') {
          <g [attr.class]="'cursor ' + mark.role" [style.offset-path]="'path(&quot;' + mark.d + '&quot;)'" [style.--at]="mark.at + 's'" [style.--for]="mark.lasts + 's'">
            <path [attr.transform]="drawing().width < 500 ? 'scale(.75)' : null" [attr.d]="crosshair" />
          </g>
        } @else if (mark.kind === 'pencil') {
          <g [attr.class]="'cursor ' + mark.role" [style.offset-path]="'path(&quot;' + mark.d + '&quot;)'" [style.--at]="mark.at + 's'" [style.--for]="mark.lasts + 's'">
            <use href="#pencil" />
          </g>
        } @else {
          <path
            [attr.class]="mark.kind + ' ' + mark.role + pencil(mark) + emphasis()(mark)"
            [attr.d]="mark.d"
            [attr.pathLength]="mark.kind === 'fill' || mark.route ? null : mark.role === 'pulse' ? 100 : 1"
            [style.--route]="mark.route ? mark.route + 'px' : null"
            [style.--at]="mark.at + 's'"
            [style.--for]="mark.lasts + 's'"
          />
        }
      }
    </svg>
  `,
})
export class Sketch {
  readonly drawing = input.required<Drawing>();
  readonly active = input(true);
  readonly paused = input(false);
  /** Part to highlight, together with its links and the parts they reach. */
  readonly focus = input<string | null>(null);

  protected readonly emphasis = computed(() => {
    const focus = this.focus();
    if (!focus) return () => '';
    const near = new Set(this.drawing().marks.flatMap((mark) => (mark.parts?.includes(focus) ? mark.parts : [])));
    return ({ parts }: Mark) => {
      if (parts?.includes(focus)) return ' lit';
      return parts?.length === 1 && near.has(parts[0]) ? ' near' : '';
    };
  });

  protected readonly pencil = ({ tone }: Mark) => (tone ? ` toned ${tone}` : '');
  protected readonly crosshair = crosshair;
  protected readonly stage = stage(this.active, this.paused);
}
