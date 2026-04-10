import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CategoryHierarchyService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Recursively finds all descendant category IDs for a given parent.
   */
  async findAllChildIds(parentId: string): Promise<string[]> {
    const children = await this.prisma.category.findMany({
      where: { parentId },
      select: { id: true },
    });
    const ids = children.map((c) => c.id);
    for (const child of children) {
      ids.push(...await this.findAllChildIds(child.id));
    }
    return ids;
  }

  /**
   * Returns parentId + all its descendant IDs.
   */
  async findSelfAndChildIds(parentId: string): Promise<string[]> {
    return [parentId, ...await this.findAllChildIds(parentId)];
  }
}
