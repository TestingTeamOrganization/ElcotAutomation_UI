export class DatePicker {
  /**
   * @param days number of days to add (negative = past)
   * @param fromDate start date, default today
   */
  static addDays(days: number, fromDate: Date = new Date()): Date {
    const date = new Date(fromDate);
    date.setDate(date.getDate() + days);
    return date;
  }

  /**
   * @param date date to format
   * @param pattern supports yyyy, MM, dd (e.g. "yyyy-MM-dd", "dd-MM-yyyy")
   */
  static format(date: Date, pattern: string = "yyyy-MM-dd"): string {
    const dd = String(date.getDate()).padStart(2, "0");
    const MM = String(date.getMonth() + 1).padStart(2, "0");
    const yyyy = String(date.getFullYear());
    return pattern.replace("yyyy", yyyy).replace("MM", MM).replace("dd", dd);
  }

  /**
   * @param offsetDays 0 = today, -1 = yesterday, 1 = tomorrow
   * @param pattern output format
   */
  static getDate(offsetDays: number = 0, pattern: string = "yyyy-MM-dd"): string {
    return DatePicker.format(DatePicker.addDays(offsetDays), pattern);
  }
}