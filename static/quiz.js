let correct = 0;
let submitted = false;  // track if first submit happened
let completed = quiz.slice(0, idx).reduce((acc, value) => acc + value, 0);
let total = quiz.reduce((sum, question) => sum + question.draggables.content.length, 0);

$(document).ready(function () {
    function updateProgressBar() {
        const progressPercent = 100 * (correct + completed) / total;
        const $bar = $(".progress-bar");
        $bar.css("width", `${progressPercent}%`);
        $bar.attr("aria-valuenow", progressPercent);
    }

    updateProgressBar();

    $(".draggable").each(function () {
        $(this).data("droppable", $("#draggables"));
    });

    $(".droppable").each(function () {
        $(this).data("occupied", false);
        $(this).data("borderColor", "border-light");
    });

    $(".draggable").draggable({
        cursor: "move",
        revert: "invalid",
        containment: "document",
        zIndex: 1050
    });

    $("#draggables").droppable({
        accept: ".draggable",
        classes: {
            "ui-droppable-active": "ui-state-active",
            "ui-droppable-hover": "ui-state-hover"
        },
        drop: function (event, ui) {
            const $prevDrop = ui.draggable.data("droppable");

            if ($prevDrop.hasClass("droppable")) {
                $prevDrop.data("occupied", false);
            }

            // Find first empty .col in #draggables
            const $targetCol = $(this).children(".drag-col").filter(function () {
                return $(this).children().length === 0;
            }).first();

            $targetCol.append(ui.draggable);
            ui.draggable.css({
                position: "static",
                top: "auto",
                left: "auto",
                zIndex: "auto"
            });

            ui.draggable.data("droppable", $(this));
            updateResetBtnStatus();
            updateSubmitBtnStatus();
        }
    });

    $(".droppable").droppable({
        accept: ".draggable",
        classes: {
            "ui-droppable-active": "ui-state-active",
            "ui-droppable-hover": "ui-state-hover"
        },
        over: function (event, ui) {
            if (!$(this).data("occupied")) {
                if ($(this).hasClass("border-danger")) {
                    $(this).data("borderColor", "border-danger");
                    $(this).removeClass("border-danger");
                } else {
                    $(this).data("borderColor", "border-light");
                    $(this).removeClass("border-light");
                }
                $(this).addClass("droppable-hover border-warning");
            }
        },
        out: function (event, ui) {
            if (!$(this).data("occupied")) {
                const originalColor = $(this).data("borderColor");
                $(this).removeClass("droppable-hover border-warning");
                $(this).addClass(originalColor);
            }
        },
        drop: function (event, ui) {
            if ($(this).data("occupied")) {
                ui.draggable.draggable("option", "revert", true);
                return;
            }

            const $prevDrop = ui.draggable.data("droppable");
            if ($prevDrop.hasClass("droppable")) {
                $prevDrop.data("occupied", false);
            }

            const originalColor = $(this).data("borderColor");
            $(this).removeClass("droppable-hover border-warning");
            $(this).addClass(originalColor);
            $(this).append(ui.draggable);

            ui.draggable.css({
                position: "absolute",
                top: 0,
                left: 0,
                zIndex: 1050
            });

            $(this).data("occupied", true);
            ui.draggable.data("droppable", $(this));

            updateResetBtnStatus();
            updateSubmitBtnStatus();
        }
    });

    $(".flip-card").click(function () {
        $(this).toggleClass("flipped");
        // front to back adds timeout
        if ($(this).hasClass("flipped")) {
            setTimeout(() => {
                if ($(this).hasClass("flipped")) {
                    $(this).removeClass("flipped");
                }
            }, 3000);
        }
    });

    function updateResetBtnStatus() {
        const draggablesLeft = $("#draggables .draggable").length;
        const totalDraggables = $(".draggable").length;
        const borderHighlighted = $(".droppable").is(".border-success, .border-danger");

        if (draggablesLeft < totalDraggables || borderHighlighted) {
            $("#reset-btn").prop("disabled", false);
        } else {
            $("#reset-btn").prop("disabled", true);
        }
    }

    function updateSubmitBtnStatus() {
        const draggablesLeft = $("#draggables .draggable").length;
        const isCompleted = $("#congrats").is(":visible");
        if (draggablesLeft === 0 && !isCompleted) {
            $("#submit-btn").prop("disabled", false);
        } else {
            $("#submit-btn").prop("disabled", true);
        }
    }

    function submitQuestion() {
        let allCorrect = true;
        correct = 0;    // reset for this submit

        $(".droppable").each(function () {
            const answer = $(this).parent().data("answer");
            const $draggable = $(this).children(".draggable");
            const $status = $(this).children(".status-icon");

            $(this).removeClass("border-light border-danger");    // clear old border

            const value = $draggable.data("value");
            if (value === answer) {
                correct++;
                if (!$(this).hasClass("border-success")) {
                    $(this).addClass("border-success");
                    $status.html('<i class="bi bi-circle text-success"></i>');
                }
                $draggable.draggable("disable");
            } else {
                allCorrect = false;
                $(this).addClass("border-danger");
                $status.html('<i class="bi bi-x-lg text-danger"></i>');
                // return incorrect draggable back to draggables area
                const $emptyCol = $("#draggables .drag-col").filter(function () {
                    return $(this).children(".draggable").length === 0;
                }).first();

                $emptyCol.append($draggable);
                $draggable.css({
                    position: "static",
                    top: "auto",
                    left: "auto",
                    zIndex: "auto"
                });
                $draggable.data("droppable", $("#draggables"));
                $(this).data("occupied", false);    // free droppable
            }
        });

        updateProgressBar();

        if (!submitted) {
            submitted = true;
            $.ajax({
                type: "PUT",
                url: "/quiz/score",
                contentType: "application/json",
                data: JSON.stringify({ score: correct }),
                success: function (response) {
                    console.log("Score updated successfully:", response);
                },
                error: function (request, status, error) {
                    console.error("Error updating score:", error);
                }
            });
        }

        if (allCorrect) {
            $("#congrats").removeClass("d-none");
            $("#retry").addClass("d-none");
        } else {
            $("#retry").removeClass("d-none");
        }

        updateSubmitBtnStatus();
    }

    $("#submit-btn").click(submitQuestion);

    function resetQuestion() {
        // reset progress bar
        correct = 0;
        updateProgressBar();

        // move all draggables back to empty cols in #draggables
        $(".droppable").each(function () {
            const $draggable = $(this).children(".draggable");
            const $status = $(this).children(".status-icon");

            if ($draggable.length > 0) {
                // find first empty col in #draggables
                const $emptyCol = $("#draggables .drag-col").filter(function () {
                    return $(this).children(".draggable").length === 0;
                }).first();

                $emptyCol.append($draggable);
                // reset positioning
                $draggable.css({
                    position: "static",
                    top: "auto",
                    left: "auto",
                    zIndex: "auto"
                });

                $(this).data("occupied", false);
                $draggable.draggable("enable");    // re-enable dragging on correct drops
                $draggable.data("droppable", $("#draggables"));    // update previous droppable
            }
            $(this).removeClass("border-success border-danger");
            $(this).addClass("border-light");
            $(this).data("borderColor", "border-light");
            $status.empty();
        });

        // Hide alert messages
        $("#congrats").addClass("d-none");
        $("#retry").addClass("d-none");

        updateResetBtnStatus();
        updateSubmitBtnStatus();
    }

    $("#reset-btn").click(resetQuestion);
});
