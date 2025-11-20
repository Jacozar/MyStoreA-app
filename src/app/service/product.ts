import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Product} from '../models/products';
import { Observable } from 'rxjs'; 


@Injectable({
  providedIn: 'root',
})
export class ProductService {
  apiUrl = 'http://localhost:3000/products'

  constructor(
    private http: HttpClient
  ) {}

  getListProducts():Observable<Product[]>{
    return this.http.get<Product[]>(this.apiUrl);
  }

  getProductById(id: number):Observable<Product>{
    return this.http.get<Product>(`${this.apiUrl}/${id}`);
  }


  deleteProductbyId(id: number): Observable<Product> {
    return this.http.delete<Product>(`${this.apiUrl}/${id}`);
  }

  createProduct(newProduct: Product) {
    return this.http.post<Product>(this.apiUrl, newProduct);
  }

  updateProduct(id: number, product: Product) {
    return this.http.put<Product>(`${this.apiUrl}/${id}`, product);
  }
}
