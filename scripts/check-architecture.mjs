import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

import ts from 'typescript';

const root = fileURLToPath(new URL('../', import.meta.url));
const sourceExtension = /\.(?:[cm]?[jt]s|[jt]sx|css)$/;
const mobileSource = /^apps\/mobile\/src\/.*\.[jt]sx?$/;
const componentName = /^[A-Z]/;
const hookName = /^use[A-Z]/;
const wrappers = new Set(['forwardRef', 'memo', 'styled']);
const maxLines = 250;
const issues = [];

function report(path, source, node, message) {
  const line = source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
  issues.push(`${path}:${line} ${message}`);
}

function walk(node, visitor) {
  visitor(node);
  ts.forEachChild(node, (child) => walk(child, visitor));
}

function isComponentValue(expression) {
  if (ts.isArrowFunction(expression) || ts.isFunctionExpression(expression)) return true;
  if (!ts.isCallExpression(expression)) return false;
  const callee = expression.expression;
  const name = ts.isPropertyAccessExpression(callee) ? callee.name.text : callee.getText();
  return wrappers.has(name);
}

function isNamedFunction(node) {
  return (
    ts.isFunctionDeclaration(node) ||
    (ts.isVariableDeclaration(node) && node.initializer && isComponentValue(node.initializer))
  );
}

function componentDeclarations(source) {
  const components = [];
  walk(source, (node) => {
    if (
      (isNamedFunction(node) || ts.isClassDeclaration(node)) &&
      node.name &&
      ts.isIdentifier(node.name) &&
      componentName.test(node.name.text)
    ) {
      components.push(node);
    }
  });
  return components;
}

function isExportOnly(statement) {
  return (
    ts.isImportDeclaration(statement) ||
    ts.isExportDeclaration(statement) ||
    (ts.isExportAssignment(statement) && ts.isIdentifier(statement.expression))
  );
}

function hasStaticStyle(value) {
  if (!value) return false;
  if (ts.isParenthesizedExpression(value) || ts.isAsExpression(value)) {
    return hasStaticStyle(value.expression);
  }
  if (ts.isArrayLiteralExpression(value)) return value.elements.some(hasStaticStyle);
  if (ts.isConditionalExpression(value)) {
    return hasStaticStyle(value.whenTrue) || hasStaticStyle(value.whenFalse);
  }
  if (!ts.isObjectLiteralExpression(value)) return false;
  return value.properties.some((property) => {
    if (!ts.isPropertyAssignment(property)) return false;
    const { initializer } = property;
    return (
      ts.isLiteralExpression(initializer) ||
      initializer.kind === ts.SyntaxKind.TrueKeyword ||
      initializer.kind === ts.SyntaxKind.FalseKeyword ||
      (ts.isPrefixUnaryExpression(initializer) && ts.isNumericLiteral(initializer.operand))
    );
  });
}

