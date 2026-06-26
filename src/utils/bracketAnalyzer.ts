// 括号类型定义
export type BracketKind = 'paren' | 'brace' | 'bracket' | 'bar' | 'dblbar' | 'dot' | 'other';

// 每个括号可用的字符
export const BRACKET_CHARS: Record<BracketKind, string> = {
  paren: '(',
  brace: '{',
  bracket: '[',
  bar: '|',
  dblbar: '|',  // 双竖线 \| 同样用 | 表示，但 length 不同
  dot: '.',
  other: '?',
};

// 括号显示名称和符号
export const BRACKET_DISPLAY: Record<BracketKind, { symbol: string; leftDisplay: string; rightDisplay: string; color: string; label: string }> = {
  paren: { symbol: '()', leftDisplay: '\\left(', rightDisplay: '\\right)', color: 'tokyo-cyan', label: '圆括号' },
  brace: { symbol: '{}', leftDisplay: '\\left\\{', rightDisplay: '\\right\\}', color: 'tokyo-purple', label: '花括号' },
  bracket: { symbol: '[]', leftDisplay: '\\left[', rightDisplay: '\\right]', color: 'tokyo-green', label: '方括号' },
  bar: { symbol: '|', leftDisplay: '\\left|', rightDisplay: '\\right|', color: 'tokyo-orange', label: '单竖线' },
  dblbar: { symbol: '||', leftDisplay: '\\left\\|', rightDisplay: '\\right\\|', color: 'tokyo-red', label: '双竖线' },
  dot: { symbol: '..', leftDisplay: '\\left.', rightDisplay: '\\right.', color: 'tokyo-yellow', label: '点括号' },
  other: { symbol: '??', leftDisplay: '\\left?', rightDisplay: '\\right?', color: 'tokyo-gray', label: '未知' },
};

// 完整括号信息：用于高亮显示
export interface BracketInfo {
  type: 'left' | 'right';
  position: number;          // \left 或 \right 的起始位置
  length: number;            // 完整长度（\leftX 约 6 个字符）
  matched: boolean;
  pairId: number | null;
  bracket: string;           // 括号字符本身
  kind: BracketKind;
  id: string;                // 唯一标识（如 "left-0", "right-1"）
}

// 按类型分类的计数
export interface BracketCountByKind {
  paren: { left: number; right: number };
  brace: { left: number; right: number };
  bracket: { left: number; right: number };
  bar: { left: number; right: number };
  dblbar: { left: number; right: number };
  dot: { left: number; right: number };
}

export interface BracketAnalysis {
  // 总计
  leftCount: number;
  rightCount: number;
  // 分类计数
  countsByKind: BracketCountByKind;
  // 所有括号（包含匹配的和未匹配的）
  allBrackets: BracketInfo[];
  // 不匹配的括号
  unmatchedBrackets: BracketInfo[];
  // 按类型的错误
  errorsByKind: { kind: BracketKind; leftDiff: number; rightDiff: number }[];
  hasError: boolean;
  errorPositions: number[];
}

/**
 * 根据括号字符判断类型
 */
function getBracketKind(bracket: string): BracketKind {
  switch (bracket) {
    case '(':
    case ')':
      return 'paren';
    case '{':
    case '}':
      return 'brace';
    case '[':
    case ']':
      return 'bracket';
    case '|':
      return 'bar';
    case '.':
      return 'dot';
    default:
      return 'other';
  }
}

/**
 * 创建空的分类计数对象
 */
function createEmptyCounts(): BracketCountByKind {
  return {
    paren: { left: 0, right: 0 },
    brace: { left: 0, right: 0 },
    bracket: { left: 0, right: 0 },
    bar: { left: 0, right: 0 },
    dblbar: { left: 0, right: 0 },
    dot: { left: 0, right: 0 },
  };
}

/**
 * 分析LaTeX代码中的\left和\right括号匹配情况
 * 按括号类型分别统计和匹配
 */
