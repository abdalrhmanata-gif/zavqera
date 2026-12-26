<?php
/**
 * Removes the one setting this plugin saves.
 *
 * @package Zavqera_Shared_Shopping_List
 */

defined( 'WP_UNINSTALL_PLUGIN' ) || exit;

if ( is_multisite() ) {
	foreach ( get_sites(
		array(
			'fields' => 'ids',
			'number' => 0,
		)
	) as $zavqera_list_site ) {
		switch_to_blog( $zavqera_list_site );
		delete_option( 'zavqera_list_settings' );
		restore_current_blog();
	}
} else {
	delete_option( 'zavqera_list_settings' );
}
