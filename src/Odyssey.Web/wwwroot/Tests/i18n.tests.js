import { engineTranslations, Translator } from '../App/engine/i18n.js';

describe('Translator', () => {
	const languages = {
			en: {
				name: 'English',
				strings: {
					'sign': 'Sign',
					'rag': 'Rag',
					'look': 'Look at {item}',
					'sand': 'Sand'
				}
			},
			cs: {
				name: 'Čeština',
				strings: {
					'sign': { text: 'Cedule', acc: 'Ceduli' },
					'rag': 'Hadr',
					'look': 'Prohlédni {item.acc}'
				}
			}
		},
		translator = language => {
			const result = new Translator('en', languages);
			result.use(language);
			return result;
		};

	beforeEach(() => spyOn(console, 'warn'));

	it('translate returns the translation of the current language', () => {
		expect(translator('cs').translate('rag')).toBe('Hadr');
		expect(translator('en').translate('rag')).toBe('Rag');
	});

	it('translate uses the text of an entry with forms', () => {
		expect(translator('cs').translate('sign')).toBe('Cedule');
	});

	it('translate fills placeholders with translated values in the requested form', () => {
		expect(translator('cs').translate('look', { item: 'sign' })).toBe('Prohlédni Ceduli');
		expect(translator('cs').translate('look', { item: 'rag' })).toBe('Prohlédni Hadr');
		expect(translator('en').translate('look', { item: 'sign' })).toBe('Look at Sign');
	});

	it('translate includes the engine translations', () => {
		expect(translator('cs').translate('engine.newGame')).toBe('Nová hra');
	});

	it('translate shows the source text of a key missing in the language and reports it once', () => {
		const cs = translator('cs');
		expect(cs.translate('sand')).toBe('Sand');
		cs.translate('sand');
		expect(console.warn).toHaveBeenCalledTimes(1);
	});

	it('translate keeps a key without any text and reports it', () => {
		expect(translator('en').translate('sea')).toBe('sea');
		expect(console.warn).toHaveBeenCalledTimes(1);
	});

	it('the engine has the same texts in every language', () => {
		const keys = Object.keys(engineTranslations.en);
		Object.values(engineTranslations).forEach(texts => expect(Object.keys(texts)).toEqual(keys));
	});

	it('preferred picks the first browser language the game has', () => {
		expect(translator('en').preferred(['de-DE', 'cs-CZ', 'en'])).toBe('cs');
		expect(translator('en').preferred(['de-DE'])).toBe('en');
	});
});
