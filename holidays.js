// Polish National Holidays
const polishHolidays = {
    // Fixed holidays
    '01-01': 'Nowy Rok',
    '01-06': 'Święto Trzech Króli',
    '05-01': 'Święto Pracy',
    '05-03': 'Święto Konstytucji 3 Maja',
    '08-15': 'Wniebowzięcie Najświętszej Maryi Panny',
    '11-01': 'Wszystkich Świętych',
    '11-11': 'Narodowe Święto Niepodległości',
    '12-25': 'Boże Narodzenie (pierwszy dzień)',
    '12-26': 'Boże Narodzenie (drugi dzień)'
};

// Function to calculate Easter Sunday (Computus algorithm)
const calculateEaster = (year) => {
    const a = year % 19;
    const b = Math.floor(year / 100);
    const c = year % 100;
    const d = Math.floor(b / 4);
    const e = b % 4;
    const f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4);
    const k = c % 4;
    const l = (32 + 2 * e + 2 * i - h - k) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    const month = Math.floor((h + l - 7 * m + 114) / 31);
    const day = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(year, month - 1, day);
};

// Function to get movable holidays for a given year
const getMovableHolidays = (year) => {
    const easter = calculateEaster(year);
    const holidays = {};

    // Easter Sunday
    const easterMonth = String(easter.getMonth() + 1).padStart(2, '0');
    const easterDay = String(easter.getDate()).padStart(2, '0');
    holidays[`${easterMonth}-${easterDay}`] = 'Wielkanoc';

    // Easter Monday (1 day after Easter)
    const easterMonday = new Date(easter);
    easterMonday.setDate(easterMonday.getDate() + 1);
    const emMonth = String(easterMonday.getMonth() + 1).padStart(2, '0');
    const emDay = String(easterMonday.getDate()).padStart(2, '0');
    holidays[`${emMonth}-${emDay}`] = 'Poniedziałek Wielkanocny';

    // Corpus Christi (60 days after Easter)
    const corpusChristi = new Date(easter);
    corpusChristi.setDate(corpusChristi.getDate() + 60);
    const ccMonth = String(corpusChristi.getMonth() + 1).padStart(2, '0');
    const ccDay = String(corpusChristi.getDate()).padStart(2, '0');
    holidays[`${ccMonth}-${ccDay}`] = 'Boże Ciało';

    return holidays;
};

// Function to check if a date is a Polish holiday
const isPolishHoliday = (date) => {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const key = `${month}-${day}`;
    const year = date.getFullYear();

    // Check fixed holidays
    if (polishHolidays[key]) {
        return polishHolidays[key];
    }

    // Check movable holidays
    const movableHolidays = getMovableHolidays(year);
    if (movableHolidays[key]) {
        return movableHolidays[key];
    }

    return null;
};
