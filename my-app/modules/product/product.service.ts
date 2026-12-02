import { productRepository, ProductRepository } from "./product.repository";
import { CreateProductType, ProductQueryType } from "./product.type";
import { CloudinaryService } from "@/shared/services/cloudinary.service";

export class ProductService {
    constructor(private readonly productRepository: ProductRepository) {}

    async createProduct(data: CreateProductType) {
        return await this.productRepository.createProduct(data);
    }   

    async getProductById(id: number) {
        return await this.productRepository.getProductById(id);
    }

    async getAllProducts(query: ProductQueryType) {
        return await this.productRepository.getAllProducts(query);
    }

    async updateProduct(id: number, data: CreateProductType) {
        return await this.productRepository.updateProduct(id, data);
    }

    async deleteProduct(id: number) {
        const existing = await this.productRepository.getProductById(id);
        const deleted = await this.productRepository.deleteProduct(id);
        if (existing) {
            await CloudinaryService.deleteRecordMedia(existing);
        }
        return deleted;
    }
}

export const productService = new ProductService(productRepository);
