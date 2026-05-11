import $ from "jquery";
import { getCLS, getFID, getLCP } from "web-vitals";
export class GoogleAnalytics {
  sendToGoogleAnalytics({ name, delta, id }) {
    window.gtag("event", name, {
      event_category: "web_vitals",
      event_label: id,
      value: Math.round(name === "CLS" ? delta * 1000 : delta),
      non_interaction: true,
    });
  }

  trackCoreWebVitals() {
    getCLS(this.sendToGoogleAnalytics);
    getFID(this.sendToGoogleAnalytics);
    getLCP(this.sendToGoogleAnalytics);
  }
}

$(function () {
  $.ajax(window.BASE_PREFIX + "/dropdown/templates.json").done(function (data) {
    const GAInstance = new GoogleAnalytics();
    GAInstance.trackCoreWebVitals();

    // bootstrap select2
    $("#input-gitattributes").select2({
      data: data,
      theme: "gitattributes", // customized theme
      multiple: true,
      allowClear: false,
      minimumInputLength: 1,
      selectOnClose: true,
      placeholder: $("#input-gitattributes-placeholder").text(),
      sorter: function (results) {
        const query = $(".select2-search__field").val().toLowerCase();
        return results.sort(function (a, b) {
          return (
            a.text.toLowerCase().indexOf(query) -
            b.text.toLowerCase().indexOf(query)
          );
        });
      },
    });

    // load pre-selected tags from URL search params
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get("templates") != null) {
      const preFilledSearchTerms = urlParams
        .get("templates")
        .replace(/\s/g, "+")
        .toLowerCase()
        .split(",");
      const validIDs = data.map(function (datum) {
        return datum.id;
      });
      const validPreFilledSearchTerms = preFilledSearchTerms.filter(function (
        term
      ) {
        return validIDs.indexOf(term) >= 0;
      });
      $("#input-gitattributes")
        .val(validPreFilledSearchTerms)
        .trigger("change.select2");
    } else {
      // in order to fix the problem where placeholder gets cut off
      $("#input-gitattributes").val("").trigger("change.select2");
    }

    // Highlight input on site load
    setTimeout(function () {
      $(".select2-search__field").focus();
      // prevent dropdown opening on page load focus
      $("#input-gitattributes").on("select2:opening", function (e) {
        e.preventDefault();
        $("#input-gitattributes").off("select2:opening");
      });
    });
  });

  // All users to press ctrl+enter to create template
  $("#input-gitattributes").on("select2:selecting", function (e) {
    setTimeout(function () {
      $(".select2-search__field").keydown(function (e) {
        if (e.keyCode == 13 && (e.metaKey || e.ctrlKey)) {
          generateGitattributes();
        }
      });
    });
  });

  // prevent auto sorting of tags selection, keep the order in which they are added
  // @ref https://github.com/select2/select2/issues/3106
  $("#input-gitattributes").on("select2:select", function (e) {
    var id = e.params.data.id;
    var option = $(e.target).children('[value="' + id + '"]');
    option.detach();
    $(e.target).append(option).change();
  });

  // bind click handler to "Create" button
  $("#btn-gitattributes").click(function () {
    generateGitattributes();
  });

  // Delete selections by tag instead of individual letter
  $.fn.select2.amd.require(["select2/selection/search"], function (Search) {
    Search.prototype.searchRemoveChoice = function (decorated, item) {
      this.trigger("unselect", {
        data: item,
      });

      this.$search.val("");
      this.handleSearch();
    };
  });

  // Generate gitattributes template
  function generateGitattributes() {
    const searchString = $("#input-gitattributes")
      .map(function () {
        return $(this).val();
      })
      .get()
      .join(",");
    const searchLength = searchString.length;
    if (searchLength > 0) {
      const files = searchString.replace(/^,/, "");
      window.location = window.BASE_PREFIX + "/api/" + files;
      $("#input-gitattributes").val("");
    }
  }

  // Generate gitattributes file template
  function generateGitattributesFile() {
    const searchString = $("#input-gitattributes")
      .map(function () {
        return $(this).val();
      })
      .get()
      .join(",");
    const searchLength = searchString.length;
    if (searchLength > 0) {
      const files = searchString.replace(/^,/, "");
      window.location = window.BASE_PREFIX + "/api/f/" + files;
    }
  }
});
