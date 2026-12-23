import cs from './translations/cs.js';
import en from './translations/en.js';

//the engine's own texts (menus, default replies), merged under the texts of the game
export const engineTranslations = { en, cs };

const placeholder = /\{(\w+)(?:\.(\w+))?\}/g;

//turns the keys used in the content into texts. The catalog of a language maps a key to its text,
//or to { text, [form]: text } when a name needs other grammatical forms (Czech cases) in templates such as 'Use {item.acc}'.
//a key without a text shows the text of the source language, or itself when there is none, and is reported once in the console.
//languages are { id: { name, strings: catalog } } from the game definition.
export class Translator {
	constructor(sourceLanguage = 'en', languages = null) {
		this.sourceLanguage = sourceLanguage;
		this.languages = languages ?? { [sourceLanguage]: { name: sourceLanguage } };
		this.language = sourceLanguage;
		this._source = { ...engineTranslations.en, ...this._texts(sourceLanguage) };
		this._catalog = this._source;
		this._reported = new Set();
	}

	//the first browser language the game has, otherwise the source language
	preferred(browserLanguages) {
		const codes = browserLanguages.map(language => language.slice(0, 2).toLowerCase());
		return codes.find(code => this.languages[code]) ?? this.sourceLanguage;
	}

	use(language) {
		this.language = language;
		this._catalog = this._texts(language);
	}

	//the text of the key with its placeholders filled in; placeholder values are keys too, their texts are taken in the form the placeholder names
	translate(key, values = null) {
		const result = this._lookup(key);
		return values ? result.replace(placeholder, (match, name, form) => name in values ? this._lookup(values[name], form) : match) : result;
	}

	//all texts of a language, the engine's and the game's
	_texts(language) {
		return { ...engineTranslations[language], ...this.languages[language]?.strings };
	}

	_lookup(key, form = null) {
		if (this._catalog[key] === undefined)
			this._reportMissing(key);

		const entry = this._catalog[key] ?? this._source[key] ?? key;
		return typeof entry === 'string' ? entry : entry[form] ?? entry.text;
	}

	_reportMissing(key) {
		const id = `${this.language}:${key}`;
		if (this._reported.has(id))
			return;

		this._reported.add(id);
		console.warn(`missing ${this.language} text: '${key}'`);
	}
}
