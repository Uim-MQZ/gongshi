export interface ReplaceHistory {
  id: string;
  search: string;
  replace: string;
  timestamp: number;
}

const STORAGE_KEY = 'latex-editor-replace-history';
const MAX_HISTORY = 10;

/**
 * 生成唯一ID
 */
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * 获取替换历史
 */
export function getReplaceHistory(): ReplaceHistory[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (e) {
    console.error('Failed to load replace history:', e);
  }
  return [];
}

/**
 * 保存替换历史
 */
export function saveReplaceHistory(history: ReplaceHistory[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  } catch (e) {
    console.error('Failed to save replace history:', e);
  }
}

/**
 * 添加新的替换记录
 */
export function addReplaceRecord(search: string, replace: string): ReplaceHistory[] {
  if (!search.trim()) {
    return getReplaceHistory();
  }

  let history = getReplaceHistory();

  // 移除相同的旧记录
  history = history.filter(
    (item) => !(item.search === search && item.replace === replace)
  );

  // 添加新记录到开头
  const newRecord: ReplaceHistory = {
    id: generateId(),
    search,
    replace,
    timestamp: Date.now(),
  };

  history.unshift(newRecord);

  // 保持最多10条记录
  if (history.length > MAX_HISTORY) {
    history = history.slice(0, MAX_HISTORY);
  }

  saveReplaceHistory(history);
  return history;
}

/**
 * 删除替换记录
 */
export function deleteReplaceRecord(id: string): ReplaceHistory[] {
  let history = getReplaceHistory();
  history = history.filter((item) => item.id !== id);
  saveReplaceHistory(history);
  return history;
}

/**
 * 清空替换历史
 */
export function clearReplaceHistory(): ReplaceHistory[] {
  saveReplaceHistory([]);
  return [];
}

/**
 * 执行查找替换
 */
export function performReplace(
  code: string,
  search: string,
  replace: string,
  replaceAll: boolean = true
): { newCode: string; count: number } {
  if (!search) {
    return { newCode: code, count: 0 };
  }

  try {
    const regex = new RegExp(escapeRegExp(search), replaceAll ? 'g' : '');
    const matches = code.match(regex);
    const count = matches ? matches.length : 0;
    const newCode = code.replace(regex, replace);

    return { newCode, count };
  } catch (e) {
    console.error('Replace error:', e);
    return { newCode: code, count: 0 };
  }
}

/**
 * 转义正则表达式特殊字符
 */
function escapeRegExp(string: string): string {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * 查找所有匹配位置
 */
export function findMatches(code: string, search: string): number[] {
  if (!search) {
    return [];
  }

  const positions: number[] = [];
  try {
    const regex = new RegExp(escapeRegExp(search), 'g');
    let match;
    while ((match = regex.exec(code)) !== null) {
      positions.push(match.index);
    }
  } catch (e) {
    console.error('Find error:', e);
  }

  return positions;
}