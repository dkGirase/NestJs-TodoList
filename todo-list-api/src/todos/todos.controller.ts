import { Body, Controller, Delete, Get, Param, Patch, Post, UseFilters, UsePipes, ValidationPipe } from '@nestjs/common';
import { TodosService } from './todos.service';
import { CreateTodoDto } from './dto/create-todo.dto';
import { UpdateTodoTitleDto } from './dto/update-todo-title.dto';
import { CreateItemDto } from './dto/create-item.dto';
import { UpdateItemDto } from './dto/update-item.dto';
import { PrismaExceptionFilter } from '../common/filters/prisma-exception.filter';

@UseFilters(PrismaExceptionFilter)
@UsePipes(new ValidationPipe({ whitelist: true, transform: true }))
@Controller('todos')
export class TodosController {
  constructor(private readonly service: TodosService) {}

  @Get()
  list() {
    return this.service.findAll();
  }

  @Get(':id')
  get(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateTodoDto) {
    return this.service.create(dto);
  }

  @Patch(':id')
  rename(@Param('id') id: string, @Body() dto: UpdateTodoTitleDto) {
    return this.service.updateTitle(id, dto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.service.remove(id);
  }

  // items
  @Post(':id/items')
  addItem(@Param('id') todoId: string, @Body() dto: CreateItemDto) {
    return this.service.addItem(todoId, dto);
  }

  @Patch(':todoId/items/:itemId')
  updateItem(
    @Param('todoId') todoId: string,
    @Param('itemId') itemId: string,
    @Body() dto: UpdateItemDto,
  ) {
    return this.service.updateItem(todoId, itemId, dto);
  }

  @Patch(':todoId/items/:itemId/toggle')
  toggle(@Param('todoId') todoId: string, @Param('itemId') itemId: string) {
    return this.service.toggleItem(todoId, itemId);
  }

  @Delete(':todoId/items/:itemId')
  deleteItem(@Param('todoId') todoId: string, @Param('itemId') itemId: string) {
    return this.service.removeItem(todoId, itemId);
  }
}
