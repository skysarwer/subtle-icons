/**
 * Normalizes a rich-text attribute value to an HTML string.
 *
 * Attributes declared as `"type": "rich-text"` (core/accordion-heading, core/details,
 * kadence/pane) arrive as RichTextData objects rather than strings in WP 6.5+.
 *
 * @param {*} value Attribute value.
 * @return {string} HTML string ('' when empty).
 */
export const toHTMLString = ( value ) => {
	if ( value === null || value === undefined ) {
		return '';
	}
	if ( typeof value === 'string' ) {
		return value;
	}
	return typeof value.toHTMLString === 'function'
		? value.toHTMLString()
		: String( value );
};
