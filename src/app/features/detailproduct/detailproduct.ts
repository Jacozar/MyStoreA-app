import { Component, OnInit } from '@angular/core';
import { ProductStore } from '../../store/productstore';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-detailproduct',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './detailproduct.html',
  styleUrl: './detailproduct.css',
})
export class Detailproduct implements OnInit {

  constructor(
    public productStore: ProductStore,
    private activatedRoute: ActivatedRoute,
    private router: Router
  ) { }


  ngOnInit(): void {
    const id = Number(this.activatedRoute.snapshot.paramMap.get('id'))
    this.productStore.loadProductSelected(id);
  }

  productDelete(id: number) {
    if (confirm("¿Estás seguro de que deseas eliminar este producto?")) {
      this.productStore.deleteProduct(id);
      this.router.navigate(['/']);
    }
  }
}