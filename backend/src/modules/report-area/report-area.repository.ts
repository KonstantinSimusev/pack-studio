import { Repository } from 'typeorm';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { ReportArea } from './entities/report-area.entity';

@Injectable()
export class ReportAreaRepository {
  constructor(
    @InjectRepository(ReportArea)
    private readonly reportAreaRepository: Repository<ReportArea>,
  ) {}

  // 2. CRUD: Read (общие методы поиска)
  async findByWorkshopCode(workshopCode: string): Promise<ReportArea[]> {
    return this.reportAreaRepository.find({
      where: {
        workshop: { workshopCode },
      },
      relations: ['reportType', 'workshop'],
    });
  }

  // Все участки типа «упаковка» для цеха — для построения графика упаковки
  async findPackAreasByWorkshopCode(
    workshopCode: string,
  ): Promise<ReportArea[]> {
    return this.reportAreaRepository.find({
      where: {
        workshop: { workshopCode },
        reportType: { typeCode: '002_pack' },
      },
      order: { areaCode: 'ASC' }, // сразу в нужном порядке
    });
  }

  // Все участки типа «отгрузка» для цеха — для построения графика отгрузки
  async findShipmentAreasByWorkshopCode(
    workshopCode: string,
  ): Promise<ReportArea[]> {
    return this.reportAreaRepository.find({
      where: {
        workshop: { workshopCode },
        reportType: { typeCode: '003_shipment' },
      },
      order: { areaCode: 'ASC' }, // 006, 007, 008, 009 — сразу в нужном порядке
    });
  }
}
