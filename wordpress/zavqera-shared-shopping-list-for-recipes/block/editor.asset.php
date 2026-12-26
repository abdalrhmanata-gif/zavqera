<?php
/**
 * What the editor script needs.
 *
 * @package Zavqera_Shared_Shopping_List
 */

defined( 'ABSPATH' ) || exit;

return array(
	'dependencies' => array( 'wp-blocks', 'wp-block-editor', 'wp-components', 'wp-element', 'wp-i18n' ),
	'version'      => ZAVQERA_LIST_VERSION,
);
