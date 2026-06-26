export interface FormatOptions {
  indentSize: number;
  breakOnEnvironment: boolean;
  breakOnBraces: boolean;
  alignEquals: boolean;
}

const DEFAULT_OPTIONS: FormatOptions = {
  indentSize: 2,
  breakOnEnvironment: true,
  breakOnBraces: true,
  alignEquals: true,
};

/**
 * 格式化LaTeX代码
 */
export function formatLatex(code: string, options: Partial<FormatOptions> = {}): string {
  const opts = { ...DEFAULT_OPTIONS, ...options };

  // 预处理：移除多余空白
  let formatted = code.trim();

  // 标准化换行符
  formatted = formatted.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

  // 移除多余空行
  formatted = formatted.replace(/\n{3,}/g, '\n\n');

  // 处理环境
  if (opts.breakOnEnvironment) {
    formatted = formatEnvironments(formatted, opts.indentSize);
  }

  // 处理大括号分组
  if (opts.breakOnBraces) {
    formatted = formatBraces(formatted, opts.indentSize);
  }

  // 处理等号对齐
  if (opts.alignEquals) {
    formatted = formatEquals(formatted);
  }

  // 处理矩阵
  formatted = formatMatrix(formatted, opts.indentSize);

  // 清理多余空格
  formatted = formatted.replace(/[ \t]+$/gm, ''); // 行尾空格
  formatted = formatted.replace(/\\left\s+/g, '\\left'); // \left后的空格
  formatted = formatted.replace(/\\right\s+/g, '\\right'); // \right后的空格

  // 确保结尾只有一个换行
  formatted = formatted.trim() + '\n';

  return formatted;
}

/**
 * 格式化环境（\begin{...} ... \end{...}）
 */
function formatEnvironments(code: string, indentSize: number): string {
  const lines = code.split('\n');
  const result: string[] = [];
  let indentLevel = 0;
  const indentStr = ' '.repeat(indentSize);

  for (const line of lines) {
    const trimmedLine = line.trim();

    // 检测 \end
    if (trimmedLine.includes('\\end{')) {
      indentLevel = Math.max(0, indentLevel - 1);
    }

    // 添加缩进
    if (trimmedLine) {
      result.push(indentStr.repeat(indentLevel) + trimmedLine);
    } else {
      result.push('');
    }

    // 检测 \begin（在添加缩进后增加层级）
    if (trimmedLine.includes('\\begin{')) {
      indentLevel++;
    }
  }

  return result.join('\n');
}

/**
 * 格式化大括号分组
 */
function formatBraces(code: string, indentSize: number): string {
  const lines = code.split('\n');
  const result: string[] = [];
  const indentStr = ' '.repeat(indentSize);

  for (const line of lines) {
    let formattedLine = line;
    let indentLevel = 0;

    // 计算当前行的缩进级别
    const leadingSpaces = line.match(/^(\s*)/);
    if (leadingSpaces) {
      indentLevel = Math.floor(leadingSpaces[1].length / indentSize);
    }

    // 处理行内的 { }
    // 这里我们保持简单，只在特定情况下换行
    const openBraces = (line.match(/{/g) || []).length;
    const closeBraces = (line.match(/}/g) || []).length;

    if (openBraces > 0 && closeBraces === 0 && line.length > 60) {
      // 只有开括号，可能需要拆分
      formattedLine = line.replace(/{\s*/g, '{\n' + indentStr.repeat(indentLevel + 1));
    } else if (closeBraces > 0 && openBraces === 0 && line.length > 60) {
      formattedLine = line.replace(/\s*}/g, '\n' + indentStr.repeat(indentLevel) + '}');
    }

    result.push(formattedLine);
  }

  return result.join('\n');
}

/**
 * 格式化等号对齐
 */
function formatEquals(code: string): string {
  const lines = code.split('\n');
  const result: string[] = [];

  // 检查是否在 align 环境中
  let inAlignEnv = false;

  for (const line of lines) {
    if (line.includes('\\begin{align')) {
      inAlignEnv = true;
    }
    if (line.includes('\\end{align')) {
      inAlignEnv = false;
    }

    // 在 align 环境中对齐等号
    if (inAlignEnv && line.includes('=') && !line.includes('\\begin') && !line.includes('\\end')) {
      // 简单处理：确保等号前后有空格
      let formatted = line.replace(/\s*=\s*/g, ' = ');
      // 移除多余空格
      formatted = formatted.replace(/\s+/g, ' ');
      result.push(formatted);
    } else {
      result.push(line);
    }
  }

  return result.join('\n');
}

/**
 * 格式化矩阵
 */
function formatMatrix(code: string, indentSize: number): string {
  const indentStr = ' '.repeat(indentSize);

  // 处理矩阵环境
  const matrixTypes = ['matrix', 'pmatrix', 'bmatrix', 'vmatrix', 'Vmatrix', 'cases'];

  let formatted = code;

  for (const type of matrixTypes) {
    const beginPattern = new RegExp(`\\\\begin\\{${type}\\}`, 'g');
    const endPattern = new RegExp(`\\\\end\\{${type}\\}`, 'g');

    // 在矩阵的 & 前后添加适当空格
    formatted = formatted.replace(/&\s*/g, ' & ');
    formatted = formatted.replace(/\s*&/g, ' & ');

    // 在 \\ 前后换行
    formatted = formatted.replace(/\\\\\s*/g, '\\\\\n' + indentStr);
  }

  return formatted;
}

/**
 * 压缩代码（移除所有不必要的空白）
 */
export function compressLatex(code: string): string {
  return code
    .replace(/\s+/g, ' ')
    .replace(/\s*([{}[\]()\\])\s*/g, '$1')
    .replace(/\\left\s+/g, '\\left')
    .replace(/\\right\s+/g, '\\right')
    .trim();
}