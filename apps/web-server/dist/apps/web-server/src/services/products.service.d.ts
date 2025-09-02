export declare class ProductsService {
    private productModel;
    constructor();
    findAll(): Promise<any[]>;
    findByIds(ids: string[]): Promise<any[]>;
    create(productData: any): Promise<any>;
    findById(id: string): Promise<any>;
}
