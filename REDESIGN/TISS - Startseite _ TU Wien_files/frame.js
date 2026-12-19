"use strict";
(() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __esm = (fn, res, err) => function __init() {
    if (err) throw err[0];
    try {
      return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
    } catch (e) {
      throw err = [e], e;
    }
  };
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/js/base/common.js
  var common_exports = {};
  __export(common_exports, {
    hideOnEscape: () => hideOnEscape
  });
  var hideOnEscape;
  var init_common = __esm({
    "src/js/base/common.js"() {
      hideOnEscape = {
        fn({ hide }) {
          const onKeyDown = (e) => {
            if (e.keyCode === 27) {
              hide();
            }
          };
          return {
            onCreate() {
              document.addEventListener("keydown", onKeyDown);
            },
            onDestroy() {
              document.removeEventListener("keydown", onKeyDown);
            }
          };
        }
      };
    }
  });

  // src/js/layout/sidebar-toggle.js
  var require_sidebar_toggle = __commonJS({
    "src/js/layout/sidebar-toggle.js"(exports, module) {
      document.addEventListener("DOMContentLoaded", () => {
        initSidebarToggle();
        initState();
        initMainNavigationListener();
      });
      function initSidebarToggle() {
        const sidebarToggle = document.getElementsByClassName("js-tl-sidebar-toggle")[0];
        sidebarToggle?.addEventListener("click", function() {
          const layout = document.getElementsByClassName("tl-layout")[0];
          if (layout) {
            const sidebar = document.getElementsByClassName("tl-sidebar")[0];
            sidebar.classList.add("tl-sidebar--animated");
            const isCollapsed = layout.classList.toggle("tl-sidebar--collapsed");
            sidebarToggle.setAttribute("aria-expanded", (!isCollapsed).toString());
            const sidebarToggleIcon = document.getElementsByClassName("tl-sidebar-toggle__icon")[0];
            sidebarToggleIcon.classList.add("tl-sidebar-toggle__icon--animated");
            if (isDesktop()) {
              saveState(SIDEBAR_COLLAPSED_KEY, isCollapsed);
            }
          }
        });
      }
      var SIDEBAR_COLLAPSED_KEY = "tissSidebarCollapsed";
      var MAIN_NAVIGATION_KEY = "tissSidebarNavigationMain";
      var DESKTOP_BREAKPOINT = 1300;
      function getState(key) {
        return window.localStorage.getItem(key);
      }
      function saveState(key, value) {
        window.localStorage.setItem(key, value.toString());
      }
      function removeState(key) {
        window.localStorage.removeItem(key);
      }
      function isDesktop() {
        return window.matchMedia(`(min-width: ${DESKTOP_BREAKPOINT}px)`).matches;
      }
      function getCollapsedState() {
        if (isDesktop()) {
          return getState(SIDEBAR_COLLAPSED_KEY) === "true";
        } else {
          const isCollapsed = getState(MAIN_NAVIGATION_KEY) === null;
          removeState(MAIN_NAVIGATION_KEY);
          return isCollapsed;
        }
      }
      function initState() {
        const sidebarToggle = document.getElementsByClassName("js-tl-sidebar-toggle")[0];
        const isCollapsed = getCollapsedState();
        const layout = document.getElementsByClassName("tl-layout")[0];
        if (layout) {
          layout.classList.toggle("tl-sidebar--collapsed", isCollapsed);
        }
        if (sidebarToggle) {
          sidebarToggle.setAttribute("aria-expanded", (!isCollapsed).toString());
        }
      }
      function initMainNavigationListener() {
        const mainNavigationItems = document.getElementsByClassName("tl-navigation__item");
        for (const mainNavigationItem of mainNavigationItems) {
          mainNavigationItem.addEventListener("click", function() {
            saveState(MAIN_NAVIGATION_KEY, true);
          });
        }
      }
      module.exports = {
        initSidebarToggle,
        initState,
        initMainNavigationListener
      };
    }
  });

  // src/js/layout/sidebar-menu.js
  var require_sidebar_menu = __commonJS({
    "src/js/layout/sidebar-menu.js"(exports, module) {
      document.addEventListener("DOMContentLoaded", () => {
        initializeMenuItemToggle();
        initializeMenuLinkHighlighting();
        initializeMenuToggleAll();
      });
      var STORAGE_KEY = "tissMenuExpandedItems";
      function getExpandedSet() {
        try {
          return new Set(JSON.parse(window.localStorage.getItem(STORAGE_KEY)) || []);
        } catch {
          return /* @__PURE__ */ new Set();
        }
      }
      function saveExpandedSet(set) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...set]));
      }
      function initializeMenuItemToggle() {
        const menuItemToggles = document.getElementsByClassName("js-tl-menu-item-toggle");
        restoreMenuItemToggleState(menuItemToggles);
        for (const menuItemToggle of menuItemToggles) {
          menuItemToggle.addEventListener("click", () => {
            addCssTransition(menuItemToggle.parentElement);
            toggleMenuItem(menuItemToggle);
          });
        }
      }
      function addCssTransition(item) {
        item.classList.add("tl-menu__item--animated");
      }
      function toggleMenuItem(menuItemToggle) {
        const isExpanded = menuItemToggle.getAttribute("aria-expanded") === "true";
        setExpandedAttribute(menuItemToggle, !isExpanded);
        setExpandedState(menuItemToggle, !isExpanded);
      }
      function restoreMenuItemToggleState(menuItemToggles) {
        const expanded = getExpandedSet();
        for (const menuItemToggle of menuItemToggles) {
          const id = menuItemToggle.parentElement.id;
          const isExpanded = expanded.has(id);
          setExpandedAttribute(menuItemToggle, isExpanded);
        }
      }
      function initializeMenuToggleAll() {
        const menuToggle = document.getElementsByClassName("js-tl-menu-toggle")[0];
        const menuItemToggles = document.getElementsByClassName("js-tl-menu-item-toggle");
        const menuItemTogglesExpanded = document.querySelectorAll(".js-tl-menu-item-toggle[aria-expanded=true]");
        if (menuToggle == null || menuItemToggles == null || menuItemTogglesExpanded == null) return;
        let isExpanded = false;
        if (menuItemToggles.length > 0 && menuItemToggles.length === menuItemTogglesExpanded.length) {
          isExpanded = true;
          setExpandedAttribute(menuToggle, isExpanded);
        }
        menuToggle.addEventListener("click", () => {
          isExpanded = !isExpanded;
          setExpandedAttribute(menuToggle, isExpanded);
          for (const menuItemToggle of menuItemToggles) {
            const hasActiveChildren = menuItemToggle.parentElement.querySelector(".tl-menu__item--active");
            if (!isExpanded && hasActiveChildren) continue;
            addCssTransition(menuItemToggle.parentElement);
            setExpandedAttribute(menuItemToggle, isExpanded);
            setExpandedState(menuItemToggle, isExpanded);
          }
        });
      }
      function initializeMenuLinkHighlighting() {
        const links = document.getElementsByClassName("tl-menu__link");
        for (const link of links) {
          link.addEventListener("click", (e) => {
            const activeElements = document.getElementsByClassName("tl-menu__item--active");
            Array.from(activeElements).forEach((el) => el.classList.remove("tl-menu__item--active"));
            const activeAriaLinks = document.getElementsByClassName("tl-menu__link");
            Array.from(activeAriaLinks).forEach((el) => el.removeAttribute("aria-current"));
            link.parentElement.classList.add("tl-menu__item--active");
            link.setAttribute("aria-current", "page");
            addCssTransition(link.closest(".tl-menu > .tl-menu__list > .tl-menu__item"));
          });
        }
      }
      function setExpandedAttribute(menuItemToggle, isExpanded) {
        menuItemToggle.setAttribute("aria-expanded", isExpanded.toString());
      }
      function setExpandedState(menuItemToggle, isExpanded) {
        const id = menuItemToggle.parentElement.id;
        const expandedSet = getExpandedSet();
        if (isExpanded) {
          expandedSet.add(id);
        } else {
          expandedSet.delete(id);
        }
        saveExpandedSet(expandedSet);
      }
      module.exports = {
        initializeMenuItemToggle,
        initializeMenuLinkHighlighting,
        initializeMenuToggleAll,
        getExpandedSet,
        saveExpandedSet
      };
    }
  });

  // src/js/layout/sidebar-scroll.js
  var require_sidebar_scroll = __commonJS({
    "src/js/layout/sidebar-scroll.js"() {
      var sidebarMenu = document.getElementById("sidebar-menu");
      var navigationMobile = document.getElementById("main-navigation-mobile");
      sidebarMenu?.addEventListener("scroll", () => {
        navigationMobile.classList.toggle("tl-is-scrolled", sidebarMenu.scrollTop > 0);
      }, { passive: true });
    }
  });

  // src/js/layout/skip-links.js
  var require_skip_links = __commonJS({
    "src/js/layout/skip-links.js"() {
      function initSkipLinks() {
        const skipLinksParent = document.getElementsByClassName("js-tl-skip-links")[0];
        const links = skipLinksParent.getElementsByClassName("tl-skip-links__link");
        for (const link of links) {
          const accessKey = link.getAttribute("aria-keyshortcuts");
          link.addEventListener("keydown", (e) => bindKeyToLink(e, link, accessKey));
        }
      }
      function bindKeyToLink(e, el, accessKey) {
        if (e.key === accessKey) {
          const href = el.getAttribute("href").split("#")[1];
          if (href) {
            document.location = document.location.toString().split("#")[0] + "#" + href;
            return false;
          } else {
            document.location = el.getAttribute("href");
          }
        }
      }
      window.addEventListener("DOMContentLoaded", () => {
        initSkipLinks();
      });
    }
  });

  // src/js/frame.js
  init_common(), require_sidebar_toggle(), require_sidebar_menu(), require_sidebar_scroll(), require_skip_links();
})();
//# sourceMappingURL=frame.js.map
