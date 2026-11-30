import { useCallback } from '@wordpress/element';
import { select } from '@wordpress/data';
import { store as blockEditorStore } from '@wordpress/block-editor';
import { cleanMerge, cleanValue } from '../utils/object';

/**
 * Provides two memoised helpers for cleanly updating nested object attributes.
 *
 * @param {Object}   attributes    Current block attributes.
 * @param {Function} setAttributes Core `setAttributes` function.
 * @param {string}   [clientId]    Block clientId. When provided, reads the
 *                                 latest committed attributes straight from the
 *                                 block-editor store instead of the `attributes`
 *                                 closure, so two setClean/setNested calls fired
 *                                 back-to-back in the same tick (e.g. an icon
 *                                 picker's onSelect + onSelectSlug) don't stomp
 *                                 on each other by both merging from the same
 *                                 stale base.
 * @return {{ setClean: Function, setNested: Function }}
 */
export function useBlockAttributes( attributes, setAttributes, clientId ) {
	const getLatest = useCallback(
		( attrKey ) => {
			const liveAttributes = clientId
				? select( blockEditorStore ).getBlockAttributes( clientId )
				: null;
			return ( liveAttributes || attributes )[ attrKey ] || {};
		},
		[ attributes, clientId ]
	);

	/**
	 * Merge `partial` into the top-level attribute object at `attrKey`,
	 * stripping any empty / null / undefined values that result.
	 *
	 * @param {string} attrKey Attribute key (e.g. 'summaryOptions').
	 * @param {Object} partial Partial values to merge.
	 */
	const setClean = useCallback(
		( attrKey, partial ) => {
			const cleaned = cleanMerge( getLatest( attrKey ), partial );
			setAttributes( { [ attrKey ]: cleaned } );
		},
		[ getLatest, setAttributes ]
	);

	/**
	 * Merge `partial` into a nested state sub-object
	 * (e.g. `itemAppearance.hover.*`).
	 *
	 * @param {string} attrKey  Top-level attribute key (e.g. 'itemAppearance').
	 * @param {string} stateKey Nested key (e.g. 'hover').
	 * @param {Object} partial  Partial values to merge into the nested object.
	 */
	const setNested = useCallback(
		( attrKey, stateKey, partial ) => {
			const current = getLatest( attrKey );
			const currentState = current[ stateKey ] || {};
			const cleanedState = cleanValue( {
				...currentState,
				...partial,
			} );
			const cleanedTop = cleanValue( {
				...current,
				[ stateKey ]: cleanedState,
			} );
			setAttributes( { [ attrKey ]: cleanedTop } );
		},
		[ getLatest, setAttributes ]
	);

	return { setClean, setNested };
}
