import { Injectable } from '@nestjs/common';
import { Response } from 'express';

import * as ExcelJS from 'exceljs-hardened';

import {
  IEmployeeProductReport,
  IEmployeeRailwayReport,
  IProductsReportSheets,
  IReportData,
} from '../../shared/interfaces/api.interface';

import { GetEmployeeProductsDto } from './dto/get-products.dto';

import { EmployeeRailwayManagementService } from '../employee-railway-management/employee-railway-management.service';
import { EmployeeProductManagementService } from '../employee-product-management/employee-product-management.service';
import { ShiftService } from '../shift/shift.service';

@Injectable()
export class ExcelService {
  constructor(
    private readonly employeeRailwayManagementService: EmployeeRailwayManagementService,
    private readonly employeeProductManagementService: EmployeeProductManagementService,
    private readonly shiftService: ShiftService,
  ) {}

  async downloadExcelShiftReport(
    shiftId: string,
    res: Response,
  ): Promise<void> {
    const report: IReportData =
      await this.shiftService.getShiftByIdWithExcelReport(shiftId);

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Рапорт');

    worksheet.getColumn(1).width = 30;
    worksheet.getColumn(2).width = 8;

    const FONT = { name: 'Verdana', size: 12 };
    const left = { vertical: 'middle', horizontal: 'left' } as const;
    const right = { vertical: 'middle', horizontal: 'right' } as const;

    const ROW_HEIGHT = 15.03; // 0,53 см — строки данных
    const HEADER_HEIGHT = 17.01; // 0,6 см — шапки блоков
    const TOTAL_HEIGHT = 28.35; // 1 см — «Итого:»

    const GRAY = { style: 'thin', color: { argb: 'FFBFBFBF' } } as const;

    // Шапка блока: заголовок слева, единица справа, линия снизу
    const styleHeader = (r: number): void => {
      const row = worksheet.getRow(r);
      row.height = HEADER_HEIGHT;
      row.font = { ...FONT, bold: true };
      row.getCell(1).alignment = left;
      row.getCell(2).alignment = right;
      row.eachCell((cell) => {
        cell.border = { bottom: GRAY };
      });
    };

    // Строка данных: название слева, значение справа
    const styleDataRow = (r: number): void => {
      const row = worksheet.getRow(r);
      row.height = ROW_HEIGHT;
      row.font = FONT;
      row.getCell(1).alignment = left;
      row.getCell(2).alignment = right;
    };

    // Итого: «Итого:» прижато вправо в первой колонке, значение справа
    const styleTotal = (r: number): void => {
      const row = worksheet.getRow(r);
      row.height = TOTAL_HEIGHT;
      row.font = { ...FONT, bold: true };
      row.getCell(1).alignment = right;
      row.getCell(2).alignment = right;
      row.eachCell((cell) => {
        cell.border = { top: GRAY };
      });
    };

    // === Шапка листа ===
    let r = 1;

    worksheet.getCell(`A${r}`).value = 'ЦУМП ПАО "ММК"';
    worksheet.getCell(`A${r}`).font = {
      name: 'Verdana',
      size: 14,
      bold: true,
    };
    worksheet.getCell(`A${r}`).alignment = left;
    r += 1;

    worksheet.getCell(`A${r}`).value = report.workshopName;
    worksheet.getCell(`A${r}`).font = {
      name: 'Verdana',
      size: 12,
      bold: true,
    };
    worksheet.getCell(`A${r}`).alignment = left;
    r += 2; // две пустые строки

    const dateStr = new Intl.DateTimeFormat('ru-RU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(report.shiftDate);

    worksheet.getCell(`A${r}`).value = dateStr;
    worksheet.getCell(`A${r}`).font = FONT;
    worksheet.getCell(`A${r}`).alignment = left;
    r += 1;

    worksheet.getCell(`A${r}`).value = `Смена ${report.shiftCode}`;
    worksheet.getCell(`A${r}`).font = FONT;
    worksheet.getCell(`A${r}`).alignment = left;
    r += 1;

    worksheet.getCell(`A${r}`).value = `Бригада ${report.teamNumber}`;
    worksheet.getCell(`A${r}`).font = FONT;
    worksheet.getCell(`A${r}`).alignment = left;
    r += 3; // две пустые строки перед таблицами

    // === Блоки ===
    for (const { title, unit, rows, total } of report.sections) {
      worksheet.getRow(r).values = [title, unit];
      styleHeader(r);
      r += 1;

      for (const rowData of rows) {
        worksheet.getRow(r).values = [rowData.name, rowData.value ?? '-'];
        styleDataRow(r);
        r += 1;
      }

      worksheet.getRow(r).values = ['Итого:', total];
      styleTotal(r);
      r += 3; // две пустые строки между блоками
    }

    const excelBuffer = await workbook.xlsx.writeBuffer();

    res.setHeader(
      'Content-Disposition',
      'attachment; filename="chart-report.xlsx"',
    );
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );

    res.send(excelBuffer);
  }

