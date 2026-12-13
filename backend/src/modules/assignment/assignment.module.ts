import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Assignment } from './entities/assignment.entity';
import { AssignmentRepository } from './assignment.repository';

@Module({
  imports: [TypeOrmModule.forFeature([Assignment])],
  controllers: [],
  providers: [AssignmentRepository],
  exports: [AssignmentRepository],
})
export class AssignmentModule {}
