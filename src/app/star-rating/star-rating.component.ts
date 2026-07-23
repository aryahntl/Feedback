import { Component, EventEmitter, Input, OnInit, Output, forwardRef } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, NG_VALIDATORS, Validator, AbstractControl, ValidationErrors } from '@angular/forms';

@Component({
  selector: 'app-star-rating',
  template: `
    <div class="star-rating">
      <i
        *ngFor="let star of stars; let i = index"
        class="star"
        [class.filled]="i < currentRating"
        [ngStyle]="{ fontSize: fontSize + 'px' }"
        (click)="rate(i + 1)"
        (mouseover)="!isFixed && hover(i + 1)"
        (mouseleave)="!isFixed && hover(0)"
      >
        ★
      </i>
    </div>
    <div *ngIf="invalid && touched" class="error">Rating is required.</div>
  `,
  styles: [
    `
      .star-rating {
        display: flex;
        gap: 2px;
        cursor: pointer;
      }
      .star {
        color: #d3d3d3;
        transition: color 0.2s;
      }
      .star.filled {
        color: #f4b400;
      }
      .error {
        color: red;
        font-size: 12px;
        margin-top: 5px;
      }
    `,
  ],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => StarRatingComponent),
      multi: true,
    },
    {
      provide: NG_VALIDATORS,
      useExisting: forwardRef(() => StarRatingComponent),
      multi: true,
    },
  ],
})
export class StarRatingComponent implements OnInit, ControlValueAccessor, Validator {
  @Input() isFixed: boolean = false;
  @Input() fontSize: number = 12;
  @Output() ratingChange: EventEmitter<number> = new EventEmitter<number>();

  stars = Array(5).fill(0);

  private _rating: number = 0;
  currentRating: number = 0;
  touched = false;
  onChange: any = () => { };
  onTouched: any = () => { };

  get rating(): number {
    return this._rating;
  }

  @Input() set rating(value: number) {
    this._rating = value;
    this.currentRating = value;
    this.onChange(value);
    this.onTouched();
  }

  ngOnInit() {
    this.currentRating = this.rating;
  }

  writeValue(value: number): void {
    if (value !== undefined) {
      this.rating = value;
    }
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  rate(value: number): void {
    if (!this.isFixed) {
      this.currentRating = value;
      this.rating = value;
      this.ratingChange.emit(value);
      this.markAsTouched();
    }
  }

  hover(value: number): void {
    if (!this.isFixed) {
      this.currentRating = value || this.rating;
    }
  }

  validate(control: AbstractControl): ValidationErrors | null {
    return this.rating > 0 ? null : { required: true };
  }

  private markAsTouched() {
    this.touched = true;
    this.onTouched();
  }

  get invalid() {
    return this.rating === 0;
  }
}
