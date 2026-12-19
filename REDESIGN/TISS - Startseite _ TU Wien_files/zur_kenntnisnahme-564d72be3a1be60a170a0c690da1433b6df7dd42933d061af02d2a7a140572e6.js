$doc.ready(function () {
    $j(".meldung-bestaetigen-button").on("click", function (event) {
        const elem = $j(event.target);
        const relId = elem.data("rel-id");
        // const status = $j("#nicht-mehr-anzeigen-checkbox-" + relId ).is(":checked");
        $j.ajax({
            url: "/main/zur_kenntnis_genommen",
            method: "PUT",
            data: {
                rel_id: relId,
                status: false //!status // Nicht zeigen, wenn Checkbox true
            },
            success: function () {
                elem.closest(".staticInfoMessage").remove();
            }
        });
    });
    $j(".meldung-schliessen-button").on("click", function (event) {
      const elem = $j(event.target);
      elem.closest(".staticInfoMessage").remove();
    });

});