  async downloadExcelEmployeeProductsReport(
    dto: GetEmployeeProductsDto,
    res: Response,
  ): Promise<void> {
    const products: IProductsReportSheets =
      await this.employeeProductManagementService.getEmployeeProductsReport(
        dto.date,
        dto.shiftCode,
        dto.teamNumber,
      );
    const railways: IEmployeeRailwayReport[] =
      await this.employeeRailwayManagementService.getEmployeeRailwaysReport(
        dto.date,
        dto.shiftCode,
        dto.teamNumber,
      );

    const workbook = new ExcelJS.Workbook();

    // Имя файла: 27 ноя см 1 бр 4
    const monthNamesShort = [
      'янв',
      'фев',
      'мар',
      'апр',
      'май',
      'июн',
      'июл',
      'авг',
      'сен',
      'окт',
      'ноя',
      'дек',
    ];
    const d = new Date(dto.date);
    const fileTag = `${d.getDate()} ${monthNamesShort[d.getMonth()]} см${dto.shiftCode} бр${dto.teamNumber}`;

    const FONT = { name: 'Verdana', size: 12 };
    const center = { vertical: 'middle', horizontal: 'center' } as const;
    const ROW_HEIGHT = 17.28;
    const HEADER_HEIGHT = 28.35;
    const HEADER_FILL = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFDCE6F1' },
    } as const;
    const GRAY = { style: 'thin', color: { argb: 'FFBFBFBF' } } as const;
    const GRAY_BOX = {
      top: GRAY,
      bottom: GRAY,
      left: GRAY,
      right: GRAY,
    } as const;

    // Универсальная вёрстка одного листа
    const writeSheet = (
      name: string,
      headers: string[],
      data: (string | number)[][],
    ): void => {
      const ws = workbook.addWorksheet(name);

      ws.getRow(1).values = headers;
      ws.getRow(1).height = HEADER_HEIGHT;
      ws.getRow(1).font = FONT;
      ws.getRow(1).eachCell((cell) => {
        cell.alignment = center;
        cell.border = GRAY_BOX;
        cell.fill = HEADER_FILL;
      });

      let r = 2;
      for (const rowData of data) {
        const row = ws.getRow(r);
        row.values = rowData;
        row.height = ROW_HEIGHT;
        row.font = FONT;
        row.eachCell((cell) => {
          cell.alignment = center;
          cell.border = GRAY_BOX;
        });
        r += 1;
      }

      // Автоширина: по самому длинному содержимому столбца + запас
      for (let c = 1; c <= headers.length; c += 1) {
        let maxLen = headers[c - 1].length;
        ws.eachRow({ includeEmpty: false }, (row) => {
          const len = String(row.getCell(c).value ?? '').length;
          if (len > maxLen) {
            maxLen = len;
          }
        });
        ws.getColumn(c).width = maxLen * 1.4 + 4;
      }
    };

    const PRODUCT_HEADER = [
      'Плавка',
      'Партия',
      '№ рулона',
      'Вид работ',
      'Рабочее место',
      'Личный №',
    ];

    // Маппинг: лист -> массив данных
    const productRows = (
      rows: IEmployeeProductReport[],
    ): (string | number)[][] =>
      rows.map((p) => [
        p.heatNumber,
        p.partyNumber,
        p.productNumber,
        p.actionName,
        p.workplaceName,
        p.personalNumber,
      ]);

    // 1–5: листы продуктов
    writeSheet('лур', PRODUCT_HEADER, productRows(products.lur));
    writeSheet('упаковка', PRODUCT_HEADER, productRows(products.packing));
    writeSheet('переупаковка', PRODUCT_HEADER, productRows(products.repack));
    writeSheet('поддон', PRODUCT_HEADER, productRows(products.pallet));
    writeSheet('чехол', PRODUCT_HEADER, productRows(products.bagCase));

    // 6. Вагон
    writeSheet(
      'вагон',
      ['№ вагона', 'Личный №', 'Рабочее место'],
      railways.map((railway) => [
        railway.railwayNumber,
        railway.personalNumber,
        railway.workplaceName,
      ]),
    );

    const excelBuffer = await workbook.xlsx.writeBuffer();

