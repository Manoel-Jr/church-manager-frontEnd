import {
  Component,
  DestroyRef,
  OnInit,
  inject
} from '@angular/core';

import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';

import {
  MatSnackBar,
  MatSnackBarHorizontalPosition,
  MatSnackBarVerticalPosition
} from '@angular/material/snack-bar';

import { MatProgressBarModule } from '@angular/material/progress-bar';

import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';

import { finalize } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { MemberService } from '../../service/member-service';
import { Address } from '../../model/address';

@Component({
  selector: 'app-member-create',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatCardModule,
    MatProgressBarModule,
    MatDatepickerModule,
    MatNativeDateModule
  ],
  templateUrl: './member-create.html',
  styleUrl: './member-create.css'
})
export class MemberCreate implements OnInit {

  form: FormGroup;

  memberTypes: string[] = [];
  departments: string[] = [];

  loading = false;

  private readonly destroyRef = inject(DestroyRef);

  private readonly guestTypes = [
    'VISITANTE',
    'CONGREGADO'
  ];

  private readonly messages = {
    SUCCESS: 'Membro cadastrado com sucesso!',
    ERROR: 'Erro ao cadastrar membro.',
    INVALID_FORM: 'Preencha os campos obrigatórios.'
  };

  private readonly horizontalPosition: MatSnackBarHorizontalPosition = 'end';
  private readonly verticalPosition: MatSnackBarVerticalPosition = 'top';

  constructor(
    private fb: FormBuilder,
    private memberService: MemberService,
    private snackBar: MatSnackBar,
    private router: Router
  ) {
    this.form = this.buildForm();
  }

  ngOnInit(): void {
    this.readTypeMember();
    this.readDepartaments();
    this.configureMemberType();
  }

  private buildForm(): FormGroup {

    return this.fb.group({
      fullName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', Validators.required],
      birthDate: [null, Validators.required],

      typeMember: [null, Validators.required],
      department: [null, Validators.required],

      baptized: ['nao'],
      active: ['sim'],
      deleted: ['nao'],

      address: this.fb.group({
        cep: ['', Validators.required],
        logradouro: [''],
        bairro: [''],
        localidade: [''],
        uf: ['']
      })
    });
  }


 private configureMemberType(): void {

  this.form.get('typeMember')
    ?.valueChanges
    .pipe(takeUntilDestroyed(this.destroyRef))
    .subscribe(type => {

      const normalizedType = (
        typeof type === 'string'
          ? type
          : type?.name ?? type?.value ?? type?.label ?? ''
      )
        .toString()
        .trim()
        .toUpperCase();

      const departmentControl = this.form.get('department');
      const baptizedControl = this.form.get('baptized');
      const activeControl = this.form.get('active');

      departmentControl?.enable({ emitEvent: false });
      baptizedControl?.enable({ emitEvent: false });
      activeControl?.enable({ emitEvent: false });

      if (normalizedType === 'CONGREGADO') {

        departmentControl?.disable({ emitEvent: false });
        baptizedControl?.disable({ emitEvent: false });
        activeControl?.disable({ emitEvent: false });

        this.form.patchValue(
          {
            department: null,
            baptized: 'sim',
            active: 'nao'
          },
          { emitEvent: false }
        );

        return;
      }

      if (normalizedType === 'MEMBRO') {

        baptizedControl?.disable({ emitEvent: false });

        this.form.patchValue(
          {
            baptized: 'sim'
          },
          { emitEvent: false }
        );

        return;
      }

      departmentControl?.enable({ emitEvent: false });
      baptizedControl?.enable({ emitEvent: false });
      activeControl?.enable({ emitEvent: false });
    });
}

  private showMessage(
    message: string,
    panelClass?: string
  ): void {

    this.snackBar.open(message, 'Fechar', {
      duration: 3000,
      horizontalPosition: this.horizontalPosition,
      verticalPosition: this.verticalPosition,
      panelClass: panelClass ? [panelClass] : undefined
    });
  }

  onSubmit(): void {

    if (this.form.invalid) {

      this.form.markAllAsTouched();

      this.showMessage(
        this.messages.INVALID_FORM,
        'warning-snackbar'
      );

      return;
    }

    this.loading = true;

    const formValue = this.form.getRawValue();

    const payload = {
      ...formValue,

      birthDate: formValue.birthDate
        ? this.formatDate(formValue.birthDate)
        : null,

      baptized: formValue.baptized === 'sim',
      active: formValue.active === 'sim',
      deleted: formValue.deleted === 'sim'
    };

    console.log('Payload enviado:', payload);

    this.memberService.create(payload)
      .pipe(
        finalize(() => this.loading = false)
      )
      .subscribe({

        next: () => {

          this.showMessage(
            this.messages.SUCCESS,
            'success-snackbar'
          );

          this.navigateToMembers();
        },

        error: (err) => {

          console.error(
            'Erro ao salvar membro:',
            err
          );

          this.showMessage(
            this.messages.ERROR,
            'error-snackbar'
          );
        }
      });
  }

  private formatDate(date: Date): string {

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1)
      .padStart(2, '0');
    const day = String(date.getDate())
      .padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  readTypeMember(): void {

    this.memberService.getTypeMember()
      .subscribe({
        next: (types) => this.memberTypes = types,
        error: (err) =>
          console.error(
            'Erro ao carregar tipos de membro',
            err
          )
      });
  }

  readDepartaments(): void {

    this.memberService.getDepartament()
      .subscribe({
        next: (value) => this.departments = value,
        error: (err) =>
          console.error(
            'Erro ao carregar departamentos',
            err
          )
      });
  }

  searchCep(): void {

    const cep = this.form.get('address.cep')?.value;

    if (!cep || cep.replace(/\D/g, '').length !== 8) {
      return;
    }

    this.memberService.getCep(cep)
      .subscribe({
        next: (data: Address) => {

          this.form.patchValue({
            address: {
              cep: data.cep,
              logradouro: data.logradouro,
              bairro: data.bairro,
              localidade: data.localidade,
              uf: data.uf
            }
          });
        },

        error: (err) => {
          console.error('Erro ao consultar CEP', err);
        }
      });
  }

  cancel(): void {
    this.navigateToMembers();
  }

  private navigateToMembers(): void {
    this.router.navigate(['/member/list']);
  }

  formatPhone(event: Event): void {

  const input = event.target as HTMLInputElement;

  let value = input.value.replace(/\D/g, '');

  if (value.length > 11) {
    value = value.substring(0, 11);
  }

  if (value.length > 2) {
    value = `(${value.substring(0, 2)})-${value.substring(2)}`;
  }

  if (value.length > 10) {
    value =
      value.substring(0, 10) +
      '-' +
      value.substring(10);
  }

  this.form.get('phone')?.setValue(value, {
    emitEvent: false
  });
}
}
