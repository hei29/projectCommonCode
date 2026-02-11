/**
 * 日期工具函数集合
 */
const DateUtils = {
  /**
   * 根据传入时间/时间戳获取YYYY-MM-DD HH:mm:ss格式时间
   * @param {Date|string|number} time - 可选，日期对象、时间字符串或时间戳
   * @param {string} format - 可选，自定义格式，默认 'YYYY-MM-DD HH:mm:ss'
   * @returns {string} 格式化后的时间字符串
   */
  formatDateTime: function(time = new Date(), format = 'YYYY-MM-DD HH:mm:ss') {
    let date;

    // 处理不同类型的输入
    if (time instanceof Date) {
      date = time;
    } else if (typeof time === 'number') {
      date = new Date(time);
    } else if (typeof time === 'string') {
      // 尝试解析字符串
      date = new Date(time);
      if (isNaN(date.getTime())) {
        console.warn('无法解析日期字符串，使用当前时间');
        date = new Date();
      }
    } else {
      date = new Date();
    }

    // 确保date是有效的Date对象
    if (!(date instanceof Date) || isNaN(date.getTime())) {
      console.warn('日期参数无效，使用当前时间');
      date = new Date();
    }

    const padStart = (num) => String(num).padStart(2, '0');

    const year = date.getFullYear();
    const month = padStart(date.getMonth() + 1);
    const day = padStart(date.getDate());
    const hours = padStart(date.getHours());
    const minutes = padStart(date.getMinutes());
    const seconds = padStart(date.getSeconds());
    const milliseconds = padStart(date.getMilliseconds());

    // 替换格式字符串中的占位符
    return format
      .replace('YYYY', year)
      .replace('MM', month)
      .replace('DD', day)
      .replace('HH', hours)
      .replace('mm', minutes)
      .replace('ss', seconds)
      .replace('SSS', milliseconds);
  },

  /**
   * 根据传入时间获取时间戳（毫秒）
   * @param {Date|string} time - 可选，日期对象或时间字符串
   * @returns {number} 时间戳（毫秒）
   */
  getTimestamp: function(time?: Date | string | number) {
    if (!time) {
      return Date.now();
    }

    if (time instanceof Date) {
      return time.getTime();
    }

    if (typeof time === 'string') {
      const timestamp = Date.parse(time);
      if (!isNaN(timestamp)) {
        return timestamp;
      }
    }

    if (typeof time === 'number') {
      // 如果已经是时间戳，直接返回
      return time;
    }

    console.warn('无法解析日期参数，返回当前时间戳');
    return Date.now();
  },

  /**
   * 获取年份
   * @param {Date|string|number} time - 可选，日期对象、时间字符串或时间戳
   * @returns {number} 年份
   */
  getYear: function(time) {
    const date = this._parseDate(time);
    return date.getFullYear();
  },

  /**
   * 获取月份（1-12）
   * @param {Date|string|number} time - 可选，日期对象、时间字符串或时间戳
   * @returns {number} 月份（1-12）
   */
  getMonth: function(time) {
    const date = this._parseDate(time);
    return date.getMonth() + 1;
  },

  /**
   * 获取日期（1-31）
   * @param {Date|string|number} time - 可选，日期对象、时间字符串或时间戳
   * @returns {number} 日期（1-31）
   */
  getDate: function(time) {
    const date = this._parseDate(time);
    return date.getDate();
  },

  /**
   * 获取星期几（0-6，0表示星期日）
   * @param {Date|string|number} time - 可选，日期对象、时间字符串或时间戳
   * @returns {number} 星期几（0-6）
   */
  getDay: function(time) {
    const date = this._parseDate(time);
    return date.getDay();
  },

  /**
   * 获取中文星期几
   * @param {Date|string|number} time - 可选，日期对象、时间字符串或时间戳
   * @returns {string} 中文星期几
   */
  getChineseDay: function(time) {
    const day = this.getDay(time);
    const days = ['日', '一', '二', '三', '四', '五', '六'];
    return `星期${days[day]}`;
  },

  /**
   * 获取小时（0-23）
   * @param {Date|string|number} time - 可选，日期对象、时间字符串或时间戳
   * @returns {number} 小时（0-23）
   */
  getHours: function(time) {
    const date = this._parseDate(time);
    return date.getHours();
  },

  /**
   * 获取分钟（0-59）
   * @param {Date|string|number} time - 可选，日期对象、时间字符串或时间戳
   * @returns {number} 分钟（0-59）
   */
  getMinutes: function(time) {
    const date = this._parseDate(time);
    return date.getMinutes();
  },

  /**
   * 获取秒数（0-59）
   * @param {Date|string|number} time - 可选，日期对象、时间字符串或时间戳
   * @returns {number} 秒数（0-59）
   */
  getSeconds: function(time) {
    const date = this._parseDate(time);
    return date.getSeconds();
  },

  /**
   * 获取毫秒数（0-999）
   * @param {Date|string|number} time - 可选，日期对象、时间字符串或时间戳
   * @returns {number} 毫秒数（0-999）
   */
  getMilliseconds: function(time) {
    const date = this._parseDate(time);
    return date.getMilliseconds();
  },

  /**
   * 获取当月第一天
   * @param {Date|string|number} time - 可选，日期对象、时间字符串或时间戳
   * @returns {Date} 当月第一天的日期对象
   */
  getFirstDayOfMonth: function(time) {
    const date = this._parseDate(time);
    return new Date(date.getFullYear(), date.getMonth(), 1);
  },

  /**
   * 获取当月最后一天
   * @param {Date|string|number} time - 可选，日期对象、时间字符串或时间戳
   * @returns {Date} 当月最后一天的日期对象
   */
  getLastDayOfMonth: function(time) {
    const date = this._parseDate(time);
    return new Date(date.getFullYear(), date.getMonth() + 1, 0);
  },

  /**
   * 获取上个月的同一天
   * @param {Date|string|number} time - 可选，日期对象、时间字符串或时间戳
   * @returns {Date} 上个月同一天的日期对象
   */
  getSameDayLastMonth: function(time) {
    const date = this._parseDate(time);
    return new Date(date.getFullYear(), date.getMonth() - 1, date.getDate());
  },

  /**
   * 获取下个月的同一天
   * @param {Date|string|number} time - 可选，日期对象、时间字符串或时间戳
   * @returns {Date} 下个月同一天的日期对象
   */
  getSameDayNextMonth: function(time) {
    const date = this._parseDate(time);
    return new Date(date.getFullYear(), date.getMonth() + 1, date.getDate());
  },

  /**
   * 获取几天前的日期
   * @param {number} days - 天数
   * @param {Date|string|number} time - 可选，基准日期
   * @returns {Date} 几天前的日期对象
   */
  getDaysAgo: function(days, time) {
    const date = this._parseDate(time);
    const result = new Date(date);
    result.setDate(result.getDate() - days);
    return result;
  },

  /**
   * 获取几天后的日期
   * @param {number} days - 天数
   * @param {Date|string|number} time - 可选，基准日期
   * @returns {Date} 几天后的日期对象
   */
  getDaysAfter: function(days, time) {
    const date = this._parseDate(time);
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
  },

  /**
   * 判断是否为闰年
   * @param {number} year - 年份
   * @returns {boolean} 是否为闰年
   */
  isLeapYear: function(year) {
    if (!year && year !== 0) {
      year = this.getYear();
    }
    return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
  },

  /**
   * 获取两个日期之间的天数差
   * @param {Date|string|number} date1 - 第一个日期
   * @param {Date|string|number} date2 - 第二个日期
   * @returns {number} 天数差（绝对值）
   */
  getDaysBetween: function(date1, date2) {
    const d1 = this._parseDate(date1);
    const d2 = this._parseDate(date2);
    const diff = Math.abs(d1.getTime() - d2.getTime());
    return Math.floor(diff / (1000 * 60 * 60 * 24));
  },

  /**
   * 判断两个日期是否在同一天
   * @param {Date|string|number} date1 - 第一个日期
   * @param {Date|string|number} date2 - 第二个日期
   * @returns {boolean} 是否在同一天
   */
  isSameDay: function(date1, date2) {
    const d1 = this._parseDate(date1);
    const d2 = this._parseDate(date2);
    return d1.getFullYear() === d2.getFullYear() &&
      d1.getMonth() === d2.getMonth() &&
      d1.getDate() === d2.getDate();
  },

  /**
   * 获取当前时间的简洁格式（今天/昨天/具体日期）
   * @param {Date|string|number} time - 日期
   * @returns {string} 简洁格式
   */
  getSimpleDate: function(time) {
    const date = this._parseDate(time);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const targetDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());

    const diffDays = Math.floor((targetDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return `今天 ${this.formatDateTime(date, 'HH:mm')}`;
    } else if (diffDays === -1) {
      return `昨天 ${this.formatDateTime(date, 'HH:mm')}`;
    } else if (diffDays === 1) {
      return `明天 ${this.formatDateTime(date, 'HH:mm')}`;
    } else if (diffDays > -7 && diffDays < 0) {
      const days = ['日', '一', '二', '三', '四', '五', '六'];
      return `上周${days[date.getDay()]} ${this.formatDateTime(date, 'HH:mm')}`;
    } else if (diffDays > 0 && diffDays < 7) {
      const days = ['日', '一', '二', '三', '四', '五', '六'];
      return `下${days[date.getDay()]} ${this.formatDateTime(date, 'HH:mm')}`;
    } else {
      return this.formatDateTime(date, 'YYYY-MM-DD HH:mm');
    }
  },

  /**
   * 内部方法：解析日期
   * @param {Date|string|number} time - 日期对象、时间字符串或时间戳
   * @returns {Date} 解析后的日期对象
   * @private
   */
  _parseDate: function(time) {
    if (!time) {
      return new Date();
    }

    if (time instanceof Date) {
      return time;
    }

    if (typeof time === 'string') {
      const date = new Date(time);
      if (!isNaN(date.getTime())) {
        return date;
      }
    }

    if (typeof time === 'number') {
      // 处理时间戳（判断是秒还是毫秒）
      const timestamp = time < 10000000000 ? time * 1000 : time;
      return new Date(timestamp);
    }

    console.warn('无法解析日期参数，返回当前日期');
    return new Date();
  }
};

