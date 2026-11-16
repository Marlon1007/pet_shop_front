import { Component } from '@angular/core';

interface Pet {
  id: number;
  name: string;
  breed: string;
  age: number;
  gender: string;
  image: string;
  status: string;
}

@Component({
  selector: 'app-pet',
  templateUrl: './pet.component.html',
  styleUrl: './pet.component.scss'
})
export class PetComponent {
  pets: Pet[] = [
  {
    id: 1,
    name: 'Buddy',
    breed: 'Mixed breed',
    age: 2,
    gender: 'Male',
    image: 'https://hips.hearstapps.com/clv.h-cdn.co/assets/16/18/gettyimages-586890581.jpg?crop=0.668xw:1.00xh;0.219xw,0',
    status: 'Available'
  },
  {
    id: 2,
    name: 'Luna',
    breed: 'Siamese',
    age: 3,
    gender: 'Female',
    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQi-69EeWUlT0PzxoFYkpaQiNieJOXpFyfgEQxJVcnuv8s_bnRutMAWCnWF&s=10',
    status: 'Available'
  }
];

  cols = [
    { field: 'id', header: 'ID' },
    { field: 'name', header: 'Name' },
    { field: 'breed', header: 'Breed' },
    { field: 'age', header: 'Age' },
    { field: 'gender', header: 'Gender' },
    { field: 'status', header: 'Status' }
  ];

  openNew(): void { }
  editPet(_pet: Pet): void { }
  deletePet(_pet: Pet): void { }
}
