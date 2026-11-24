import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { PrimengModule } from '../../primeng/primeng.module';
import { PetComponent } from './pet/pet.component';
import { BreedComponent } from './breed/breed.component';

@NgModule({
  declarations: [BreedComponent, PetComponent],
  imports: [CommonModule, ReactiveFormsModule, PrimengModule],
  exports: [BreedComponent, PetComponent]
})
export class InventoryModule { }