export function analyzeBrackets(code: string): BracketAnalysis {
  const leftBrackets: BracketInfo[] = [];
  const rightBrackets: BracketInfo[] = [];
  const countsByKind = createEmptyCounts();

  // 匹配所有 \left 或 \right
  const pattern = /\\left|\\right/g;
  let match;

  while ((match = pattern.exec(code)) !== null) {
    const isLeft = match[0] === '\\left';
    const basePosition = match.index;
    const baseLength = match[0].length;

    let posAfterKeyword = basePosition + baseLength;
    
    // 跳过关键字后的空白
    while (posAfterKeyword < code.length && /\s/.test(code[posAfterKeyword])) {
      posAfterKeyword++;
    }

    if (posAfterKeyword >= code.length) {
      continue;
    }

    const charAfterKeyword = code[posAfterKeyword];
    let bracketChar: string;
    let kind: BracketKind;
    let bracketLength: number;

    if (charAfterKeyword === '\\') {
      // 转义字符：\{ 或 \|
      if (posAfterKeyword + 1 >= code.length) {
        continue;
      }
      const nextChar = code[posAfterKeyword + 1];
      
      if (nextChar === '{') {
        bracketChar = '{';
        kind = 'brace';
        bracketLength = 2;
      } else if (nextChar === '|') {
        bracketChar = '|';
        kind = 'dblbar';
        bracketLength = 2;
      } else if (nextChar === '}') {
        bracketChar = '}';
        kind = 'brace';
        bracketLength = 2;
      } else {
        continue;
      }
    } else {
      // 单字符括号
      bracketChar = charAfterKeyword;
      kind = getBracketKind(charAfterKeyword);
      bracketLength = 1;
    }

    const totalLength = posAfterKeyword - basePosition + bracketLength;

    const bracketInfo: BracketInfo = {
      type: isLeft ? 'left' : 'right',
      position: basePosition,
      length: totalLength,
      matched: false,
      pairId: null,
      bracket: bracketChar,
      kind,
      id: `${isLeft ? 'left' : 'right'}-${isLeft ? leftBrackets.length : rightBrackets.length}`,
    };

    if (isLeft) {
      leftBrackets.push(bracketInfo);
      if (kind !== 'other') {
        countsByKind[kind].left++;
      }
    } else {
      rightBrackets.push(bracketInfo);
      if (kind !== 'other') {
        countsByKind[kind].right++;
      }
    }
  }

  const leftCount = leftBrackets.length;
  const rightCount = rightBrackets.length;

  // 使用栈进行类型感知的匹配
  // 对每种括号类型单独维护一个栈
  const stacks: Record<BracketKind, BracketInfo[]> = {
    paren: [],
    brace: [],
    bracket: [],
    bar: [],
    dblbar: [],
    dot: [],
    other: [],
  };

  // 先将所有左括号按类型放入各自的栈
  for (const leftBracket of leftBrackets) {
    stacks[leftBracket.kind].push(leftBracket);
  }

  // 遍历所有右括号，从对应类型的栈中匹配
  for (const rightBracket of rightBrackets) {
    const sameKindStack = stacks[rightBracket.kind];
    if (sameKindStack.length > 0) {
      const matchedLeftBracket = sameKindStack.pop();
      if (matchedLeftBracket) {
        matchedLeftBracket.matched = true;
        matchedLeftBracket.pairId = rightBracket.id;
        rightBracket.matched = true;
        rightBracket.pairId = matchedLeftBracket.id;
      }
    }
    // 未匹配的会保持 matched=false
  }

  // 合并所有括号
  const allBrackets = [...leftBrackets, ...rightBrackets];
  allBrackets.sort((a, b) => a.position - b.position);

  // 构建未匹配括号列表
  const unmatchedBrackets: BracketInfo[] = [];
  const errorPositions: number[] = [];

  for (const bracket of allBrackets) {
    if (!bracket.matched) {
      unmatchedBrackets.push(bracket);
      errorPositions.push(bracket.position);
    }
  }

  // 计算每种类型的不匹配差异
  const errorsByKind: { kind: BracketKind; leftDiff: number; rightDiff: number }[] = [];
  for (const kind of Object.keys(countsByKind) as BracketKind[]) {
    const { left, right } = countsByKind[kind];
    if (left !== right) {
      errorsByKind.push({
        kind,
        leftDiff: left - right,
        rightDiff: right - left,
      });
    }
  }

  // 总体是否有错误
  const hasError = leftCount !== rightCount || unmatchedBrackets.length > 0;

  return {
    leftCount,
    rightCount,
    countsByKind,
    allBrackets,
    unmatchedBrackets,
    errorsByKind,
    hasError,
    errorPositions,
  };
}

/**
 * 获取括号错误的详细描述（按类型说明）
 */
