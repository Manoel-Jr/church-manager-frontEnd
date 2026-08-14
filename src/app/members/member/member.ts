import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule} from '@angular/forms'

import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDialog } from '@angular/material/dialog';
import { MemberService } from '../../service/member-service';
import { MemberModel } from '../../model/member';
import { Router } from '@angular/router';

import { MemberDelete } from '../member-delete/member-delete';

@Component({
  selector: 'app-member',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    FormsModule
  ],
  templateUrl: './member.html',
  styleUrl: './member.css'
})
export class Member implements OnInit {

  displayedColumns: string[] = [
    'name',
    'email',
    'phone',
    'actions'
  ];

  members: MemberModel[] = [];

  loading: boolean = false;

  searchEmail: string = '';

  constructor(
    private memberService: MemberService,
    private cdr: ChangeDetectorRef,
    private router: Router,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.read();
  }

  read(): void {

  this.loading = true;

  this.memberService.listAll().subscribe({
    next: (response) => {

      this.members = (response ?? []).sort((a, b) =>
        (a.fullName ?? '').localeCompare((b.fullName ?? ''), 'pt-BR')
      );

      this.loading = false;
      this.cdr.detectChanges();
    },
    error: (error) => {
      console.error('Erro ao buscar membros:', error);
      this.loading = false;
    }
  });
}

  navigateCreateMember(): void {
    this.router.navigate(['member/create']);
  }


  openDelete(member: MemberModel): void {

    const dialogRef = this.dialog.open(MemberDelete, {
      width: '400px',
      data: member
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result === true) {
        this.deleteMember(member.id);
      }
    });
  }


  deleteMember(id: number): void {

    this.loading = true;

    this.memberService.delete(id).subscribe({
      next: () => {
        this.read();
      },
      error: (error) => {
        console.error('Erro ao deletar membro:', error);
        this.loading = false;
      }
    });
  }


  searchMember(): void {

  if (!this.searchEmail.trim()) {
    this.read();
    return;
  }
  this.loading = true;

  this.memberService.search(this.searchEmail)
    .subscribe({
      next: (member) => {
        this.members = member ? [member] : [];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Erro ao pesquisar membro:', error);
        this.members = [];
        this.loading = false;
      }
    });

  }


  updateMember(id: number): void {
  this.router.navigate([
    'member/update',
    id
  ]);
}
}
