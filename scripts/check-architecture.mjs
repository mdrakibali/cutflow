import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

import ts from 'typescript';

const root = fileURLToPath(new URL('../', import.meta.url));
const sourceExtension = /\.(?:[cm]?[jt]s|[jt]sx|css)$/;
const mobileSource = /^apps\/mobile\/src\/.*\.[jt]sx?$/;
const componentName = /^[A-Z]/;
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

function componentDeclarations(source) {
  const components = [];
  walk(source, (node) => {
    if (ts.isFunctionDeclaration(node) && node.name && componentName.test(node.name.text)) {
      components.push(node);
    }
    if (
      ts.isVariableDeclaration(node) &&
      ts.isIdentifier(node.name) &&
      componentName.test(node.name.text) &&
      node.initializer &&
      isComponentValue(node.initializer)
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

function isStaticStyle(value) {
  return (
    value &&
    ts.isObjectLiteralExpression(value) &&
    value.properties.length > 0 &&
    value.properties.every(
      (property) =>
        ts.isPropertyAssignment(property) &&
        (ts.isLiteralExpression(property.initializer) ||
          property.initializer.kind === ts.SyntaxKind.TrueKeyword ||
          property.initializer.kind === ts.SyntaxKind.FalseKeyword),
    )
  );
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
        if (
          declaration.initializer &&
          isComponentValue(declaration.initializer) &&
          !components.includes(declaration)
        ) {
          report(
            path,
            source,
            declaration,
            'Move standalone helpers and hooks out of component files.',
          );
        }
      }
    }
  }

  walk(source, (node) => {
    if (componentModule && (ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node))) {
      report(path, source, node, 'Move type declarations out of component files.');
    }
    if (
      ts.isExportDeclaration(node) &&
      (!node.exportClause || ts.isNamespaceExport(node.exportClause))
    ) {
      report(path, source, node, 'Wildcard exports are prohibited in mobile source.');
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
      isStaticStyle(node.initializer.expression)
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
  (path) =>
    sourceExtension.test(path) && existsSync(new URL(path, new URL('../', import.meta.url))),
);
let mobileCount = 0;
for (const path of sources) {
  const content = readFileSync(new URL(path, new URL('../', import.meta.url)), 'utf8');
  const lines = content === '' ? 0 : content.replace(/\r?\n$/, '').split(/\r?\n/).length;
  if (lines > maxLines)
    issues.push(`${path}:1 ${lines} physical lines exceed the ${maxLines}-line limit.`);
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
