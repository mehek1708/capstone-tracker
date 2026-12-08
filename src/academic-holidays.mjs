// Reviewed against the traditional undergraduate Spring 2027 calendar, p. 15.
// Explicit dates: do not infer future academic calendars from federal holidays.
export const calendarSource='https://eagle.northwestu.edu/departments/registrar/files/2026/12/2026-2027-Undergraduate-Academic-Catalog.pdf#page=15';
const rows=[
 ['2027-01-18','Martin Luther King Jr. Day','A day to reflect on service, kindness and the difference an educator can make.'],
 ['2027-02-15','Presidents’ Day','A little pause to reflect on leadership, learning and the communities we help shape.'],
 ...['08','09','10','11','12'].map(day=>[`2027-03-${day}`,'Spring break','A little rest. A fresh perspective. Make room for something that helps you recharge.']),
 ['2027-03-25','Reading day','A quieter day to reflect, prepare and give your next chapter a little room to grow.'],
 ['2027-03-26','Good Friday','Wishing you a peaceful day of reflection, compassion and hope.'],
];
export const academicHolidays=rows.map(([date,title,message])=>({date,title,message}));
export const reminderDefaults={reminder_time:'20:05',expected_days:[1,2,3,4,5]};
export function holidaysForSemester(starts,ends){return academicHolidays.filter(h=>h.date>=starts&&h.date<=ends);}
export function holidayOn(date){return academicHolidays.find(h=>h.date===date)||null;}
export function holidayStorageKey(userId,date){return `capstone-holiday-v1:${userId}:${date}`;}
