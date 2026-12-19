import {
  EActionCode,
  EProfessionCode,
  EReportTypeCode,
  EScheduleCode,
  EShiftCode,
  EShiftStatus,
} from '../enums/enums';

// --- Для сервера (UTC) ---

// ВАЖНО!!! В проекте сейчас границы только для ЛПЦ-11

// По серверному времени (UTC):
// 14:30–23:59 — смена 1, дата сегодня + 1 день
// 00:00–02:29 — смена 1, дата сегодня
// 02:30–14:29 — смена 2, дата сегодня
export const getActiveShift = (): { date: Date; shiftCode: number } => {
  const now = new Date();
  const minutes = now.getUTCHours() * 60 + now.getUTCMinutes();
  const midnight = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate(),
  );

  if (minutes >= 14 * 60 + 30) {
    return { date: new Date(midnight + 24 * 60 * 60 * 1000), shiftCode: 1 };
  }

  return {
    date: new Date(midnight),
    shiftCode: minutes < 2 * 60 + 30 ? 1 : 2,
  };
};

// --- Для сервера (UTC) ---

// Предыдущая (завершившаяся) смена относительно активной:
// если активна смена 1 — предыдущая это смена 2 за предыдущую дату;
// если активна смена 2 — предыдущая это смена 1 той же даты.
export const getFinishedShift = (): { date: Date; shiftCode: number } => {
  const { date, shiftCode } = getActiveShift();
  const DAY_MS = 24 * 60 * 60 * 1000;

  if (shiftCode === 1) {
    return { date: new Date(date.getTime() - DAY_MS), shiftCode: 2 };
  }

  return { date, shiftCode: 1 };
};

// График 2А: цикл 4 дня — смена 1, отдых, смена 2, отдых
const SHIFT_SCHEDULES: Record<number, Date> = {
  1: new Date('2026-01-02T00:00:00.000Z'),
  2: new Date('2026-01-04T00:00:00.000Z'),
  3: new Date('2026-01-05T00:00:00.000Z'),
  4: new Date('2026-01-07T00:00:00.000Z'),
};

const DAY_MS = 24 * 60 * 60 * 1000;

const utcMidnight = (d: Date): number =>
  Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());

// Какую смену бригада работает на дату: 1, 2 или null (выходной)
export const getTeamShiftOnDate = (
  teamNumber: number,
  date: Date,
): number | null => {
  const start = utcMidnight(SHIFT_SCHEDULES[teamNumber]);
  const dayDiff = Math.floor((utcMidnight(date) - start) / DAY_MS);
  if (dayDiff < 0) return null;

  const phase = dayDiff % 4;
  if (phase === 0) return 1;
  if (phase === 2) return 2;
  return null;
};

export const getShiftStatus = (teamNumber: number): EShiftStatus => {
  const activeShift = getActiveShift();

  if (
    getTeamShiftOnDate(teamNumber, activeShift.date) === activeShift.shiftCode
  ) {
    return EShiftStatus.ACTIVE;
  }

  const finishedShift = getFinishedShift();

  if (
    getTeamShiftOnDate(teamNumber, finishedShift.date) ===
    finishedShift.shiftCode
  ) {
    return EShiftStatus.FINISHED;
  }

  return EShiftStatus.NONE;
};

// Ключ даты: строка 'YYYY-MM-DD' без привязки к таймзоне
export const toDateKey = (d: Date | string): string => {
  return typeof d === 'string' ? d : d.toISOString().slice(0, 10);
};

export const toNumber = (value: unknown): number => {
  // 1. Ловим отсутствие данных сразу
  if (value == null) return 0;

  // 2. Работаем со строками
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (trimmed === '') return 0; // Пустая строка = 0

    const num = Number(trimmed);
    // isFinite ловит NaN, Infinity. Если не число → 0
    return Number.isFinite(num) ? num : 0;
  }

  // 3. Работаем с числами
  if (typeof value === 'number') {
    // Если число бесконечное или NaN → 0
    return Number.isFinite(value) ? value : 0;
  }

  // 4. Всё остальное (boolean, object) → 0
  return 0;
};

export const toString = (value: unknown): string => {
  if (typeof value !== 'string') {
    return '';
  }
  return value.trim();
};

export const toOptionalString = (value: unknown): string | null => {
  if (value == null) return null;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed === '' ? null : trimmed; // пустая строка → null
  }
  return null; // все остальные типы → null (не undefined!)
};

export const toBoolean = (value: unknown): boolean => {
  if (value == null) return false;

  if (typeof value === 'boolean') return value;

  if (typeof value === 'string') {
    const trimmed = value.trim().toLowerCase();
    if (trimmed === 'true') return true;
    if (trimmed === 'false') return false;
  }

  // Все остальные случаи (числа, объекты и т. д.) → false
  return false;
};

