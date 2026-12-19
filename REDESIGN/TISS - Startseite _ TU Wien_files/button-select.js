"use strict";
(() => {
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };

  // src/js/layout/button-select.js
  var require_button_select = __commonJS({
    "src/js/layout/button-select.js"() {
      var buttonSelects = document.getElementsByClassName("js-tl-btn-segmented");
      for (const buttonSelect of buttonSelects) {
        const buttons = buttonSelect.querySelectorAll("button");
        for (const button of buttons) {
          button.addEventListener("click", () => {
            buttons.forEach((btn) => btn.classList.remove("tl-btn__segmented--active"));
            button.classList.add("tl-btn__segmented--active");
          });
        }
      }
    }
  });

  // src/js/button-select.js
  require_button_select();
})();
//# sourceMappingURL=button-select.js.map