    // ASCII-имя как fallback + UTF-8 имя по RFC 5987
    const asciiName = `report_${d.getDate()}-${d.getMonth() + 1}_sm${dto.shiftCode}_br${dto.teamNumber}.xlsx`;
    const utf8Name = encodeURIComponent(`${fileTag}.xlsx`);

    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${asciiName}"; filename*=UTF-8''${utf8Name}`,
    );
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    res.send(excelBuffer);
  }

  // async downloadExcelEmployeeProductsReport(
  //   dto: GetEmployeeProductsDto,
  //   res: Response,
  // ): Promise<void> {
  //   const rows: IEmployeeProductReport[] =
  //     await this.employeeProductManagementService.getEmployeeProductsReport(
  //       dto.date,
  //       dto.shiftCode,
  //       dto.teamNumber,
  //     );

  //   const workbook = new ExcelJS.Workbook();

  //   // Имя листа: 27 ноя см 1 бр 4
  //   const monthNamesShort = [
  //     'янв',
  //     'фев',
  //     'мар',
  //     'апр',
  //     'май',
  //     'июн',
  //     'июл',
  //     'авг',
  //     'сен',
  //     'окт',
  //     'ноя',
  //     'дек',
  //   ];
  //   const d = new Date(dto.date);
  //   const monthStr = String(d.getMonth() + 1); // 1..12 без ведущего нуля
  //   const dayStr = String(d.getDate());
  //   const sheetName = `${dayStr} ${monthNamesShort[Number(monthStr) - 1]} см${dto.shiftCode} бр${dto.teamNumber}`;

  //   const worksheet = workbook.addWorksheet(sheetName);

  //   const FONT = { name: 'Verdana', size: 12 };
  //   const center = { vertical: 'middle', horizontal: 'center' } as const;

  //   const ROW_HEIGHT = 17.28; // не меняем — как было
  //   const HEADER_HEIGHT = 28.35; // ~1 см

  //   const HEADER_FILL = {
  //     type: 'pattern',
  //     pattern: 'solid',
  //     fgColor: { argb: 'FFDCE6F1' },
  //   } as const;

  //   const GRAY = { style: 'thin', color: { argb: 'FFBFBFBF' } } as const;
  //   const GRAY_BOX = {
  //     top: GRAY,
  //     bottom: GRAY,
  //     left: GRAY,
  //     right: GRAY,
  //   } as const;

  //   // Строка данных таблицы
  //   const styleDataRow = (r: number): void => {
  //     const row = worksheet.getRow(r);
  //     row.height = ROW_HEIGHT;
  //     row.font = FONT;
  //     row.eachCell((cell) => {
  //       cell.alignment = center;
  //       cell.border = GRAY_BOX;
  //     });
  //   };

  //   // Шапка таблицы
  //   const styleTableHeader = (r: number): void => {
  //     const row = worksheet.getRow(r);
  //     row.height = HEADER_HEIGHT;
  //     row.font = FONT;
  //     row.eachCell((cell) => {
  //       cell.alignment = center;
  //       cell.border = GRAY_BOX;
  //       cell.fill = HEADER_FILL; // заливка шапки
  //     });
  //   };

  //   // === Таблица ===
  //   worksheet.getRow(1).values = [
  //     'Плавка',
  //     'Партия',
  //     '№ рулона',
  //     'Вид работ',
  //     'Личный №',
  //   ];
  //   styleTableHeader(1);

  //   let r = 2;
  //   for (const rowData of rows) {
  //     worksheet.getRow(r).values = [
  //       rowData.heatNumber,
  //       rowData.partyNumber,
  //       rowData.productNumber,
  //       rowData.actionName,
  //       rowData.personalNumber ?? '-',
  //     ];
  //     styleDataRow(r);
  //     r += 1;
  //   }

  //   // Автоширина: по самому длинному содержимому столбца + 1 см запаса
  //   for (let c = 1; c <= 5; c += 1) {
  //     let maxLen = 0;
  //     worksheet.eachRow({ includeEmpty: false }, (row) => {
  //       const len = String(row.getCell(c).value ?? '').length;
  //       if (len > maxLen) {
  //         maxLen = len;
  //       }
  //     });
  //     // ~1,4 единицы ширины на символ Verdana 12; 1 см ≈ 4 единицы
  //     worksheet.getColumn(c).width = maxLen * 1.4 + 4;
  //   }

  //   const excelBuffer = await workbook.xlsx.writeBuffer();

  //   res.setHeader(
  //     'Content-Disposition',
  //     'attachment; filename="products-report.xlsx"',
  //   );
  //   res.setHeader(
  //     'Content-Type',
  //     'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  //   );

  //   res.send(excelBuffer);
  // }
}
