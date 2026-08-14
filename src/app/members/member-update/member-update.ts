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
import {
  ActivatedRoute,
  Router
} from '@angular/router';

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
  selector: 'app-member-update',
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
  templateUrl: './member-update.html',
  styleUrl: './member-update.css'
})
export class MemberUpdate implements OnInit {

  form: FormGroup;

  memberTypes: string[] = [];
  departments: string[] = [];

  loading = false;
  memberId!: number;

  private readonly destroyRef = inject(DestroyRef);

  private readonly guestTypes = [
    'VISITANTE',
    'CONGREGADO'
  ];

  private parseDate(dateString: string): Date {
  const [year, month, day] = dateString.split('-').map(Number);

  return new Date(year, month - 1, day);
}


  private readonly messages = {
    SUCCESS: 'Membro atualizado com sucesso!',
    ERROR: 'Erro ao atualizar membro.',
    INVALID_FORM: 'Preencha os campos obrigatórios.'
  };

  private readonly horizontalPosition: MatSnackBarHorizontalPosition = 'end';
  private readonly verticalPosition: MatSnackBarVerticalPosition = 'top';

  constructor(
    private fb: FormBuilder,
    private memberService: MemberService,
    private snackBar: MatSnackBar,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.form = this.buildForm();
  }

  ngOnInit(): void {

    this.memberId = Number(
      this.route.snapshot.paramMap.get('id')
    );

    this.readTypeMember();
    this.readDepartaments();
    this.configureMemberType();
    this.loadMember();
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
      activeMember: ['sim'],

      address: this.fb.group({
        cep: ['', Validators.required],
        logradouro: [''],
        bairro: [''],
        localidade: [''],
        uf: ['']
      })
    });
  }

  private loadMember(): void {


  this.loading = true;

  this.memberService.findById(this.memberId)
    .pipe(
      finalize(() => this.loading = false)
    )
    .subscribe({

      next: (member) => {

        console.log('MEMBRO RECEBIDO:', member);
        console.log('DATA RECEBIDA:', member.birthDate);

        this.form.patchValue({

          fullName: member.fullName,
          email: member.email,
          phone: member.phone,

          birthDate: member.birthDate
            ? this.parseDate(member.birthDate)
            : null,

          typeMember: member.typeMember,
          department: member.department,

          baptized: member.baptized
            ? 'sim'
            : 'nao',

          activeMember: member.activeMember
            ? 'sim'
            : 'nao',

          address: {
            cep: member.address?.cep,
            logradouro: member.address?.logradouro,
            bairro: member.address?.bairro,
            localidade: member.address?.localidade,
            uf: member.address?.uf
          }

        });

      },

      error: (err) => {

        console.error(
          'Erro ao carregar membro',
          err
        );

        this.showMessage(
          'Erro ao carregar membro.',
          'error-snackbar'
        );

        this.navigateToMembers();

      }

    });

}


  private configureMemberType(): void {

    this.form.get('typeMember')
      ?.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(type => {

        const departmentControl = this.form.get('department');
        const baptizedControl = this.form.get('baptized');
        const activeControl = this.form.get('activeMember');
        const isGuest = this.guestTypes.includes(type);

        if (isGuest) {

          departmentControl?.disable();
          baptizedControl?.disable();
          activeControl?.disable();

          this.form.patchValue({
            department: null,
            baptized: 'nao',
            activeMember: 'nao'
          }, {
            emitEvent: false
          });
          return;
        }
        departmentControl?.enable();
        baptizedControl?.enable();
        activeControl?.enable();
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
    : null
};

    this.memberService.update(
      this.memberId,
      payload
    )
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
          'Erro ao atualizar membro:',
          err
        );
        this.showMessage(
          this.messages.ERROR,
          'error-snackbar'
        );
      }
    });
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

  private showMessage(
    message: string,
    panelClass?: string): void {

    this.snackBar.open(message, 'Fechar', {
      duration: 3000,
      horizontalPosition: this.horizontalPosition,
      verticalPosition: this.verticalPosition,
      panelClass: panelClass ? [panelClass] : undefined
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