// 使用示例
console.log('当前时间格式化为YYYY-MM-DD HH:mm:ss:', DateUtils.formatDateTime());
console.log('指定时间格式化:', DateUtils.formatDateTime('2023-10-01 12:30:45'));
console.log('时间戳格式化:', DateUtils.formatDateTime(1696127445000));

console.log('当前时间戳:', DateUtils.getTimestamp());
console.log('指定时间的时间戳:', DateUtils.getTimestamp('2023-10-01 12:30:45'));

console.log('当前年份:', DateUtils.getYear());
console.log('当前月份:', DateUtils.getMonth());
console.log('当前日期:', DateUtils.getDate());
console.log('当前星期几(数字):', DateUtils.getDay());
console.log('当前星期几(中文):', DateUtils.getChineseDay());

console.log('当月第一天:', DateUtils.formatDateTime(DateUtils.getFirstDayOfMonth()));
console.log('当月最后一天:', DateUtils.formatDateTime(DateUtils.getLastDayOfMonth()));

console.log('3天前的日期:', DateUtils.formatDateTime(DateUtils.getDaysAgo(3)));
console.log('5天后的日期:', DateUtils.formatDateTime(DateUtils.getDaysAfter(5)));

console.log('2024年是闰年吗:', DateUtils.isLeapYear(2024));

console.log('简洁格式-今天:', DateUtils.getSimpleDate(new Date()));
console.log('简洁格式-昨天:', DateUtils.getSimpleDate(DateUtils.getDaysAgo(1)));