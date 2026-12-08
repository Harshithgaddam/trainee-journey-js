
import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Task } from '../database/entities/task.entity';
import { User } from '../database/entities/user.entity';

import { TaskStatus } from './task-status';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private readonly taskRepository: Repository<Task>,

    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  // GET /tasks
  async findAll(userId: number): Promise<Task[]> {
    return this.taskRepository.find({
      where: {
        user: { id: userId },
      },
      order: {
        id: 'ASC',
      },
    });
  }

  // GET /tasks/:id
  async findOne(
    id: number,
    userId: number,
  ): Promise<Task> {
    const task = await this.taskRepository.findOne({
      where: {
        id,
        user: { id: userId },
      },
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    return task;
  }

  // POST /tasks
  async create(
    title: string,
    completed: boolean,
    status: TaskStatus,
    userId: number,
  ): Promise<Task> {
    const user = await this.userRepository.findOneBy({
      id: userId,
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const task = this.taskRepository.create({
      title,
      completed,
      status,
      user,
    });

    return this.taskRepository.save(task);
  }

  // PATCH /tasks/:id
  async update(
    id: number,
    title: string | undefined,
    completed: boolean | undefined,
    status: TaskStatus | undefined,
    userId: number,
  ): Promise<Task> {
    const task = await this.findOne(id, userId);

    if (title !== undefined) {
      task.title = title;
    }

    if (completed !== undefined) {
      task.completed = completed;
    }

    if (status !== undefined) {
      task.status = status;
    }

    return this.taskRepository.save(task);
  }

  // DELETE /tasks/:id
  async remove(
    id: number,
    userId: number,
  ): Promise<void> {
    const task = await this.findOne(id, userId);

    await this.taskRepository.remove(task);
  }

  // GET /tasks/status/:status
  async findByStatus(
    status: TaskStatus,
    userId: number,
  ): Promise<Task[]> {
    return this.taskRepository.find({
      where: {
        status,
        user: { id: userId },
      },
      order: {
        id: 'ASC',
      },
    });
  }
}
