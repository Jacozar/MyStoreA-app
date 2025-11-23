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
  private productSignal = signal<Product | null>(null);
  private loadingSignal = signal<boolean>(false);

  /** Signal que almacena mensajes de error */
  private errorSignal = signal<string | null>(null);

  // Signals públicos de solo lectura - Acceso controlado desde componentes

  public readonly products = this.productsSignal.asReadonly();
  public readonly product = this.productSignal.asReadonly();
  public readonly loading = this.loadingSignal.asReadonly();
  public readonly error = this.errorSignal.asReadonly();

  /**
   * Carga la lista completa de productos desde el servidor.
   * Solo realiza la petición HTTP si el array de productos está vacío,
   * evitando peticiones duplicadas innecesarias.
   * 
   * Actualiza automáticamente los signals de loading, error y products.
   */
  loadProducts(): void {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);

    // Verificar si los productos ya fueron cargados previamente
    if (this.productsSignal().length === 0) {
      this.productService.getAllProduct().subscribe({
        next: (products) => {
          this.productsSignal.set(products);
          this.loadingSignal.set(false);
        },
        error: (err) => {
          this.errorSignal.set("Error cargando datos");
          this.loadingSignal.set(false);
          console.error("Error cargando datos: ", err);
        }
      });
    }
    this.loadingSignal.set(false);
  }

  /**
   * Carga un producto específico por su ID.
   * 
   * Optimización: Primero busca el producto en el store local (productsSignal).
   * Si ya existe en memoria, lo usa directamente sin hacer petición HTTP.
   * Solo consulta al servidor si el producto no está disponible localmente.
   * 
   * @param id - Identificador único del producto a cargar
   */
  loadProductSelected(id: number): void {
    // Intentar encontrar el producto en el store local (cache)
    const productInStore = this.productsSignal().find(p => p.id === id);

    if (productInStore) {
      // Producto encontrado en cache - carga instantánea sin HTTP
      this.productSignal.set(productInStore);
      this.loadingSignal.set(false);
      this.errorSignal.set(null);

    } else {
      // Producto no encontrado - hacer petición al servidor
      this.loadingSignal.set(true);
      this.errorSignal.set(null);

      this.productService.getProductById(id).subscribe({
        next: (product) => {
          this.productSignal.set(product);
          this.loadingSignal.set(false);
          this.errorSignal.set(null);

        },
        error: (err) => {
          this.errorSignal.set("Error cargando detalle de producto");
          this.loadingSignal.set(false);
          console.error("Error cargando detalle de producto", err);
        }
      });
    }
  }

  /**
   * Elimina un producto por su ID tanto del servidor como del estado local.
   * 
   * Realiza dos acciones:
   * 1. Elimina el producto en el backend (petición DELETE)
   * 2. Actualiza el estado local removiendo el producto del array
   * 
   * @param id - Identificador único del producto a eliminar
   */
  deleteProduct(id: number) {

    this.loadingSignal.set(true);
    this.errorSignal.set(null);

    const productSelectedInStore = this.productsSignal().find(p => p.id === id);

    if (productSelectedInStore) {
      this.productService.deleteProduct(id).subscribe({
        next: () => {
          this.loadingSignal.set(false);
          // Actualizar el estado local eliminando el producto del array
          this.productsSignal.update(products => products.filter(p => p.id !== id));
        },
        error: (err) => {
          this.loadingSignal.set(false);
          this.errorSignal.set("Error borrando datos");
          console.error("Error borrando datos: ", err);
        }
      })
    } else {
      this.errorSignal.set("El producto no existe");
      this.loadingSignal.set(false);
    }
  }

  /**
   * Crea un nuevo producto en el servidor y actualiza el estado local.
   * 
   * Proceso:
   * 1. Envía el producto al backend (petición POST)
   * 2. Recibe el producto creado con su ID generado por el servidor
   * 3. Agrega el producto al array local para mantener sincronización
   * 
   * @param newProduct - Objeto del producto a crear (el ID será asignado por el servidor)
   */
  createProduct(newProduct: Product) {

    this.loadingSignal.set(true);
    this.errorSignal.set(null);

    this.productService.createProduct(newProduct).subscribe({
      next: (createdProduct) => {
        this.loadingSignal.set(false);

        // Agregar el producto con su ID real al estado local CLAVE COMO LO HACE
        this.productsSignal.update(products => [...products, createdProduct]); // Agrega al final del array mediante spread
      },
      // Caso de error: ocurrió un problema al crear el producto
      error: (err) => {
        this.loadingSignal.set(false);
        this.errorSignal.set("Error creando producto");
        console.error("Error creando producto: ", err);
      }
    })
  }


  /**
   * Actualiza un producto existente en el servidor y sincroniza el estado local.
   * 
   * Proceso:
   * 1. Envía los datos actualizados al backend (petición PUT)
   * 2. Actualiza el producto en el array local (productsSignal)
   * 3. Si el producto actualizado es el actualmente seleccionado, lo actualiza también
   * 
   * Esto garantiza que todos los componentes vean los cambios inmediatamente.
   * 
   * @param id - Identificador del producto a actualizar
   * @param newProduct - Datos actualizados del producto
   */
  updateProduct(id: number, newProduct: Product) {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);

    this.productService.updateProduct(id, newProduct).subscribe({
      next: (updatedProduct) => {
        this.loadingSignal.set(false);

        // Actualizar el producto en el array local (reemplazar el anterior)
        this.productsSignal.update(products =>
          products.map(p => p.id === id ? updatedProduct : p) // CLAVE COMO LO HACE
        );

        // Si este producto es el seleccionado actualmente, actualizarlo también
        if (this.productSignal()?.id === id) {
          this.productSignal.set(updatedProduct);
        }
      },
      error: (err) => {
        this.loadingSignal.set(false);
        this.errorSignal.set("Error actualizando producto");
        console.error("Error actualizando  producto: ", err);
      }
    })
  }


}

