import { computed, Injectable, signal } from '@angular/core';
import { Product } from '../models/products';
import { Productservices } from '../service/productservices';

/**
 * Store centralizado para gestionar el estado de productos usando Angular Signals.
 * Proporciona un estado reactivo y predecible para la aplicación.
 */
@Injectable({
  providedIn: 'root',
})
export class ProductStore {

  constructor(
    private productService: Productservices
  ) { }

  // Signals privados - Estado interno mutable
  /** Signal que almacena la lista completa de productos */
  private productsSignal = signal<Product[]>([]);

  /** Signal que almacena un producto individual seleccionado */
  private productSignal = signal<Product | null | undefined>(null);
  private loadingSignal = signal<boolean>(false);
  private errorSignal = signal<string | null>(null);

  // Signals públicos de solo lectura - Exponer directamente sin computed innecesario
  /** Signal de solo lectura para acceder a la lista de productos */
  public readonly products = this.productsSignal.asReadonly();
  
  /** Signal de solo lectura para acceder al producto individual */
  public readonly product = this.productSignal.asReadonly();
  
  /** Signal de solo lectura para verificar el estado de carga */
  public readonly loading = this.loadingSignal.asReadonly();
  
  /** Signal de solo lectura para acceder a mensajes de error */
  public readonly error = this.errorSignal.asReadonly();

  /**
   * Carga la lista de productos desde el servicio.
   * Actualiza los signals de loading, error y products según el resultado.
   * Solo realiza la petición si los productos no han sido cargados previamente.
   */
  loadProducts(): void {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);

    // Verificar si los productos ya fueron cargados (evitar peticiones duplicadas a la API)
    if (this.productsSignal().length === 0) {
      this.productService.getAllProduct().subscribe({
        next: (products) => {
          this.productsSignal.set(products);
          this.loadingSignal.set(false);
        },
        // Caso de error: guardar mensaje de error y desactivar loading
        error: (err) => {
          this.errorSignal.set("Error cargando datos");
          this.loadingSignal.set(false);
          console.error("Error cargando datos: ", err);
        }
      });
    }
  }

  /**
   * Carga un producto específico por su ID desde el servicio.
   * Actualiza el signal de producto individual con los datos obtenidos.
   * 
   * @param id - Identificador único del producto a cargar
   */
  loadProductSelected(id: number): void {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);

    // Verificar ya hay productos en en el store signal
    if (this.productsSignal.length === 0) {
      this.productService.getProductById(id).subscribe({
        // Caso exitoso: guardar el producto y desactivar loading
        next: (product) => {
          this.productSignal.set(product);
          this.loadingSignal.set(false);
        },
        // Caso de error: guardar mensaje de error y desactivar loading
        error: (err) => {
          this.errorSignal.set("Error cargando detalle de producto");
          this.loadingSignal.set(false);
          console.error("Error cargando detalle de producto", err);
        }
      })
    } else {
      const p = this.productsSignal().find(p => p.id===id);
      if(p !== undefined && p!==null) {
        this.productSignal.set(p);
        this.loadingSignal.set(false);
      }
    }
  }

  /**
   * Elimina un producto por su ID y actualiza el estado local.
   * Utiliza una Promise para permitir un manejo asíncrono más flexible en los componentes.
   * 
   * @param id - Identificador único del producto a eliminar
   * @returns Promise<boolean> - Promesa que se resuelve con true si la eliminación fue exitosa
   */
  deleteProduct(id: number): Promise<boolean> {
    // Crear y retornar una nueva Promise para manejar la operación de forma asíncrona
    return new Promise((resolve, reject) => {
      this.loadingSignal.set(true);
      this.errorSignal.set(null);

      // Llamar al servicio para eliminar el producto en el backend
      this.productService.deleteProduct(id).subscribe({
        // Caso exitoso: el producto fue eliminado correctamente del servidor
        next: () => {
          this.loadingSignal.set(false);
          this.productsSignal.update(products => products.filter(p => p.id !== id));
          // Resolver la promesa con true indicando éxito
          resolve(true);
        },
        // Caso de error: ocurrió un problema al eliminar el producto
        error: (err) => {
          this.loadingSignal.set(false);
          this.errorSignal.set("Error borrando datos");
          console.error("Error borrando datos: ", err);
          // Rechazar la promesa pasando el error original
          reject(err);
        }
      })
    })
  }

  createProduct(newProduct: Product): Promise<boolean> {
    // Crear y retornar una nueva Promise para manejar la operación de forma asíncrona
    return new Promise((resolve, reject) => {
      this.loadingSignal.set(true);
      this.errorSignal.set(null);

     
      this.productService.createProduct(newProduct).subscribe({
        // Caso exitoso: el producto fue creado correctamente del servidor
        next: () => {
          this.loadingSignal.set(false);
          // Resolver la promesa con true indicando éxito
          resolve(true);
        },
        // Caso de error: ocurrió un problema al crear el producto
        error: (err) => {
          this.loadingSignal.set(false);
          this.errorSignal.set("Error creando producto");
          console.error("Error creando producto: ", err);
          // Rechazar la promesa pasando el error original
          reject(err);
        }
      })
    })
  }


    updateProduct(id: number, newProduct: Product): Promise<boolean> {
    // Crear y retornar una nueva Promise para manejar la operación de forma asíncrona
    return new Promise((resolve, reject) => {
      this.loadingSignal.set(true);
      this.errorSignal.set(null);

     
      this.productService.updateProduct(id, newProduct).subscribe({
        // Caso exitoso: el producto fue creado correctamente del servidor
        next: () => {
          this.loadingSignal.set(false);
          // Resolver la promesa con true indicando éxito
          resolve(true);
        },
        // Caso de error: ocurrió un problema al crear el producto
        error: (err) => {
          this.loadingSignal.set(false);
          this.errorSignal.set("Error actualizando producto");
          console.error("Error actualizando  producto: ", err);
          // Rechazar la promesa pasando el error original
          reject(err);
        }
      })
    })
  }






}

