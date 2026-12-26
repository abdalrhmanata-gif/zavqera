<?php
/**
 * The address of a filled-in list.
 *
 * @package Zavqera_Shared_Shopping_List
 */

defined( 'ABSPATH' ) || exit;

/**
 * The page the list opens on, in the language of the site where there is one.
 *
 * The source tells zavqera.com how many visits come from this plugin. It says
 * nothing about the reader or the site.
 *
 * @return string
 */
function zavqera_list_page() {
	$language = zavqera_list_language();
	$own      = array( 'da', 'de', 'es', 'fr', 'it', 'ja', 'nb', 'nl', 'pl', 'pt', 'sv', 'tr' );
	$path     = in_array( $language, $own, true ) ? '/' . $language . '/shared-list' : '/shared-list';
	return 'https://zavqera.com' . $path . '?utm_source=wordpress';
}

/**
 * One line of plain text, not longer than it may be.
 *
 * @param string $text   What was written.
 * @param int    $length The most characters.
 * @return string
 */
function zavqera_list_line( $text, $length ) {
	$text = html_entity_decode( wp_strip_all_tags( (string) $text ), ENT_QUOTES | ENT_HTML5, 'UTF-8' );
	$text = trim( (string) preg_replace( '/[\s\x{00A0}]+/u', ' ', str_replace( '|', '/', $text ) ) );
	return mb_strlen( $text ) > $length ? rtrim( mb_substr( $text, 0, $length - 1 ) ) . '…' : $text;
}

/**
 * A link that opens a list with these items. What stands after the # stays in
 * the reader's browser and is never sent to a server by opening the link.
 *
 * @param string   $title The name of the list.
 * @param string[] $items One ingredient each. A line that ends with ":" is a heading.
 * @return string An address, or '' without items.
 */
function zavqera_list_link( $title, $items ) {
	$lines = array();
	foreach ( (array) $items as $item ) {
		$line = zavqera_list_line( $item, 255 );
		if ( '' !== $line ) {
			$lines[] = rawurlencode( $line );
		}
	}
	if ( ! $lines ) {
		return '';
	}
	return zavqera_list_page() . '#title=' . rawurlencode( zavqera_list_line( $title, 90 ) ) . '&items=' . implode( '%7C', array_slice( $lines, 0, 300 ) );
}
