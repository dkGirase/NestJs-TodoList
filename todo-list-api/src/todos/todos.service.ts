import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTodoDto } from './dto/create-todo.dto';
import { UpdateTodoTitleDto } from './dto/update-todo-title.dto';
import { CreateItemDto } from './dto/create-item.dto';
import { UpdateItemDto } from './dto/update-item.dto';
import { Prisma } from '@prisma/client';

@Injectable()
export class TodosService {
  constructor(private prisma: PrismaService) { }

  private todoInclude(): Prisma.TodoInclude {
    return { items: { orderBy: { createdAt: 'asc' } } };
  }

  async findAll() {
    return this.prisma.todo.findMany({
      include: this.todoInclude(),
      orderBy: { createdAt: 'asc' },
    });
  }

  async findOne(id: string) {
    const todo = await this.prisma.todo.findUnique({
      where: { id },
      include: this.todoInclude(),
    });
    if (!todo) throw new NotFoundException('Todo not found.');
    return todo;
  }

  async create({ title }: CreateTodoDto) {
    // case-insensitive check
    const exists = await this.prisma.todo.findFirst({
      where: { title: { equals: title, mode: 'insensitive' } },
    });
    if (exists) throw new ConflictException('Todo title already exists.');

    return this.prisma.todo.create({
      data: { title },
      include: this.todoInclude(),
    });
  }

  async updateTitle(id: string, { title }: UpdateTodoTitleDto) {
    const conflict = await this.prisma.todo.findFirst({
      where: { id: { not: id }, title: { equals: title, mode: 'insensitive' } },
    });
    if (conflict) throw new ConflictException('Todo with this title already exists.');

    return this.prisma.todo.update({
      where: { id },
      data: { title },
      include: this.todoInclude(),
    });
  }

  async remove(id: string) {
    await this.findOne(id); // ensure exists
    await this.prisma.todo.delete({ where: { id } }); // cascades to items
    return { ok: true };
  }

  // Items
  async addItem(todoId: string, { name }: CreateItemDto) {
    await this.findOne(todoId);

    const dup = await this.prisma.item.findFirst({
      where: { todoId, name: { equals: name, mode: 'insensitive' } },
    });
    if (dup) throw new ConflictException('Item with this name already exists.');

    return this.prisma.item.create({
      data: { todoId, name },
    });
  }

  async updateItem(todoId: string, itemId: string, dto: UpdateItemDto) {
    // ensure belongs to todo
    const item = await this.prisma.item.findUnique({ where: { id: itemId } });
    if (!item || item.todoId !== todoId) throw new NotFoundException('Item not found.');

    if (dto.name) {
      const dup = await this.prisma.item.findFirst({
        where: {
          todoId,
          id: { not: itemId },
          name: { equals: dto.name, mode: 'insensitive' },
        },
      });
      if (dup) throw new ConflictException('Item with this name already exists.');
    }

    return this.prisma.item.update({
      where: { id: itemId },
      data: { ...dto },
    });
  }

  async toggleItem(todoId: string, itemId: string) {
    const item = await this.prisma.item.findUnique({ where: { id: itemId } });
    if (!item || item.todoId !== todoId) throw new NotFoundException('Item not found.');

    return this.prisma.item.update({
      where: { id: itemId },
      data: { checked: !item.checked },
    });
  }

  async removeItem(todoId: string, itemId: string) {
    const item = await this.prisma.item.findUnique({ where: { id: itemId } });
    if (!item || item.todoId !== todoId) throw new NotFoundException('Item not found.');
    await this.prisma.item.delete({ where: { id: itemId } });
    return { ok: true };
  }
}
