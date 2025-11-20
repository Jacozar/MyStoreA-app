import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class Product {
  apiUrl = 'http://localhost:3000/products'

  constructor(
    private http: HttpClient
  ) {}

  getListProducts():Observable<Product[]>{

  }

  getProductById() {

  }


  deleteProductbyId() {

  }

  createProduct() {

  }

  updateProduct() {

  }

}
