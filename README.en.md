# Select to Search

[Japanese](README.md)

Select to Search adds incremental search to Redmine select boxes.

This plugin is the successor to the older `select_to_select2` plugin. The old implementation used Select2 3.4.5. This implementation uses Choices.js for ordinary select boxes and adds a small search input to Redmine-managed list boxes where Redmine directly moves or reorders `option` elements.

## Features

- Replaces ordinary Redmine select boxes with searchable UI.
- Supports issue list filters, filter values, and grouping selectors.
- Supports issue create/edit fields such as assignee, status, tracker, priority, category, target version, and custom fields.
- Adds search inputs to the issue list column selector under "Options > Columns".
- Keeps `multiple` + `size` list boxes as native select elements and adds a search input.
- Initializes only unprocessed select elements so Ajax updates and dynamically added filters work correctly.

## Screenshots

### Custom Field Select

![Searchable custom field select](docs/images/searchable-custom-field.png)

### Issue Query Column Selection

![Searchable issue query columns](docs/images/query-columns-search.png)

## Implementation

- Ordinary select boxes: Choices.js `11.2.3`
- Redmine-managed lists: native select + dedicated search input
- Dynamic DOM support: `MutationObserver`
- Ajax compatibility fallback: `jQuery.ajaxComplete`

## Redmine Compatibility

This plugin prioritizes environments where both Redmine and Ruby still receive security maintenance. Environments where either Redmine or Ruby is EOL may still work, but they are treated as unsupported or reference-only verification targets.

| Redmine | Redmine status | Ruby status | Plugin status |
| --- | --- | --- | --- |
| `6.1.x` | Fully supported | Ruby `3.3` or later is maintained | Officially supported |
| `6.0.x` | Bug and security fixes | Ruby `3.3` is maintained | Officially supported |
| `5.1.x` | Legacy security fixes | Supported Ruby versions are EOL | Legacy compatibility |
| `5.0.x` | EOL | Supported Ruby versions are EOL | Unsupported |
| `4.x` and older | EOL | Supported Ruby versions are EOL | Unsupported |

See Redmine's Download page for Redmine support status and Ruby Maintenance Branches for Ruby maintenance status.

- https://www.redmine.org/projects/redmine/wiki/download
- https://www.ruby-lang.org/en/downloads/branches/

The following versions have been verified for plugin loading, issue list column selection, filter addition, and list custom fields on the new issue screen.

| Redmine | Rails | Ruby | Status |
| --- | --- | --- | --- |
| `6.1.3.stable` | `7.2.3.1` | `3.4.9` | Verified as officially supported |
| `6.0.9.stable` | `7.2.3` | `3.3.11` | Verified as officially supported |
| `5.1.13.stable` | `6.1.7.10` | `3.2.11` | Verified as legacy compatibility |
| `4.2.11.stable` | `5.2.8.1` | `2.7.8` | Reference-only verification. Unsupported because the stack is EOL |
| `3.4.13.stable` | `4.2.11.1` | `2.4.10` | Reference-only verification. Unsupported because the stack is EOL |

For new installations, Redmine `6.1.x` or `6.0.x` is recommended. Redmine `5.1.x` still receives legacy security fixes from Redmine, but its supported Ruby versions are EOL, so upgrading to Redmine `6.x` should be considered where possible.

At the time of verification, Docker Hub's `redmine:6.0` image contained `6.0.9`, `redmine:5.1` contained `5.1.12`, and `redmine:4.2` contained `4.2.10`. `5.1.13` and `4.2.11` were verified with test images built from the corresponding Redmine Git tags. For `4.2.11`, the test image also added `blankslate`, which is required by Redmine itself with current gem resolution.

## Native List Search

The following Redmine-specific UI elements are not replaced with Choices.js:

- `#available_c`
- `#selected_c`
- `.query-columns select`
- `#filters-table .values select.value` when it has `.toggle-multiselect`
- `select[ondblclick*="moveOptions"]`
- select elements with both `multiple` and `size`

These elements are controlled directly by Redmine JavaScript, which moves or reorders `option` elements or toggles the `multiple` / `size` attributes. This plugin keeps the native select element and only adds a search input.

## Opt Out

To exclude a specific select element, add this attribute:

```html
<select data-select-to-search="false">
```

## Installation

1. Clone this repository into Redmine's `plugins` directory.

   ```sh
   git clone https://github.com/sf-cola/select_to_search.git plugins/select_to_search
   ```

2. Remove the old `select_to_select2` plugin if it is installed.

3. Restart Redmine.

This plugin does not add database migrations.

## Migration From select_to_select2

Do not install `select_to_select2` and `select_to_search` at the same time. Both plugins target the same Redmine select elements, so running both can duplicate or break select UI initialization.

For existing installations, remove `plugins/select_to_select2`, install this repository as `plugins/select_to_search`, then restart Redmine.

## Development Notes

The plugin id is `select_to_search`.

The initial public release version is `1.0.0`.
