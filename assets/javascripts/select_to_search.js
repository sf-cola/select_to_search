/*
 * Select to Search
 *
 * Adds incremental search to ordinary Redmine select boxes with Choices.js.
 * Keeps Redmine-managed list boxes native and adds a small search input,
 * because Redmine moves and reorders their option elements directly.
 */
(function () {
  'use strict';

  var namespace = 'selectToSearch';
  var choicesInstances = [];
  var observer = null;
  var refreshScheduled = false;

  var choicesDefaults = {
    allowHTML: false,
    duplicateItemsAllowed: false,
    itemSelectText: '',
    removeItemButton: true,
    resetScrollPosition: false,
    searchEnabled: true,
    searchResultLimit: 100,
    shouldSort: false,
    placeholder: true,
    position: 'bottom',
    noChoicesText: 'No choices to choose from',
    noResultsText: 'No results found'
  };

  function rootElement(root) {
    return root && root.nodeType === 1 ? root : document;
  }

  function toArray(list) {
    return Array.prototype.slice.call(list || []);
  }

  function optionCount(select) {
    return select.options ? select.options.length : 0;
  }

  function cssEscape(value) {
    if (window.CSS && window.CSS.escape) {
      return window.CSS.escape(value);
    }

    return String(value).replace(/["\\]/g, '\\$&');
  }

  function isInitialized(select) {
    return select.dataset[namespace] === 'choices' ||
      select.dataset[namespace] === 'nativeSearch';
  }

  function hasExplicitOptOut(select) {
    return select.dataset.selectToSearch === 'false';
  }

  function isChoiceWidgetElement(element) {
    return !!element.closest('.choices');
  }

  function isRedmineManagedList(select) {
    var onDoubleClick = select.getAttribute('ondblclick') || '';

    return select.id === 'available_c' ||
      select.id === 'selected_c' ||
      !!select.closest('.query-columns') ||
      !!(select.closest('#filters-table .values') &&
        select.classList.contains('value') &&
        select.parentElement &&
        select.parentElement.querySelector('.toggle-multiselect')) ||
      onDoubleClick.indexOf('moveOptions') !== -1 ||
      (select.multiple && select.size > 1);
  }

  function shouldEnhanceWithChoices(select) {
    if (!window.Choices) {
      return false;
    }

    if (!select || select.tagName !== 'SELECT') {
      return false;
    }

    if (isInitialized(select) || hasExplicitOptOut(select)) {
      return false;
    }

    if (select.disabled || isChoiceWidgetElement(select)) {
      return false;
    }

    if (isRedmineManagedList(select)) {
      return false;
    }

    return optionCount(select) > 1;
  }

  function shouldAddNativeSearch(select) {
    if (!select || select.tagName !== 'SELECT') {
      return false;
    }

    if (isInitialized(select) || hasExplicitOptOut(select)) {
      return false;
    }

    if (select.disabled || isChoiceWidgetElement(select)) {
      return false;
    }

    return isRedmineManagedList(select) && optionCount(select) > 1;
  }

  function findSelects(root) {
    var base = rootElement(root);
    var selects = [];

    if (base.tagName === 'SELECT') {
      selects.push(base);
    }

    return selects.concat(toArray(base.querySelectorAll('select')));
  }

  function selectLabelText(select) {
    var label = null;

    if (select.id) {
      label = document.querySelector('label[for="' + cssEscape(select.id) + '"]');
    }

    if (!label && select.parentElement) {
      label = select.parentElement.querySelector('label');
    }

    return label ? label.textContent.replace(/\s+/g, ' ').trim() : '';
  }

  function normalise(text) {
    return String(text || '').toLocaleLowerCase();
  }

  function restoreNativeList(select) {
    toArray(select.options).forEach(function (option) {
      option.hidden = false;
      option.style.display = '';
    });
  }

  function applyNativeListFilter(select, query) {
    var term = normalise(query);

    toArray(select.options).forEach(function (option) {
      var hidden = term !== '' && normalise(option.text).indexOf(term) === -1;
      option.hidden = hidden;
      option.style.display = hidden ? 'none' : '';
    });
  }

  function buildNativeSearch(select) {
    var wrapper = document.createElement('div');
    var input = document.createElement('input');
    var label = selectLabelText(select);

    wrapper.className = 'select-to-search-list-search';
    input.type = 'search';
    input.className = 'select-to-search-list-input';
    input.autocomplete = 'off';
    input.placeholder = label ? 'Search ' + label : 'Search';
    input.setAttribute('aria-label', input.placeholder);

    wrapper.appendChild(input);
    select.parentNode.insertBefore(wrapper, select);

    input.addEventListener('input', function () {
      applyNativeListFilter(select, input.value);
    });

    select.addEventListener('dblclick', function () {
      window.setTimeout(function () {
        applyNativeListFilter(select, input.value);
      }, 0);
    });

    var mutationObserver = new MutationObserver(function () {
      applyNativeListFilter(select, input.value);
    });
    mutationObserver.observe(select, {childList: true});

    var form = select.form;
    if (form && form.dataset.selectToSearchRestore !== 'true') {
      form.dataset.selectToSearchRestore = 'true';
      form.addEventListener('submit', function () {
        toArray(form.querySelectorAll('select[data-' + namespace.replace(/[A-Z]/g, function (letter) {
          return '-' + letter.toLowerCase();
        }) + '="nativeSearch"]')).forEach(restoreNativeList);
      });
    }

    if (form) {
      form.addEventListener('click', function () {
        window.setTimeout(function () {
          applyNativeListFilter(select, input.value);
        }, 0);
      });
    }

    select.dataset[namespace] = 'nativeSearch';
  }

  function choicesOptionsFor(select) {
    var options = {};
    var placeholderOption = toArray(select.options).filter(function (option) {
      return option.value === '';
    })[0];

    Object.keys(choicesDefaults).forEach(function (key) {
      options[key] = choicesDefaults[key];
    });

    if (placeholderOption) {
      options.placeholderValue = placeholderOption.text || '';
      options.allowHTML = false;
      options.shouldSort = false;
    }

    if (!select.multiple) {
      options.removeItemButton = false;
    }

    return options;
  }

  function buildChoices(select) {
    var choices = new window.Choices(select, choicesOptionsFor(select));
    choicesInstances.push(choices);
    select.dataset[namespace] = 'choices';
  }

  function initNativeListSearch(root) {
    findSelects(root).forEach(function (select) {
      if (shouldAddNativeSearch(select)) {
        buildNativeSearch(select);
      }
    });
  }

  function initNormalSelects(root) {
    findSelects(root).forEach(function (select) {
      if (shouldEnhanceWithChoices(select)) {
        buildChoices(select);
      }
    });
  }

  function init(root) {
    initNativeListSearch(root);
    initNormalSelects(root);
  }

  function scheduleRefresh(root) {
    if (refreshScheduled) {
      return;
    }

    refreshScheduled = true;
    window.setTimeout(function () {
      refreshScheduled = false;
      init(root || document);
    }, 0);
  }

  function observeMutations() {
    if (!window.MutationObserver || observer || !document.body) {
      return;
    }

    observer = new MutationObserver(function (mutations) {
      var needsRefresh = mutations.some(function (mutation) {
        return toArray(mutation.addedNodes).some(function (node) {
          return node.nodeType === 1 &&
            (node.tagName === 'SELECT' || node.querySelector('select'));
        });
      });

      if (needsRefresh) {
        scheduleRefresh(document);
      }
    });

    observer.observe(document.body, {childList: true, subtree: true});
  }

  function bindAjaxFallback() {
    if (window.jQuery) {
      window.jQuery(document).ajaxComplete(function () {
        scheduleRefresh(document);
      });
    }
  }

  function boot() {
    init(document);
    observeMutations();
    bindAjaxFallback();
  }

  window.SelectToSearch = {
    init: init,
    initNormalSelects: initNormalSelects,
    initDualListSearch: initNativeListSearch,
    refresh: scheduleRefresh,
    choicesInstances: choicesInstances
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
}());
