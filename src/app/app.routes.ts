import { Routes } from '@angular/router';
import { Listproduct } from './features/listproduct/listproduct';
import { Detailproduct } from './features/detailproduct/detailproduct';
import { Createproduct } from './features/createproduct/createproduct';
import { Updateproduct } from './features/updateproduct/updateproduct';

export const routes: Routes = [
    {path:'', component:Listproduct},
    {path:'detail/:id', component: Detailproduct},
    {path: 'create', component: Createproduct},
    {path: 'update/:id', component: Updateproduct},
    {path: '**', redirectTo:'/'}
];
