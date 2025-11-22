import { Component, OnInit } from '@angular/core';
import { ProductStore } from '../../store/productstore';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-listproduct',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './listproduct.html',
  styleUrl: './listproduct.css',
})
export class Listproduct implements OnInit {

  constructor(
    public productStore: ProductStore
  ) { }


  ngOnInit(): void {
    this.productStore.loadProducts();
  }

  productDelete(id: number) {
    if (confirm("¿Estás seguro de que deseas eliminar este producto?")) {
      this.productStore.deleteProduct(id);
    }
  }

}
