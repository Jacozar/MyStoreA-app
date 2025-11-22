import { Component, OnInit } from '@angular/core';
import { ProductStore } from '../../store/productstore';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-createproduct',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './createproduct.html',
  styleUrl: './createproduct.css',
})
export class Createproduct implements OnInit {

  productForm!: FormGroup;

  constructor(
    public productStore: ProductStore,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.initForm();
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
  onSubmit(){
    if (this.productForm.invalid) {
      this.productForm.markAllAsTouched();
      return;
    }
    
    try {
      if (confirm("¿Estás seguro de que deseas crear este producto?")) {
        this.productStore.createProduct(this.productForm.value);
        // Solo navegar si fue exitoso
        this.router.navigate(['/']);
      }
    } catch (error) {
      // El error ya fue capturado y guardado en errorSignal del store
      // No necesitamos hacer nada más aquí
    }
  }
}
