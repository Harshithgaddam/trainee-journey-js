
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';

import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { ParseTaskStatusPipe } from './parse-task-status.pipe';

import type { TaskStatus } from './task-status';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('tasks')
@UseGuards(JwtAuthGuard)
export class TasksController {
  constructor(
    private readonly tasksService: TasksService,
  ) {}

  // GET /tasks
  @Get()
  findAll(@Req() req: { user: { userId: number } }) {
    return this.tasksService.findAll(req.user.userId);
  }

  // GET /tasks/status/:status
  @Get('status/:status')
  findByStatus(
    @Param('status', ParseTaskStatusPipe) status: TaskStatus,
    @Req() req: { user: { userId: number } },
  ) {
    return this.tasksService.findByStatus(
      status,
      req.user.userId,
    );
  }

  // GET /tasks/:id
  @Get(':id')
  findOne(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: { user: { userId: number } },
  ) {
    return this.tasksService.findOne(
      id,
      req.user.userId,
    );
  }

  // POST /tasks
  @Post()
  create(
    @Body() body: CreateTaskDto,
    @Body('status', ParseTaskStatusPipe) status: TaskStatus,
    @Req() req: { user: { userId: number } },
  ) {
    return this.tasksService.create(
      body.title,
      body.completed,
      status,
      req.user.userId,
    );
  }

  // PATCH /tasks/:id
  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateTaskDto,
    @Req() req: { user: { userId: number } },
    @Body('status', ParseTaskStatusPipe) status?: TaskStatus,
  ) {
    return this.tasksService.update(
      id,
      body.title,
      body.completed,
      status,
      req.user.userId,
    );
  }

  // DELETE /tasks/:id
  @Delete(':id')
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: { user: { userId: number } },
  ) {
    await this.tasksService.remove(
      id,
      req.user.userId,
    );

    return {
      message: 'Task deleted successfully',
    };
  }
}
