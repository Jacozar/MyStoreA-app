import { Component, effect, OnInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProductStore } from '../../store/productstore';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-updateproduct',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './updateproduct.html',
  styleUrl: './updateproduct.css',
})
export class Updateproduct implements OnInit {

  productForm!: FormGroup;
  productId!: number;

  constructor(
    public productStore: ProductStore,
    private router: Router,
    private activatedRoute: ActivatedRoute
  ) {
    // Usar effect para reaccionar cuando el producto se cargue
    effect(() => {
      const product = this.productStore.product();
      if (product && this.productForm) {
        this.productForm.patchValue({
          name: product.name,
          description: product.description,
          price: product.price,
          stock: product.stock
        });
      }
    });
  }

  ngOnInit(): void {
    this.initForm();

    // Obtener el ID del producto de la ruta
    this.productId = Number(this.activatedRoute.snapshot.paramMap.get('id'));

    // Cargar el producto del store (esto actualizará el signal y disparará el effect)
    this.productStore.loadProductSelected(this.productId);
  }

  /**
   * Inicializa el formulario reactivo con validaciones usando FormControl y FormGroup puros
   */
  private initForm(): void {
    this.productForm = new FormGroup({
      name: new FormControl('', [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(100)
      ]),
      description: new FormControl('', [
        Validators.required,
        Validators.minLength(10),
        Validators.maxLength(500)
      ]),
      price: new FormControl(0, [
        Validators.required,
        Validators.min(0.01)
      ]),
      stock: new FormControl(0, [
        Validators.required,
        Validators.min(0),
        Validators.pattern(/^\d+$/)
      ])
    });
  }

  /**
   * Maneja el envío del formulario
   */
  onSubmit() {
    if (this.productForm.invalid) {
      this.productForm.markAllAsTouched();
      return;
    }

    try {
      if (confirm("¿Estás seguro de que deseas actualizar este producto?")) {
        // Actualizar el producto con el ID actual
        this.productStore.updateProduct(this.productId, this.productForm.value);
        // Solo navegar si fue exitoso
        this.router.navigate(['/']);
      }
    } catch (error) {
      // El error ya fue capturado y guardado en errorSignal del store
      // No necesitamos hacer nada más aquí
    }
  }

}
