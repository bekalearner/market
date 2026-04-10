import { Module } from '@nestjs/common';
import { PRODUCT_REPOSITORY } from '../domain/catalog/repositories/product.repository';
import { CATEGORY_REPOSITORY } from '../domain/catalog/repositories/category.repository';
import { ATTRIBUTE_GROUP_REPOSITORY } from '../domain/catalog/repositories/attribute-group.repository';
import { PrismaProductRepository } from '../infrastructure/persistence/repositories/prisma-product.repository';
import { PrismaCategoryRepository } from '../infrastructure/persistence/repositories/prisma-category.repository';
import { PrismaAttributeGroupRepository } from '../infrastructure/persistence/repositories/prisma-attribute-group.repository';
import { ListCategoriesFlatHandler, GetCategoryTreeHandler, GetCategoryBySlugHandler, CreateCategoryHandler, UpdateCategoryHandler, DeleteCategoryHandler, ReorderCategoriesHandler } from '../application/catalog/handlers/category.handlers';
import {
  ListAttributeGroupsHandler, GetAttributeGroupHandler, CreateAttributeGroupHandler,
  UpdateAttributeGroupHandler, DeleteAttributeGroupHandler,
  GetFilterFacetsHandler, GetCategoryAttributeGroupsHandler, SyncCategoryAttributeGroupsHandler,
} from '../application/catalog/handlers/attribute-group.handlers';
import { ListProductsHandler, GetProductHandler, GetHomepageProductsHandler, SearchProductsHandler, CreateProductHandler, UpdateProductHandler, DeleteProductHandler } from '../application/catalog/handlers/product.handlers';
import { ProductsController } from '../presentation/controllers/catalog/products.controller';
import { CategoriesController } from '../presentation/controllers/catalog/categories.controller';
import { SearchController } from '../presentation/controllers/catalog/search.controller';
import { FiltersController } from '../presentation/controllers/catalog/filters.controller';
import { AdminProductsController } from '../presentation/controllers/admin/admin-products.controller';
import { AdminCategoriesController } from '../presentation/controllers/admin/admin-categories.controller';
import { AdminAttributeGroupsController } from '../presentation/controllers/admin/admin-attribute-groups.controller';
import { AdminCategoryAttributeGroupsController } from '../presentation/controllers/admin/admin-category-attribute-groups.controller';
import { CategoryHierarchyService } from '../infrastructure/persistence/services/category-hierarchy.service';
import { AuthModule } from '../infrastructure/auth/auth.module';

@Module({
  imports: [AuthModule],
  controllers: [
    ProductsController, CategoriesController, SearchController, FiltersController,
    AdminProductsController, AdminCategoriesController, AdminAttributeGroupsController, AdminCategoryAttributeGroupsController,
  ],
  providers: [
    // Repositories
    { provide: PRODUCT_REPOSITORY, useClass: PrismaProductRepository },
    { provide: CATEGORY_REPOSITORY, useClass: PrismaCategoryRepository },
    { provide: ATTRIBUTE_GROUP_REPOSITORY, useClass: PrismaAttributeGroupRepository },
    // Category handlers
    ListCategoriesFlatHandler, GetCategoryTreeHandler, GetCategoryBySlugHandler, CreateCategoryHandler, UpdateCategoryHandler, DeleteCategoryHandler, ReorderCategoriesHandler,
    // AttributeGroup handlers
    ListAttributeGroupsHandler, GetAttributeGroupHandler, CreateAttributeGroupHandler, UpdateAttributeGroupHandler, DeleteAttributeGroupHandler,
    GetFilterFacetsHandler, GetCategoryAttributeGroupsHandler, SyncCategoryAttributeGroupsHandler,
    // Product handlers
    ListProductsHandler, GetProductHandler, GetHomepageProductsHandler, SearchProductsHandler, CreateProductHandler, UpdateProductHandler, DeleteProductHandler,
    // Services
    CategoryHierarchyService,
  ],
  exports: [PRODUCT_REPOSITORY, CATEGORY_REPOSITORY, ATTRIBUTE_GROUP_REPOSITORY, CategoryHierarchyService],
})
export class CatalogModule {}