export function getBracketErrorDescription(analysis: BracketAnalysis): string {
  if (!analysis.hasError) {
    return '';
  }

  const { errorsByKind, unmatchedBrackets } = analysis;

  if (errorsByKind.length === 0 && unmatchedBrackets.length > 0) {
    return `括号位置不匹配，请检查括号嵌套`;
  }

  const descriptions: string[] = [];
  for (const error of errorsByKind) {
    const display = BRACKET_DISPLAY[error.kind];
    if (error.leftDiff > 0) {
      if (error.leftDiff === 1) {
        const unmatched = unmatchedBrackets.find(b => b.type === 'left' && b.kind === error.kind);
        if (unmatched) {
          descriptions.push(`${display.symbol} 多了一个 ${display.leftDisplay}`);
        } else {
          descriptions.push(`${display.symbol} 多了一个 ${display.leftDisplay}`);
        }
      } else {
        descriptions.push(`${display.symbol} 多了 ${error.leftDiff} 个 ${display.leftDisplay}`);
      }
    } else if (error.rightDiff > 0) {
      if (error.rightDiff === 1) {
        descriptions.push(`${display.symbol} 多了一个 ${display.rightDisplay}`);
      } else {
        descriptions.push(`${display.symbol} 多了 ${error.rightDiff} 个 ${display.rightDisplay}`);
      }
    }
  }

  return descriptions.join('；');
}

/**
 * 获取按类型格式化的统计信息（用于显示）
 */
export function getFormattedCounts(countsByKind: BracketCountByKind): { kind: BracketKind; left: number; right: number; diff: number }[] {
  const result: { kind: BracketKind; left: number; right: number; diff: number }[] = [];
  for (const kind of Object.keys(countsByKind) as BracketKind[]) {
    const { left, right } = countsByKind[kind];
    if (left > 0 || right > 0) {
      result.push({ kind, left, right, diff: left - right });
    }
  }
  return result;
}

/**
 * 获取括号字符在代码中的字符串表示
 */
function getBracketString(kind: BracketKind, type: 'left' | 'right'): string {
  if (kind === 'brace') {
    return type === 'left' ? '\\{' : '\\}';
  }
  if (kind === 'dblbar') {
    return '\\|';  // 双竖线 \| 占 2 个字符
  }
  return BRACKET_CHARS[kind];
}

/**
 * 修改指定位置的括号字符
 * 例如：将 \left( 改为 \left[
 *       将 \left\{ 改为 \left[
 *       将 \left\| 改为 \left[
 */
export function changeBracketAt(
  code: string,
  bracket: BracketInfo,
  newKind: BracketKind
): string {
  // 新括号字符的字符串表示
  const newChar = getBracketString(newKind, bracket.type);

  // 当前括号占用的字符数（花括号和双竖线占 2 个字符，其他是 1 个字符）
  const oldLength = (bracket.kind === 'brace' || bracket.kind === 'dblbar') ? 2 : 1;

  // 括号字符位于 \left 或 \right 的最后一个位置
  const bracketPos = bracket.position + bracket.length - oldLength;

  return (
    code.substring(0, bracketPos) +
    newChar +
    code.substring(bracketPos + oldLength)
  );
}

/**
 * 交换一对括号的类型（同时修改左右括号）
 */
export function changeBracketPair(
  code: string,
  analysis: BracketAnalysis,
  bracketId: string,
  newKind: BracketKind
): string {
  // 找到指定括号及其配对
  const bracket = analysis.allBrackets.find(b => b.id === bracketId);
  if (!bracket) return code;

  let newCode = code;

  // 先修改这个括号
  newCode = changeBracketAt(newCode, bracket, newKind);

  // 如果有配对，同时修改配对括号
  if (bracket.pairId) {
    const pairBracket = analysis.allBrackets.find(b => b.id === bracket.pairId);
    if (pairBracket) {
      // 由于花括号占 2 个字符 vs 其他 1 个字符，修改后位置可能改变
      // 但因为只改变了花括号 -> 其他 或 其他 -> 花括号，位置会变化
      // 这里我们采用简化策略：直接对修改后的代码重新分析
      const tempAnalysis = analyzeBrackets(newCode);
      const newPairBracket = tempAnalysis.allBrackets.find(b => b.id === pairBracket.id);
      if (newPairBracket) {
        newCode = changeBracketAt(newCode, newPairBracket, newKind);
      } else {
        // 配对括号在重新分析后已不存在（因为 length 变化导致 id 重新计算）
        // 这种情况比较复杂，需要根据位置查找
        // 简单处理：按位置找到对应的括号
        const sortedByPos = [...tempAnalysis.allBrackets].sort((a, b) => a.position - b.position);
        // 找到原配对括号的位置
        const oldPairPos = pairBracket.position;
        // 找到位置最接近且类型相同的
        const candidates = sortedByPos.filter(b =>
          b.type === (bracket.type === 'left' ? 'right' : 'left') &&
          Math.abs(b.position - oldPairPos) < 20
        );
        if (candidates.length > 0) {
          // 取最近的一个
          const closest = candidates[0];
          newCode = changeBracketAt(newCode, closest, newKind);
        }
      }
    }
  }

  return newCode;
}