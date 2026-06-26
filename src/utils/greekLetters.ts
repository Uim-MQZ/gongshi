/**
 * 将希腊字母转换为正体（添加 \operatorname）
 */

const GREEK_LETTERS = [
  'alpha', 'beta', 'gamma', 'delta', 'epsilon', 'varepsilon',
  'zeta', 'eta', 'theta', 'vartheta', 'iota', 'kappa', 'varkappa',
  'lambda', 'mu', 'nu', 'xi', 'pi', 'varpi', 'rho', 'varrho',
  'sigma', 'varepsilon', 'tau', 'upsilon', 'phi', 'varphi',
  'chi', 'psi', 'omega'
];

/**
 * 将 LaTeX 代码中的希腊字母转换为正体
 * 在希腊字母前添加 \operatorname，并使用 {} 包裹，使显示为正体而非斜体
 */
export function uprightGreekLetters(code: string): string {
  let result = code;

  // 为每个希腊字母添加 {\operatorname...}
  for (const letter of GREEK_LETTERS) {
    // 匹配独立的希腊字母（前面不是字母、数字或反斜号）
    const pattern = new RegExp(`(?<![a-zA-Z0-9\\\\])\\\\${letter}(?![a-zA-Z])`, 'g');
    result = result.replace(pattern, `{\\operatorname\\${letter}}`);
  }

  return result;
}
