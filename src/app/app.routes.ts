import { Routes } from '@angular/router';

import { Dashboard } from './layout/dashboard/dashboard';
import { Member } from './members/member/member';
import { Reports } from './reports/reports/reports';
import { MemberCreate } from './members/member-create/member-create';
import { MemberDelete } from './members/member-delete/member-delete';
import { MemberUpdate } from './members/member-update/member-update';

export const routes: Routes = [
  { path: '', redirectTo: 'inicio', pathMatch: 'full' },
  { path: 'inicio', component: Dashboard },
  { path: 'eventos', component: Event },
  {path: 'member/list',component:Member},
  {path: 'reports',component: Reports},
  {path: 'member/create', component: MemberCreate},
  {path: 'member/delete', component:MemberDelete},
  {path: 'member/update/:id', component:MemberUpdate}
];
