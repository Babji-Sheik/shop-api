import { http } from "./httpClient.js";

export interface Product {
  id: number;
  name: string;
  price: number;
  createdAt: string;
}

export const ProductsSDK = {
  list: async (): Promise<Product[]> => {
    const { data } = await http.get<Product[]>("/products");
    return data;
  },

  search: async (q: string): Promise<Product[]> => {
    const { data } = await http.get<Product[]>("/products/search", { params: { q } });
    return data;
  },

  getById: async (id: number): Promise<Product> => {
    const { data } = await http.get<Product>(`/products/${id}`);
    return data;
  },

  create: async (payload: Omit<Product, "id" | "createdAt">): Promise<Product> => {
    const { data } = await http.post<Product>("/products", payload);
    return data;
  },

  update: async (id: number, payload: Partial<Product>): Promise<Product> => {
    const { data } = await http.put<Product>(`/products/${id}`, payload);
    return data;
  },
};
