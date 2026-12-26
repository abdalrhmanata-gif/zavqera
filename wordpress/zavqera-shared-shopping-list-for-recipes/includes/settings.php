<?php
/**
 * Settings, Shopping List Button.
 *
 * @package Zavqera_Shared_Shopping_List
 */

defined( 'ABSPATH' ) || exit;

/**
 * Cleans what was sent from the settings page.
 *
 * @param mixed $given The form.
 * @return array
 */
function zavqera_list_clean_settings( $given ) {
	$given = is_array( $given ) ? $given : array();
	$color = sanitize_hex_color( isset( $given['color'] ) ? (string) $given['color'] : '' );
	return array(
		'auto'  => ! empty( $given['auto'] ),
		'text'  => mb_substr( sanitize_text_field( isset( $given['text'] ) ? (string) $given['text'] : '' ), 0, 80 ),
		'color' => $color && 7 === strlen( $color ) ? $color : '#0a7a72',
		'note'  => ! empty( $given['note'] ),
	);
}

/**
 * One setting holds it all.
 */
function zavqera_list_register_setting() {
	register_setting(
		'zavqera_list',
		'zavqera_list_settings',
		array(
			'type'              => 'array',
			'sanitize_callback' => 'zavqera_list_clean_settings',
		)
	);
	wp_add_privacy_policy_content(
		'Zavqera Shared Shopping List for Recipes',
		wp_kses_post( __( '<p class="privacy-policy-tutorial">Suggested text, if you show the shopping list button:</p><p>Our recipes have a button that opens a shopping list on zavqera.com. Nothing is sent to zavqera.com until you press it. The list is made only when you press the button there. See the <a href="https://zavqera.com/privacy">privacy policy of zavqera.com</a>.</p>', 'zavqera-shared-shopping-list-for-recipes' ) )
	);
}
add_action( 'admin_init', 'zavqera_list_register_setting' );

/**
 * The page in the menu.
 */
function zavqera_list_menu() {
	add_options_page(
		__( 'Shopping List Button', 'zavqera-shared-shopping-list-for-recipes' ),
		__( 'Shopping List Button', 'zavqera-shared-shopping-list-for-recipes' ),
		'manage_options',
		'zavqera-shopping-list',
		'zavqera_list_settings_page'
	);
}
add_action( 'admin_menu', 'zavqera_list_menu' );

/**
 * A link to the settings in the list of plugins.
 *
 * @param string[] $links What stands there already.
 * @return string[]
 */
function zavqera_list_action_link( $links ) {
	array_unshift( $links, '<a href="' . esc_url( admin_url( 'options-general.php?page=zavqera-shopping-list' ) ) . '">' . esc_html__( 'Settings', 'zavqera-shared-shopping-list-for-recipes' ) . '</a>' );
	return $links;
}
add_filter( 'plugin_action_links_' . plugin_basename( ZAVQERA_LIST_FILE ), 'zavqera_list_action_link' );

/**
 * Said once after switching on, because nothing shows on the site before a choice is made.
 */
function zavqera_list_switched_on() {
	set_transient( 'zavqera_list_hello', 1, HOUR_IN_SECONDS );
}
register_activation_hook( ZAVQERA_LIST_FILE, 'zavqera_list_switched_on' );

/**
 * The one notice, on the page with the plugins, one time.
 */
function zavqera_list_hello() {
	$screen = get_current_screen();
	if ( ! $screen || 'plugins' !== $screen->id || ! current_user_can( 'manage_options' ) || ! get_transient( 'zavqera_list_hello' ) ) {
		return;
	}
	delete_transient( 'zavqera_list_hello' );
	wp_admin_notice(
		sprintf(
			/* translators: %s: address of the settings page. */
			__( 'The shopping list button is not on your recipes yet. <a href="%s">Turn it on in the settings</a>.', 'zavqera-shared-shopping-list-for-recipes' ),
			esc_url( admin_url( 'options-general.php?page=zavqera-shopping-list' ) )
		),
		array(
			'type'        => 'info',
			'dismissible' => true,
		)
	);
}
add_action( 'admin_notices', 'zavqera_list_hello' );

