import ts from 'typescript';

const TSCONFIG = '../tsconfig.build.json';
const ENTRY_POINT = 'src/index.ts';

/**
 * Writes the API reference as Markdown, from the types and comments of the library.
 *
 * TypeScript 7 has no API for this yet, so the package.json of the docs has TypeScript 6, only for this.
 */
export const writeReference = (): string => {
	const program = createProgram();
	const checker = program.getTypeChecker();

	const entryPoint = program.getSourceFiles().find(({ fileName }) => fileName.endsWith(`/${ENTRY_POINT}`));
	const library = entryPoint && checker.getSymbolAtLocation(entryPoint);
	if (!library) {
		throw new Error(`Could not find the exports of ${ENTRY_POINT}`);
	}
	return checker
		.getExportsOfModule(library)
		.map(symbol => writeExport(checker, checker.getAliasedSymbol(symbol)))
		.join('\n\n');
};

const createProgram = (): ts.Program => {
	const config = ts.getParsedCommandLineOfConfigFile(TSCONFIG, undefined, {
		...ts.sys,
		onUnRecoverableConfigFileDiagnostic: ({ messageText }) => {
			throw new Error(ts.flattenDiagnosticMessageText(messageText, '\n'));
		},
	});
	if (!config) {
		throw new Error(`Could not read ${TSCONFIG}`);
	}
	return ts.createProgram(config.fileNames, config.options);
};

const writeExport = (checker: ts.TypeChecker, symbol: ts.Symbol): string => {
	const [declaration] = symbol.declarations ?? [];
	if (!declaration) {
		throw new Error(`Could not find the code of ${symbol.name}`);
	}
	const title = `## ${symbol.name}`;
	const comment = writeComment(checker, symbol);

	// types are shown as they are in the code; objects, such as `Comparing`, have a section for each member instead
	if (!ts.isVariableDeclaration(declaration)) {
		return [title, comment, writeCode(writeType(declaration))].join('\n\n');
	}
	const members = checker.getTypeAtLocation(declaration).getProperties();
	return [title, comment, ...members.map(member => writeMember(checker, symbol, member))].join('\n\n');
};

const writeMember = (checker: ts.TypeChecker, parent: ts.Symbol, member: ts.Symbol): string => {
	const signatures = checker.getTypeOfSymbol(member).getCallSignatures();
	return [
		`### ${parent.name}.${member.name}`,
		writeComment(checker, member),
		writeCode(signatures.map(signature => writeSignature(checker, member, signature)).join('\n\n')),
	].join('\n\n');
};

const writeSignature = (checker: ts.TypeChecker, { name }: ts.Symbol, signature: ts.Signature): string => {
	// as written in the code, since the compiler's own version replaces some of the names
	const declaration = signature.getDeclaration();
	const { typeParameters, parameters, type } = declaration;
	const generics = typeParameters ? `<${writeList(typeParameters)}>` : '';
	const code = `${name}${generics}(${writeList(parameters)}): ${type?.getText()}`;

	// one of several ways to call it, each with a comment of its own
	if (ts.isCallSignatureDeclaration(declaration)) {
		return `// ${ts.displayPartsToString(signature.getDocumentationComment(checker))}\n${code}`;
	}
	return code;
};

const writeList = (nodes: ts.NodeArray<ts.Node>): string => nodes.map(node => node.getText()).join(', ');

const writeType = (declaration: ts.Declaration): string =>
	declaration
		.getText()
		.replace(/^export /, '')
		.replaceAll('\t', '  ');

const writeComment = (checker: ts.TypeChecker, symbol: ts.Symbol): string => {
	const examples = symbol.getJsDocTags(checker).filter(({ name }) => name === 'example');
	return [
		ts.displayPartsToString(symbol.getDocumentationComment(checker)),
		...examples.map(({ text }) => writeCode(ts.displayPartsToString(text))),
	].join('\n\n');
};

const writeCode = (code: string): string => `\`\`\`ts\n${code}\n\`\`\``;
