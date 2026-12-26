<?php
/**
 * Plugin Name:       Zavqera Shared Shopping List for Recipes
 * Plugin URI:        https://zavqera.com/shared-list
 * Description:       A button under your recipe's ingredients. It opens a shopping list with everything filled in, and your reader sends it to the family with one link. No account for you or for them.
 * Version:           1.0.0
 * Requires at least: 6.4
 * Requires PHP:      7.4
 * Author:            ZAVQERA
 * Author URI:        https://zavqera.com/
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       zavqera-shared-shopping-list-for-recipes
 *
 * @package Zavqera_Shared_Shopping_List
 */

defined( 'ABSPATH' ) || exit;

define( 'ZAVQERA_LIST_VERSION', '1.0.0' );
define( 'ZAVQERA_LIST_FILE', __FILE__ );

require_once __DIR__ . '/includes/words.php';
require_once __DIR__ . '/includes/link.php';
require_once __DIR__ . '/includes/button.php';

if ( is_admin() ) {
	require_once __DIR__ . '/includes/settings.php';
}
