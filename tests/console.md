# Console components · FW-032

Minimum source revision is develop at 230e25d with FW-032 applied. The npm version field still reads 2.1.0. Use the built dist/catcss.min.css from this revision. No CatCSS runtime is required. Open [console.html](console.html) locally for a working example with fictitious data and no API calls.

## Dialogs and actions

Use a native dialog with both cat-dialog and cat-dialog-wide. Its three direct children are cat-dialog-header, cat-dialog-body and cat-dialog-footer, in that order. Keep the form inside the body and associate external actions using form="id". Set data-cat-forms="explicit" on an ancestor for unstyled form wrappers. Keep cat-control on inputs. Short dialogs continue to use cat-dialog alone. The body scrolls independently with a fallback to whole-dialog scrolling at 20rem viewport height or less. Override --cat-dialog-wide-width for a different maximum width.

Use cat-btn with cat-btn-ghost or cat-btn-danger. Add cat-btn-icon for 2.75rem square controls, optionally cat-btn-compact for 2rem. Supply a descriptive aria-label and aria-hidden SVG. Use fill="none" for stroke icons. Keep destructive confirmation text visible. Set disabled to actually prevent activation. aria-busy and aria-disabled alone do not suppress events.

## Controlled tabs

Use data-cat-tabs="manual" on each cat-tabs list controlled by the app. React owns focus, keyboard handling, aria-selected, tabIndex, aria-controls and panel visibility. Give each cat-tab-content role="tabpanel" and hide inactive panels with hidden. Never render hidden="false". Remove the attribute instead. The optional CatCSS script still initializes unmarked groups.

## Data

Use cat-description-list on dl with one div per dt/dd pair. Omit an optional pair as a unit. The layout switches to two columns at 24rem of available container width. Use cat-text-break for long identifiers. Use cat-text-truncate on a constrained block and provide the full value in the detail view. Wrap tables in cat-table-scroll.

| Meaning       | Classes                                       |
| ------------- | --------------------------------------------- |
| Neutral       | cat-status                                    |
| Informational | cat-status cat-bg-info cat-text-on-info       |
| Positive      | cat-status cat-bg-success cat-text-on-success |
| Warning       | cat-status cat-bg-warning cat-text-on-warning |
| Error         | cat-status cat-bg-danger cat-text-on-danger   |

Always include visible status text. Keep utility names literal in source or pass them via --keep to the CLI.

## Additive aliases

- alert, alert-icon, alert-close and alert-{success,info,warning,danger} each accept a cat- prefix. The same data-cat-dismiss="alert" handler works with either base class.
- badge and badge-{success,info,warning,danger} accept a cat- prefix. Both bases still accept success, info, warning and danger as separate modifiers.
- spinner, spinner-sm and spinner-lg accept a cat- prefix. Provide accessible loading text.

## Verification

Run npm run release:check and node scripts/optimize.mjs tests/console.html --out dist/console.css. The console tests cover native keyboard navigation, manual and automatic controllers, 200% root text size, forced colors and brand-independent semantic contrast. Browser zoom, screen reader behavior and application integration need separate validation.
