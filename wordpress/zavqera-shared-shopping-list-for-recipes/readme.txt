=== Zavqera Shared Shopping List for Recipes ===
Contributors: zavqera
Tags: recipe, shopping list, grocery list, ingredients, food blog
Requires at least: 6.4
Tested up to: 7.2
Requires PHP: 7.4
Stable tag: 1.0.1
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

A button under your recipe opens a shopping list with the ingredients filled in. Readers share it with one link. No account needed.

== Description ==

Your reader likes the recipe. Now somebody has to go to the shop.

This plugin puts one button under the ingredients. It opens a shopping list on zavqera.com with every ingredient already written down. The reader presses once and gets a link to send to the family. Everybody who has the link can tick things off and add their own, on a phone or a computer. Nobody makes an account and nobody installs an app.

**What you get**

* One button under the ingredients of every recipe, or only where you place it.
* Nothing to fill in. The plugin reads the recipe that is on the page already.
* The list follows your reader. If your recipe plugin lets them choose 8 servings or metric units, the list has the amounts they see.
* Groups such as "For the sauce" become headings in the list.
* Your words and your color on the button. The button speaks 14 languages by itself.
* Free. There is no paid version and nothing is locked.

**Which recipes work**

* Recipes made with a recipe plugin that describes them to Google (schema.org Recipe). We tried it on pages made with WP Recipe Maker, Tasty Recipes, WP Delicious and Recipe Card Blocks.
* Posts without a recipe plugin that have a heading "Ingredients" with a list under it. The heading can also be in German, French, Spanish, Portuguese, Italian, Dutch, Norwegian, Swedish, Danish, Polish, Turkish, Japanese or Arabic.
* Posts that are only typed, with a line "Ingredients" and one ingredient with its amount on each line under it.
* Anything else: write the ingredients yourself in the block or the shortcode.

**Light on your site**

One small script and one small style sheet, both from your own site and only on single posts and pages. No jQuery, no cookies, and no request to another server while a page is read. The link behind the button says that it comes from this plugin; see External services.

The names of other plugins belong to their owners. We are not connected to them.

== Installation ==

1. Install and activate the plugin.
2. Go to Settings, Shopping List Button.
3. Tick "Show the button under the ingredients of every recipe" and save. The button is off until you do this.

To place it yourself, leave that box empty and use the block "Shared Shopping List Button" or a shortcode:

`[zavqera_shopping_list]`

reads the recipe on the page, and

`[zavqera_shopping_list title="Tacos"]
500 g minced beef
8 tortillas
2 limes
[/zavqera_shopping_list]`

uses your own lines.

== Frequently Asked Questions ==

= Do my readers need an account or an app? =

No. The list opens in the browser, and so does the link they send.

= Do I need an account? =

No. There is no key and nothing to connect.

= Will it take readers away from my recipe? =

The list opens in a new tab, so your recipe stays open.

= Does the link change anything for my search ranking? =

The link has rel="nofollow", so it does not pass anything on.

= The button is missing or the ingredients are wrong. What now? =

Place the block where you want the button and write the ingredients in it, one on each line. Please also tell us the address of the page in the support forum, so that we can teach the plugin to read it.

= Can I leave it out on one post? =

Yes, with a filter in your theme or in a small plugin:

`add_filter( 'zavqera_list_show_button', function ( $show, $post_id ) {
	return 123 === $post_id ? false : $show;
}, 10, 2 );`

= What can the list not do? =

It does not sort by aisle, does not know prices, and does not add up the ingredients of several recipes.

= What happens when I delete the plugin? =

Its one setting is removed. Lists that your readers made are theirs and stay.

== External services ==

The button is a link to the shared list on zavqera.com, a service of ZAVQERA, the maker of this plugin. The list lives there, because several people have to see the same one.

* **While a page is read:** nothing is sent. The plugin makes no request to zavqera.com or to anybody else, neither from your site nor from the reader's browser.
* **When a reader presses the button:** their browser opens zavqera.com in a new tab, as with any link. The ingredients and the name of the recipe stand after the # in the address, a part that browsers keep to themselves. The address also says utm_source=wordpress, and zavqera.com counts how many visits arrive with it. As with any link, the browser may also say which site the reader came from, and the visitor statistics of zavqera.com can show that site. They do not name the reader.
* **When the reader then presses "Make the list" on zavqera.com:** the list is saved there, so that others can open it with the link.

[Terms of use](https://zavqera.com/terms), [privacy policy](https://zavqera.com/privacy).

== Screenshots ==

1. The button under the ingredients of a recipe.
2. The list your reader gets, with everything filled in.
3. The settings: one box to tick, your words and your color.
4. The block, for a place and ingredients of your own choice.

== Changelog ==

= 1.0.1 =
* Reads posts that are only typed, without a list: a line "Ingredients" or "For 4 people" with one ingredient on each line under it.
* Understands more headings, such as "Zutaten für 4 Personen", "Liste des ingrédients" and "Ingredientes que vamos a necesitar".
* Stops where the steps begin, also when they have no heading, and leaves the pots and pans out.
* Keeps the space between an amount and its ingredient in posts moved from Blogger.
* Never reads a recipe that somebody wrote in a comment.

= 1.0.0 =
* First version.
