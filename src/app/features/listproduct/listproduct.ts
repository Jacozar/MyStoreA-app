import { Component, computed, OnInit, signal } from '@angular/core';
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

  searchSignal = signal<string>('');

  filteredProducts = computed(() => {
    const term = this.searchSignal().toLowerCase();
    if (!term) {
      return this.productStore.products();
    } else {
      return this.productStore.products().filter(p =>
        p.description.toLowerCase().includes(term) ||
        p.name.toLowerCase().includes(term)
      )
    }
  })

  onSearchChange(event: Event) {
    const value = (event.target as HTMLInputElement).value;
    this.searchSignal.set(value);
  }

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