export const getShiftFor2A = (
  teamNumber: number,
): {
  dayOfWeek: number;
  date: Date;
  shiftCode: number | null; // null - выходной
  teamNumber: number;
} => {
  // Сегодня в UTC 00:00
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  // Завтра = сегодня + 1 день
  const tomorrow = new Date(today);
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);

  // Расписание стартовых дат и смен для бригад в UTC
  const shiftSchedules = [
    {
      teamNumber: 1,
      date: new Date('2026-01-02T00:00:00.000Z'),
    },
    {
      teamNumber: 2,
      date: new Date('2026-01-04T00:00:00.000Z'),
    },
    {
      teamNumber: 3,
      date: new Date('2026-01-05T00:00:00.000Z'),
    },
    {
      teamNumber: 4,
      date: new Date('2026-01-07T00:00:00.000Z'),
    },
  ];

  // Находим запись для указанной бригады
  const teamSchedule = shiftSchedules.find(
    (item) => item.teamNumber === teamNumber,
  );

  const startDate = new Date(teamSchedule.date);
  startDate.setUTCHours(0, 0, 0, 0); // Нормализуем стартовую дату в UTC

  // Разница в миллисекундах между сегодняшней датой и стартовой датой бригады
  const diffMs = tomorrow.getTime() - startDate.getTime();

  // Разница в днях (округляем вниз)
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  // Количество полных 2‑дневных циклов с момента старта
  const fullCycles = Math.floor(diffDays / 2);

  // Определяем номер смены: чётный цикл — смена 1, нечётный — смена 2
  const shiftNumber = fullCycles % 2 === 0 ? 1 : 2;

  // Рассчитываем дату начала текущей смены в UTC
  const resultDate = new Date(startDate);
  resultDate.setUTCDate(startDate.getUTCDate() + fullCycles * 2);
  resultDate.setUTCHours(0, 0, 0, 0);

  return {
    dayOfWeek: 0, // график 2-А (универсальный, день - 0)
    date: resultDate,
    shiftCode: shiftNumber,
    teamNumber: teamSchedule.teamNumber,
  };
};

export const isRelevantShift = (date: Date, shiftCode: number): boolean => {
  // Вспомогательная функция: гарантированно возвращает дату в формате YYYY-MM-DD в UTC
  const getDateStr = (d: Date | string): string => {
    // pg возвращает колонки типа 'date' уже строкой 'YYYY-MM-DD' — ничего не трогаем
    if (typeof d === 'string') {
      return d.slice(0, 10);
    }
    // Ветки без UTC-сдвига: используем UTC-методы, чтобы не зависеть от таймзоны сервера
    const yyyy = d.getUTCFullYear();
    const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
    const dd = String(d.getUTCDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  // Сегодня в UTC 00:00
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  // Завтра = сегодня + 1 день
  const tomorrow = new Date(today);
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);

  const isFirstShiftTomorrow =
    shiftCode === EShiftCode.NIGHT && getDateStr(date) === getDateStr(tomorrow);

  const isFirstShiftToday =
    shiftCode === EShiftCode.NIGHT && getDateStr(date) === getDateStr(today);

  const isSecondShiftToday =
    shiftCode === EShiftCode.DAY && getDateStr(date) === getDateStr(today);

  return isFirstShiftTomorrow || isFirstShiftToday || isSecondShiftToday;
};

export const hasManager = (professionCode: string): boolean => {
  return [
    EProfessionCode.HEAD,
    EProfessionCode.LEAD_MASTER,
    EProfessionCode.MASTER,
    EProfessionCode.DETAIL_MASTER,
  ].includes(professionCode as EProfessionCode);
};

// Приводим дубль графика «2» к каноническому «2-А»
export const normalizeScheduleCode = (code: EScheduleCode): EScheduleCode =>
  code === EScheduleCode.S_2 ? EScheduleCode.S_2A : code;

// Функция для формата «Фамилия ИИ» (без точек)
export const formatFioShort = (
  lastName: string,
  firstName: string,
  patronymic: string,
): string => {
  const i1 = firstName.trim()[0].toUpperCase();
  const i2 = patronymic.trim()[0].toUpperCase();
  return `${lastName.trim()} ${i1}${i2}`;
};

export const toShortWorkplaceName = (
  fullName: string,
  actionCode: EActionCode,
): string => {
  if (fullName.startsWith('1 очередь')) {
    // Упаковка раскладывает первую очередь: мп — межцеховая передача, тп — товарная площадка.
    // Остальные действия (переупаковка, чехлы, поддоны) считают её одной очередью
    if (actionCode === EActionCode.INSIDE_PACK) return '1 очередь, МП';
    if (actionCode === EActionCode.OUTSIDE_PACK) return '1 очередь, ТП';
    return '1 очередь';
  }

  if (fullName.startsWith('2 очередь')) return '2 очередь';
  if (fullName.startsWith('3 очередь')) return '3 очередь';
  if (fullName.startsWith('Линия упаковки рулонов')) return 'ЛУР';

  return fullName;
};

// Тип рапорта → действия продукции, из которых считается график
export const getActionsByReportType = (
  reportTypeCode: EReportTypeCode,
): EActionCode[] => {
  const ACTIONS_BY_REPORT_TYPE = {
    [EReportTypeCode.PACK]: [EActionCode.INSIDE_PACK, EActionCode.OUTSIDE_PACK],
    [EReportTypeCode.REPACK]: [EActionCode.REPACK],
    [EReportTypeCode.BAG_CASE]: [EActionCode.BAG_CASE],
    [EReportTypeCode.FIX_PALLET]: [EActionCode.FIX_PALLET],
  };

  return ACTIONS_BY_REPORT_TYPE[reportTypeCode];
};

// Тип отчёта → справочник участков для графика.
// Чехлы ставят в ж/д тупиках — участки берём от раскрепления,
// пока у типа чехлов нет собственного справочника в report_areas
export const getAreasTypeByReportType = (
  reportTypeCode: EReportTypeCode,
): EReportTypeCode =>
  reportTypeCode === EReportTypeCode.BAG_CASE
    ? EReportTypeCode.FIX
    : reportTypeCode;
