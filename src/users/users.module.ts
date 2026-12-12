import { Module } from '@nestjs/common';
import { UsersController } from './users.controller.js';
import { UsersService } from './users.service.js';
import { User } from './user.entity.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Logs } from '../logger/logs.entity.js';
import { Roles } from '../roles/roles.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([User, Logs,Roles])], // Import the TypeOrmModule and register the User entity
  controllers: [UsersController],
  providers: [UsersService],
})
export class UsersModule {}