function checkMobile(path, content) {
  const source = ts.createSourceFile(path, content, ts.ScriptTarget.Latest, true);
  const components = componentDeclarations(source);
  const componentModule = path.endsWith('.tsx') || components.length > 0;
  const statements = source.statements.filter((statement) => !ts.isEmptyStatement(statement));

  if (
    statements.some(
      (statement) => ts.isExportDeclaration(statement) || ts.isExportAssignment(statement),
    ) &&
    statements.every(isExportOnly)
  ) {
    issues.push(
      `${path}:1 Export-only modules are prohibited. Import the original source directly.`,
    );
  }
  if (componentModule && components.length !== 1) {
    issues.push(`${path}:1 Expected exactly one React component, found ${components.length}.`);
  }

  for (const component of components) {
    const render = ts.isVariableDeclaration(component) ? component.initializer : component;
    if (render && ts.isFunctionLike(render)) {
      for (const parameter of render.parameters) {
        if (parameter.type && ts.isTypeLiteralNode(parameter.type)) {
          report(path, source, parameter, 'Move component props to the owning types directory.');
        }
      }
    }
  }

  for (const statement of statements) {
    if (componentModule && ts.isFunctionDeclaration(statement) && !components.includes(statement)) {
      report(path, source, statement, 'Move standalone helpers and hooks out of component files.');
    }
    if (componentModule && ts.isVariableStatement(statement)) {
      for (const declaration of statement.declarationList.declarations) {
        if (!components.includes(declaration)) {
          report(
            path,
            source,
            declaration,
            'Move module-level helpers, constants and data out of component files.',
          );
        }
      }
    }
  }

  walk(source, (node) => {
    if (
      !path.includes('/types/') &&
      (ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node))
    ) {
      report(path, source, node, 'Move type declarations to the owning types directory.');
    }
    if (
      !path.includes('/hooks/') &&
      isNamedFunction(node) &&
      node.name &&
      ts.isIdentifier(node.name) &&
      hookName.test(node.name.text)
    ) {
      report(path, source, node, 'Move custom hooks to the owning hooks directory.');
    }
    if (
      ts.isExportDeclaration(node) &&
      (!node.exportClause || ts.isNamespaceExport(node.exportClause))
    ) {
      report(path, source, node, 'Wildcard exports are prohibited in mobile source.');
    }
    if (ts.isExportDeclaration(node) && node.moduleSpecifier) {
      report(path, source, node, 'Re-exports are prohibited in mobile source.');
    }
    if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
      const specifier = node.moduleSpecifier.text;
      const target = posix.normalize(posix.join(dirname(path), specifier));
      if (
        specifier.startsWith('.') &&
        target.startsWith('apps/mobile/src/') &&
        dirname(target) !== dirname(path)
      ) {
        report(path, source, node, 'Use @/ for cross-directory imports within mobile source.');
      }
    }
    if (
      ts.isImportSpecifier(node) &&
      (node.propertyName ?? node.name).text === 'StyleSheet' &&
      node.parent.parent.parent.moduleSpecifier.getText(source).replace(/['"]/g, '') ===
        'react-native'
    ) {
      report(path, source, node, 'Use NativeWind utilities instead of React Native StyleSheet.');
    }
    if (
      ts.isCallExpression(node) &&
      ts.isPropertyAccessExpression(node.expression) &&
      node.expression.name.text === 'create' &&
      /(?:^|\.)StyleSheet$/.test(node.expression.expression.getText(source))
    ) {
      report(path, source, node, 'Use NativeWind utilities instead of StyleSheet.create.');
    }
    if (
      ts.isJsxAttribute(node) &&
      ['style', 'contentContainerStyle'].includes(node.name.getText(source)) &&
      node.initializer &&
      ts.isJsxExpression(node.initializer) &&
      hasStaticStyle(node.initializer.expression)
    ) {
      report(path, source, node, 'Replace static inline styles with NativeWind utilities.');
    }
  });
}

const tracked = execFileSync(
  'git',
  ['ls-files', '--cached', '--others', '--exclude-standard', '-z'],
  {
    cwd: root,
    encoding: 'utf8',
  },
);
const sources = [...new Set(tracked.split('\0'))].filter(
  (path) => sourceExtension.test(path) && existsSync(join(root, path)),
);
let mobileCount = 0;
for (const path of sources) {
  const content = readFileSync(join(root, path), 'utf8');
  const lines = content === '' ? 0 : content.replace(/\r?\n$/, '').split(/\r?\n/).length;
  if (lines > maxLines)
    issues.push(`${path}:1 ${lines} physical lines exceed the ${maxLines}-line limit.`);
  if (
    path.startsWith('apps/mobile/') &&
    path.endsWith('.css') &&
    path !== 'apps/mobile/global.css'
  ) {
    issues.push(`${path}:1 Use NativeWind utilities and the shared global.css theme.`);
  }
  if (mobileSource.test(path)) {
    checkMobile(path, content);
    mobileCount++;
  }
}
if (issues.length) {
  for (const issue of issues) console.error(issue);
  process.exitCode = 1;
} else {
  console.log(
    `Architecture checks passed for ${sources.length} source files, including ${mobileCount} mobile modules.`,
  );
}