/**
 * The look of the example button on the settings page.
 *
 * @param string $page Which page of the dashboard this is.
 */
function zavqera_list_admin_style( $page ) {
	if ( 'settings_page_zavqera-shopping-list' === $page ) {
		wp_enqueue_style( 'zavqera-list-button' );
	}
}
add_action( 'admin_enqueue_scripts', 'zavqera_list_admin_style' );

/**
 * The page.
 */
function zavqera_list_settings_page() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}
	$settings = zavqera_list_settings();
	?>
	<div class="wrap">
		<h1><?php esc_html_e( 'Shopping List Button', 'zavqera-shared-shopping-list-for-recipes' ); ?></h1>
		<p><?php esc_html_e( 'The button opens a shopping list with the ingredients of your recipe filled in. Your reader sends it to the family with one link, and everybody can tick and add. Nobody needs an account.', 'zavqera-shared-shopping-list-for-recipes' ); ?></p>
		<form method="post" action="options.php">
			<?php settings_fields( 'zavqera_list' ); ?>
			<table class="form-table" role="presentation">
				<tr>
					<th scope="row"><?php esc_html_e( 'On every recipe', 'zavqera-shared-shopping-list-for-recipes' ); ?></th>
					<td>
						<label><input type="checkbox" name="zavqera_list_settings[auto]" value="1" <?php checked( $settings['auto'] ); ?>> <?php esc_html_e( 'Show the button under the ingredients of every recipe', 'zavqera-shared-shopping-list-for-recipes' ); ?></label>
						<p class="description"><?php esc_html_e( 'The button is a link to zavqera.com and opens in a new tab. It is off until you turn it on here. You can also place it yourself with the block "Shared Shopping List Button" or the shortcode [zavqera_shopping_list].', 'zavqera-shared-shopping-list-for-recipes' ); ?></p>
					</td>
				</tr>
				<tr>
					<th scope="row"><label for="zavqera-list-text"><?php esc_html_e( 'Words on the button', 'zavqera-shared-shopping-list-for-recipes' ); ?></label></th>
					<td><input type="text" class="regular-text" id="zavqera-list-text" name="zavqera_list_settings[text]" maxlength="80" value="<?php echo esc_attr( $settings['text'] ); ?>" placeholder="<?php echo esc_attr( zavqera_list_word( 'button' ) ); ?>"></td>
				</tr>
				<tr>
					<th scope="row"><label for="zavqera-list-color"><?php esc_html_e( 'Color', 'zavqera-shared-shopping-list-for-recipes' ); ?></label></th>
					<td><input type="color" id="zavqera-list-color" name="zavqera_list_settings[color]" value="<?php echo esc_attr( $settings['color'] ); ?>"></td>
				</tr>
				<tr>
					<th scope="row"><?php esc_html_e( 'Line under the button', 'zavqera-shared-shopping-list-for-recipes' ); ?></th>
					<td><label><input type="checkbox" name="zavqera_list_settings[note]" value="1" <?php checked( $settings['note'] ); ?>> <?php echo esc_html( zavqera_list_word( 'note' ) ); ?></label></td>
				</tr>
			</table>
			<?php submit_button(); ?>
		</form>
		<h2><?php esc_html_e( 'Try it', 'zavqera-shared-shopping-list-for-recipes' ); ?></h2>
		<?php
		echo wp_kses_post(
			zavqera_list_button(
				array(
					'title' => __( 'Tacos for four', 'zavqera-shared-shopping-list-for-recipes' ),
					'items' => __( "500 g minced beef\n8 tortillas\n2 tomatoes\n1 lettuce\n2 limes", 'zavqera-shared-shopping-list-for-recipes' ),
				)
			)
		);
		?>
	</div>
	<?php
}
